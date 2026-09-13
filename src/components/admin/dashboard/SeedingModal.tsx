import React from 'react';
import { MotionLazy } from '../../ui/MotionLazy';
import { Icon } from '../ui/Icon';

interface SeedingModalProps {
  isOpen: boolean;
}

export const SeedingModal: React.FC<SeedingModalProps> = ({ isOpen }) => (
  <MotionLazy component="AnimatePresence">
    {isOpen && (
      <MotionLazy component="motion.div"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[99999] flex items-center justify-center p-6 bg-stone-900/60 backdrop-blur-md"
      >
        <MotionLazy component="motion.div"
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          className="bg-white rounded-[40px] p-10 md:p-14 shadow-[0_30px_100px_rgba(0,0,0,0.2)] border border-stone-100 max-w-xl w-full relative z-10 flex flex-col items-center text-center gap-10 overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1.5 bg-stone-50">
            <MotionLazy component="motion.div"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 15, ease: "easeInOut" }}
              className="h-full bg-gold shadow-[0_0_15px_rgba(197,160,89,0.5)]"
            />
          </div>

          <div className="w-24 h-24 rounded-[32px] bg-stone-900 flex items-center justify-center relative overflow-hidden shadow-2xl">
            <Icon name="Loader2" className="w-10 h-10 text-white animate-spin relative z-10" />
            <div className="absolute inset-0 bg-gold/20 animate-pulse" />
          </div>

          <div className="space-y-4">
            <h3 className="text-4xl font-serif italic text-stone-900">Génération Intelligence</h3>
            <p className="text-[10px] font-black uppercase tracking-[0.5em] text-gold pl-2">Initialisation de l'écosystème Premium</p>
          </div>

          <div className="p-8 bg-stone-50 rounded-[32px] border border-stone-100 w-full">
            <p className="text-sm text-stone-600 leading-relaxed font-medium italic">
              "Nous construisons votre cockpit analytique de démonstration. Cette opération synchronise les flux financiers, le planning et la santé de la cavalerie pour une expérience cockpit complète."
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-gold animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-gold animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 rounded-full bg-gold animate-bounce [animation-delay:0.4s]" />
            </div>
            <span className="text-[9px] font-black uppercase tracking-widest text-stone-400">Synchronisation des données Analytics</span>
          </div>
        </MotionLazy>
      </MotionLazy>
    )}
  </MotionLazy>
);
