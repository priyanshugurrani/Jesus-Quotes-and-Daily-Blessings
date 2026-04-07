import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, User, LogOut, ShieldCheck, Heart, Loader2 } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { db, collection, query, where, orderBy, limit, onSnapshot, handleFirestoreError, OperationType } from '../lib/firebase';
import Logo from './Logo';
import { motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, logout, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [appLogo, setAppLogo] = React.useState<string | null>(null);

  React.useEffect(() => {
    const configQuery = query(
      collection(db, 'app_config'), 
      where('type', '==', 'logo'),
      orderBy('updatedAt', 'desc'),
      limit(1)
    );
    const unsubscribe = onSnapshot(configQuery, (snapshot) => {
      if (!snapshot.empty) {
        setAppLogo(snapshot.docs[0].data().url);
      }
    }, (error) => handleFirestoreError(error, OperationType.GET, 'app_config'));
    return () => unsubscribe();
  }, []);

  const navItems = [
    { path: '/', icon: Home, label: 'Feed' },
    { path: '/profile', icon: User, label: 'Profile' },
  ];

  if (isAdmin) {
    navItems.push({ path: '/admin', icon: ShieldCheck, label: 'Admin' });
  }

  return (
    <div className="min-h-screen bg-[#FDFCF8] text-gray-900 font-sans pb-20 md:pb-0 md:pl-64">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col fixed left-0 top-0 h-full w-64 bg-white border-r border-amber-100 shadow-sm z-50">
        <div className="p-8 flex items-center gap-3">
          {appLogo ? (
            <img src={appLogo} alt="Logo" className="w-10 h-10 rounded-xl shadow-lg border border-amber-100" />
          ) : (
            <Logo size="sm" />
          )}
          <h1 className="text-xl font-bold text-amber-800 tracking-tight leading-tight">Jesus Quotes and<br />Daily Blessings</h1>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group",
                location.pathname === item.path
                  ? "bg-amber-50 text-amber-700 font-semibold shadow-sm"
                  : "text-gray-500 hover:bg-gray-50 hover:text-amber-600"
              )}
            >
              <item.icon className={cn(
                "w-5 h-5 transition-transform group-hover:scale-110",
                location.pathname === item.path ? "text-amber-600" : "text-gray-400"
              )} />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-amber-50">
          {profile ? (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50">
              <img src={profile.photoURL} alt={profile.displayName} className="w-10 h-10 rounded-full border-2 border-amber-200" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{profile.displayName}</p>
                <p className="text-xs text-gray-500 truncate">{profile.role}</p>
              </div>
              <button onClick={logout} className="text-gray-400 hover:text-red-500 transition-colors">
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="w-full bg-amber-600 text-white font-semibold py-3 rounded-xl hover:bg-amber-700 transition-colors shadow-md"
            >
              Sign In
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-amber-100 flex justify-around items-center h-16 px-4 z-50 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex flex-col items-center justify-center gap-1 transition-all",
              location.pathname === item.path ? "text-amber-600" : "text-gray-400"
            )}
          >
            <item.icon className={cn("w-6 h-6", location.pathname === item.path && "scale-110")} />
            <span className="text-[10px] font-medium uppercase tracking-wider">{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto p-4 md:p-8 min-h-screen flex flex-col">
        <div className="flex-1">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </div>

        {/* Footer */}
        <footer className="mt-12 py-8 border-t border-amber-50 text-center space-y-4">
          <p className="text-[10px] text-gray-300 font-medium uppercase tracking-[0.2em]">
            © 2026 Jesus Quotes • Spread the Light
          </p>
        </footer>
      </main>
    </div>
  );
};

export default Layout;
