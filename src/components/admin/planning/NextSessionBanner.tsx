import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Clock } from 'lucide-react';
import { format } from 'date-fns';
import { dateLocales } from './dateLocales';

interface NextSessionBannerProps {
  nextSession: any;
  language: string;
}

export const NextSessionBanner: React.FC<NextSessionBannerProps> = ({ nextSession, language }) => {
  const { t } = useTranslation();
  const locale = dateLocales[language] || dateLocales.fr;

  if (!nextSession) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-gold/10 border border-gold/20 p-4 rounded-3xl flex items-center justify-between gap-4 mb-2"
    >
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 bg-gold rounded-2xl flex items-center justify-center text-white shadow-lg shadow-gold/20">
          <Clock className="w-5 h-5" />
        </div>
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-gold">{t('planning.nextSessionTitle')}</p>
          <h4 className="text-lg font-serif italic text-olive">{nextSession.title}</h4>
        </div>
      </div>
      <div className="text-right">
        <p className="text-[10px] font-black uppercase tracking-widest text-olive/40">
          {format(new Date(nextSession.start), 'EEEE d MMMM', { locale })}
        </p>
        <p className="text-xl font-black text-olive">{format(new Date(nextSession.start), 'HH:mm')}</p>
      </div>
    </motion.div>
  );
};
