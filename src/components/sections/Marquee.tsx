import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Trophy as HorseIcon } from 'lucide-react';
import { getTranslatedConfig } from '../../lib/utils';
import { useData } from '../../context/DataContext';

export const Marquee: React.FC = () => {
  const { i18n } = useTranslation();
  const { vitrineConfig } = useData();

  const t_config = (key: string, defaultValue?: string) => 
    getTranslatedConfig(vitrineConfig, key, i18n.language, defaultValue);

  return (
    <div className="py-24 overflow-hidden border-y border-olive/5 bg-cream">
      <motion.div 
        animate={{ x: [0, -1000] }}
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        className="flex whitespace-nowrap gap-32 items-center"
      >
        {[...Array(10)].map((_, i) => (
          <div key={i} className="flex gap-[clamp(2rem,6vw,8rem)] items-center">
            <span className="text-[clamp(2rem,8vw,6rem)] font-serif italic text-olive/10 tracking-tighter uppercase whitespace-nowrap">{t_config('value1Title', 'Excellence')}</span>
            <span className="w-[clamp(2.5rem,5vw,3rem)] h-[clamp(2.5rem,5vw,3rem)] bg-gold/10 rounded-full flex items-center justify-center shrink-0">
              <HorseIcon className="w-1/2 h-1/2 text-gold/30" />
            </span>
            <span className="text-[clamp(2rem,8vw,6rem)] font-serif italic text-olive/10 tracking-tighter uppercase whitespace-nowrap">{t_config('value2Title', 'Prestige')}</span>
            <span className="w-[clamp(2.5rem,5vw,3rem)] h-[clamp(2.5rem,5vw,3rem)] bg-gold/10 rounded-full flex items-center justify-center shrink-0">
              <div className="w-2 h-2 rounded-full bg-gold/30" />
            </span>
          </div>
        ))}
      </motion.div>
    </div>
  );
};
