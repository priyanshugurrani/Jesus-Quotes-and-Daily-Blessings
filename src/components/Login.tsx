import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { motion } from 'motion/react';
import { Heart, Sparkles, LogIn, ShieldCheck, Book, MessageCircle, AlertCircle, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { isMobile } from 'react-device-detect';

import Logo from './Logo';

const Login: React.FC = () => {
  const { signInWithGoogle, user } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FDFCF8] p-4 relative overflow-hidden">
      {/* Background Ornaments */}
      <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
        <div className="absolute top-10 left-10 w-64 h-64 bg-amber-500 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-amber-200 rounded-full blur-3xl" />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.08)] border border-amber-50 p-10 text-center relative z-10"
      >
        <Logo size="lg" className="mb-8" />

        <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-3">
          Welcome to <span className="text-amber-600">Jesus Quotes and Daily Blessings</span>
        </h1>
        <p className="text-gray-500 mb-10 leading-relaxed italic">
          "I am the light of the world. Whoever follows me will not walk in darkness, but will have the light of life."
        </p>

        <div className="space-y-6 mb-10">
          <div className="flex items-center gap-4 text-left p-4 bg-gray-50 rounded-2xl border border-amber-50">
            <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-amber-600">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">Daily Inspiration</p>
              <p className="text-xs text-gray-500">Receive His word every single day.</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-left p-4 bg-gray-50 rounded-2xl border border-amber-50">
            <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-amber-600">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">Community Interaction</p>
              <p className="text-xs text-gray-500">Like and comment on inspirational posts.</p>
            </div>
          </div>
        </div>

        <button
          onClick={signInWithGoogle}
          className="w-full bg-white text-gray-700 font-bold py-4 rounded-2xl border border-gray-200 hover:bg-gray-50 transition-all shadow-sm active:scale-95 flex items-center justify-center gap-3 text-lg group mb-4"
        >
          <svg className="w-6 h-6" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Sign in with Google
        </button>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-100"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-4 text-gray-400 font-bold tracking-widest">Spiritual Journey</span>
          </div>
        </div>

        {isMobile && (
          <div className="mt-6 p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-3 text-left">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-bold text-amber-900">Mobile User Notice</p>
              <p className="text-[10px] text-amber-700 leading-relaxed">
                If the login popup doesn't appear, please make sure you've opened this link in your <strong>Chrome or Safari browser</strong> directly, not inside another app.
              </p>
              <button 
                onClick={() => window.open(window.location.href, '_blank')}
                className="text-[10px] font-black text-amber-600 flex items-center gap-1 hover:underline mt-1"
              >
                Open in new tab <ExternalLink className="w-3 h-3" />
              </button>
            </div>
          </div>
        )}

        <p className="mt-8 text-[10px] text-gray-400 uppercase tracking-widest font-bold">
          Secure • Private • Spiritual
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
