import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { auth, db, googleProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, onAuthStateChanged, doc, getDoc, setDoc, onSnapshot, FirebaseUser, handleFirestoreError, OperationType } from '../lib/firebase';
import { UserProfile, UserRole } from '../types';

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Propagate error to ErrorBoundary
  if (error) throw error;

  useEffect(() => {
    // Handle redirect result for mobile devices
    const handleRedirectResult = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (result?.user) {
          setUser(result.user);
        }
      } catch (error) {
        console.error('Error handling redirect result:', error);
      }
    };
    handleRedirectResult();

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (!user) {
        setProfile(null);
        setLoading(false);
      }
    });

    // Safety timeout to prevent splash screen from getting stuck
    const timeoutId = setTimeout(() => {
      setLoading(false);
    }, 6000);

    let unsubscribeProfile: (() => void) | null = null;

    if (user) {
      const userDocRef = doc(db, 'users', user.uid);
      unsubscribeProfile = onSnapshot(userDocRef, async (snapshot) => {
        if (snapshot.exists()) {
          setProfile(snapshot.data() as UserProfile);
        } else {
          // Create new user profile
          const newProfile: UserProfile = {
            uid: user.uid,
            email: user.email || '',
            displayName: user.displayName || 'Anonymous',
            photoURL: user.photoURL || '',
            role: user.email === 'priyanshugurrani3@gmail.com' ? 'admin' : 'user',
            isSubscribed: false
          };
          try {
            await setDoc(userDocRef, newProfile);
            setProfile(newProfile);
          } catch (err) {
            setError(err instanceof Error ? err : new Error(String(err)));
          }
        }
        setLoading(false);
      }, (err) => {
        // Only handle error if it's not a permission error during initial creation
        // or if the user is still logged in
        if (auth.currentUser) {
          try {
            handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
          } catch (e) {
            setError(e instanceof Error ? e : new Error(String(e)));
          }
        }
      });
    }

    return () => {
      clearTimeout(timeoutId);
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, [user]);

  const signInWithGoogle = async () => {
    try {
      // Detect mobile devices
      const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
      
      if (isMobile) {
        // Redirect is more reliable on mobile browsers
        await signInWithRedirect(auth, googleProvider);
      } else {
        // Popup is better for desktop
        try {
          await signInWithPopup(auth, googleProvider);
        } catch (popupError: any) {
          // Fallback to redirect if popup is blocked
          if (popupError.code === 'auth/popup-blocked' || popupError.code === 'auth/cancelled-popup-request') {
            await signInWithRedirect(auth, googleProvider);
          } else {
            throw popupError;
          }
        }
      }
    } catch (error) {
      console.error('Error signing in with Google:', error);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const isAdmin = profile?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, profile, loading, isAdmin, signInWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
