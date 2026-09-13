import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { cn } from '../../../lib/utils';
import { Horse } from '../../../types';
import { ActionMenu } from '../../ui/ActionMenu';

interface HorseGridCardProps {
  horse: Horse;
  onSelect: (h: Horse) => void;
  onEdit: (h: Horse) => void;
  onArchive: (h: Horse) => void;
  onDelete: (h: Horse) => void;
}

export const HorseGridCard: React.FC<HorseGridCardProps> = ({
  horse: h,
  onSelect,
  onEdit,
  onArchive,
  onDelete
}) => {
  const { t } = useTranslation();

  return (
    <motion.div 
      layout
      key={h.id || h.uid}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass-card p-4 sm:p-10 group relative flex flex-col h-full"
    >
      <div className="aspect-square rounded-[40px] overflow-hidden bg-olive/5 relative mb-6 border border-olive/5 shadow-sm">
        <img 
          src={h.portraitUrl || `https://picsum.photos/seed/${h.id || h.uid}/600/800`} 
          className="w-full h-full object-cover transition-transform duration-700 lg:group-hover:scale-110" 
          loading="lazy"
          alt={h.name}
          referrerPolicy="no-referrer"
        />
        
        {/* Status Badge */}
        <div className="absolute top-4 right-4 z-10">
           <div className={cn(
             "px-3 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest shadow-xl backdrop-blur-md border border-white/20",
             h.healthStatus === 'healthy' ? "bg-emerald-500/80 text-white" : "bg-rose-500/80 text-white animate-pulse"
           )}>
             {t(`status_${h.healthStatus || 'healthy'}_badge`)}
           </div>
        </div>

        {/* Actions Layer */}
        <div className="absolute inset-0 bg-olive/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center p-4">
          <div className="flex justify-center w-full">
            <ActionMenu 
              className="gap-3 sm:gap-6"
              onOpen={() => onSelect(h)}
              onEdit={() => onEdit(h)}
              onArchive={() => onArchive(h)}
              onDelete={() => onDelete(h)}
            />
          </div>
        </div>
      </div>

      <div className="px-2 pb-2">
        <h5 className="text-xl md:text-2xl font-serif italic text-olive group-hover:text-gold transition-colors truncate">{h.name}</h5>
        <div className="flex items-center justify-between mt-2">
          <p className="text-[10px] uppercase font-black tracking-widest text-olive/30 italic truncate">
            {h.breed || t('unknownBreed')}
          </p>
          <span className={cn(
            "text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border shrink-0",
            h.status === 'Active' ? "border-emerald-500/20 text-emerald-600 bg-emerald-50" : "border-gold/20 text-gold bg-gold/5"
          )}>
            {t(`status_${(h.status || 'Active').toLowerCase()}`) || t('status_default')}
          </span>
        </div>
      </div>
    </motion.div>
  );
};
