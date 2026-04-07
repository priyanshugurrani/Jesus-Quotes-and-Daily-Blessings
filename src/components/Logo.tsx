import React from 'react';
import { Heart, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface LogoProps {
  className?: string;
  iconClassName?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const Logo: React.FC<LogoProps> = ({ className, iconClassName, size = 'md' }) => {
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-20 h-20',
    xl: 'w-32 h-32'
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-10 h-10',
    xl: 'w-16 h-16'
  };

  return (
    <div className={cn("relative flex items-center justify-center", className)}>
      <motion.div
        className={cn(
          "bg-gradient-to-br from-amber-400 to-amber-600 rounded-3xl flex items-center justify-center text-white shadow-xl border-4 border-white",
          sizes[size],
          iconClassName
        )}
      >
        <Heart className={cn("fill-current", iconSizes[size])} />
        
        <motion.div
          animate={{ 
            scale: [1, 1.1, 1],
          }}
          transition={{ 
            repeat: Infinity, 
            duration: 4,
            ease: "easeInOut"
          }}
          className={cn(
            "absolute bg-white text-amber-500 rounded-full flex items-center justify-center shadow-lg border border-amber-100",
            size === 'sm' ? '-top-1 -right-1 w-4 h-4' : 
            size === 'md' ? '-top-2 -right-2 w-6 h-6' :
            size === 'lg' ? '-top-3 -right-3 w-10 h-10' :
            '-top-4 -right-4 w-14 h-14'
          )}
        >
          <Sparkles className={cn(
            size === 'sm' ? 'w-2 h-2' : 
            size === 'md' ? 'w-3 h-3' :
            size === 'lg' ? 'w-5 h-5' :
            'w-8 h-8'
          )} />
        </motion.div>
      </motion.div>
      
      {/* Decorative Rings */}
      <motion.div
        animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.2, 0.1] }}
        transition={{ repeat: Infinity, duration: 4 }}
        className={cn(
          "absolute border-2 border-amber-200 rounded-full -z-10",
          size === 'sm' ? 'w-12 h-12' : 
          size === 'md' ? 'w-20 h-20' :
          size === 'lg' ? 'w-32 h-32' :
          'w-48 h-48'
        )}
      />
    </div>
  );
};

export default Logo;
