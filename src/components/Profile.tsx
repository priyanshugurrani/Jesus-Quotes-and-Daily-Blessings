import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { db, auth, updateDoc, doc } from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { User, Mail, LogOut, Loader2, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PrivacyPolicy from './PrivacyPolicy';
import Logo from './Logo';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const Profile: React.FC = () => {
  const { profile, logout, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [showPrivacy, setShowPrivacy] = useState(false);

  useEffect(() => {
    if (!auth.currentUser) return;
    setLoading(false);
  }, [auth.currentUser]);

  if (authLoading || loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-10 h-10 text-amber-500 animate-spin" />
        <p className="text-amber-800 font-medium animate-pulse">Gathering your journey...</p>
      </div>
    );
  }

  if (!profile) {
    navigate('/login');
    return null;
  }

  return (
    <div className="max-w-md mx-auto space-y-8 pb-20">
      <div className="text-center py-8 px-4 bg-white rounded-3xl shadow-[0_10px_30px_rgba(0,0,0,0.02)] border border-amber-50 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-200 via-amber-500 to-amber-200" />
        <Logo size="md" className="mx-auto mb-4" />
        <h2 className="text-2xl font-black text-gray-900 tracking-tight">
          Your <span className="text-amber-600">Profile</span>
        </h2>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-10 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.06)] border border-amber-50 text-center relative"
      >
        <div className="relative inline-block mb-8">
          <img 
            src={profile.photoURL} 
            alt={profile.displayName} 
            className="w-32 h-32 rounded-full border-4 border-amber-100 shadow-xl mx-auto object-cover" 
          />
        </div>
        
        <div className="space-y-1 mb-8">
          <div className="flex items-center justify-center gap-2">
            <h3 className="text-3xl font-black text-gray-900 tracking-tight">{profile.displayName}</h3>
          </div>
          <p className="text-gray-500 font-medium flex items-center justify-center gap-2">
            <Mail className="w-4 h-4" />
            {profile.email}
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-3 pt-4">
            <button
              onClick={() => setShowPrivacy(true)}
              className="w-full bg-white text-gray-600 font-bold py-4 rounded-2xl hover:bg-amber-50 hover:text-amber-700 transition-all flex items-center justify-center gap-2 active:scale-95 border border-amber-100"
            >
              <Shield className="w-5 h-5" />
              Privacy Policy
            </button>

            <button
              onClick={logout}
              className="w-full bg-gray-50 text-gray-400 font-bold py-4 rounded-2xl hover:bg-red-50 hover:text-red-500 transition-all flex items-center justify-center gap-2 active:scale-95 border border-transparent hover:border-red-100"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {showPrivacy && (
          <PrivacyPolicy onClose={() => setShowPrivacy(false)} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Profile;
