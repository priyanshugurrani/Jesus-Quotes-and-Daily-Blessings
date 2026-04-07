import React from 'react';
import { motion } from 'motion/react';
import Logo from './Logo';

const SplashScreen: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#FDFCF8] overflow-hidden relative">
      {/* Background Glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-amber-100/50 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center">
        <Logo size="xl" className="mb-8" />
        
        <div className="text-center">
          <h1 className="text-3xl font-black text-gray-900 tracking-tight mb-2">
            Jesus Quotes
          </h1>
          <p className="text-amber-600 font-bold uppercase tracking-[0.3em] text-xs">
            Daily Blessings
          </p>
        </div>

        <div className="w-48 h-1 bg-amber-100 rounded-full mt-12 relative overflow-hidden">
          <motion.div 
            animate={{ x: [-200, 200] }}
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            className="absolute inset-0 w-1/2 bg-amber-500 rounded-full"
          />
        </div>
        
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="mt-6 text-gray-400 text-[10px] font-bold uppercase tracking-widest animate-pulse"
        >
          Gathering Blessings...
        </motion.p>
      </div>

      <div className="absolute bottom-10 text-center">
        <p className="text-[10px] text-gray-300 font-medium uppercase tracking-[0.2em]">
          Spread the Light
        </p>
      </div>
    </div>
  );
};

export default SplashScreen;
