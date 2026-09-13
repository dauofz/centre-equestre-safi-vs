import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useData } from '../../context/DataContext';
import { ClubLogo } from './ClubLogo';

interface PageLoaderProps {
  isLoading: boolean;
}

export const PageLoader: React.FC<PageLoaderProps> = ({ isLoading }) => {
  const { vitrineConfig, loading: dataLoading } = useData();
  const [logoError, setLogoError] = useState(false);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ 
            opacity: 0,
            transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] }
          }}
          className="fixed inset-0 z-[9999] bg-stone-950 flex flex-col items-center justify-center overflow-hidden"
        >
          {/* Subtle Ambient Background */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.05)_0%,transparent_70%)]" />

          <div className="relative z-10 flex flex-col items-center gap-12">
            {/* Main Stage */}
            <div className="relative w-64 h-64 md:w-96 md:h-96 flex items-center justify-center">
              
              {/* Spinning Ring */}
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 rounded-full border border-gold/10"
              />
              
              {/* Growing White Container */}
              <motion.div 
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ 
                  duration: 1.2, 
                  ease: [0.16, 1, 0.3, 1],
                  delay: 0.1 
                }}
                className="absolute inset-0 bg-white rounded-full shadow-[0_0_60px_rgba(255,255,255,0.1)] flex items-center justify-center overflow-hidden p-6"
              >
                <motion.div
                  key="site-logo-container"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.8, ease: "circOut", delay: 0.2 }}
                  className="w-full h-full flex items-center justify-center p-4 relative"
                >
                  {vitrineConfig?.logoUrl && vitrineConfig.logoUrl.trim() !== "" && !logoError ? (
                    <img 
                      src={vitrineConfig.logoUrl} 
                      alt="Logo" 
                      className="w-full h-full object-contain animate-fade-in"
                      referrerPolicy="no-referrer"
                      onError={() => setLogoError(true)}
                    />
                  ) : (
                    <ClubLogo className="w-4/5 h-4/5" variant="color" />
                  )}

                  {/* Elegant gold load indicator arc circling inside the container */}
                  {isLoading && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="w-24 h-24 md:w-32 md:h-32 rounded-full border-2 border-transparent border-t-gold/30"
                      />
                    </div>
                  )}
                </motion.div>
              </motion.div>
            </div>

            {/* Site Identity */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 1 }}
              className="flex flex-col items-center gap-4"
            >
              <div className="flex flex-col items-center gap-2">
                <span className="text-gold font-black tracking-[0.8em] text-[10px] md:text-[12px] uppercase">
                  {vitrineConfig?.acronym || 'CES'}
                </span>
                <span className="text-cream/30 font-serif italic text-xs tracking-widest text-center px-4">
                  {vitrineConfig?.heroTitle || 'CENTRE ÉQUESTRE'}
                </span>
              </div>
              
              {/* Minimal Loading Bar */}
              <div className="w-32 h-[1px] bg-white/5 relative mt-4 overflow-hidden">
                <motion.div 
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-0 bg-gold/30"
                />
              </div>
            </motion.div>
          </div>

          {/* Minimalist Grid Pattern Overlay */}
          <div className="absolute inset-0 opacity-[0.02] pointer-events-none" 
               style={{ backgroundImage: 'radial-gradient(circle, #D4AF37 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
