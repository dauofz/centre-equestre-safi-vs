import React from 'react';
import { useTranslation } from 'react-i18next';
import { Horse } from '../../../types';
import { HelpIcon } from '../../modals/shared';

interface HorseDetailTrainingProps {
  horse: Horse;
}

export const HorseDetailTraining: React.FC<HorseDetailTrainingProps> = ({ horse }) => {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="bg-white p-8 rounded-[40px] border border-olive/5">
        <h4 className="text-xl font-serif italic text-olive mb-6">{t('card_work_title')}</h4>
        <div className="grid grid-cols-2 gap-6">
          <div className="bg-olive/[0.02] p-6 rounded-[32px]">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[9px] font-black text-olive/30 uppercase tracking-widest">{t('sessionsNum')}</p>
              <HelpIcon text="Nombre total de séances de travail enregistrées." />
            </div>
            <p className="text-3xl font-serif italic text-olive">{horse.sessionsNum || 0}</p>
          </div>
          <div className="bg-olive/[0.02] p-6 rounded-[32px]">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[9px] font-black text-olive/30 uppercase tracking-widest">{t('totalTime')}</p>
              <HelpIcon text="Temps cumulé passé au travail ou en exercice." />
            </div>
            <p className="text-3xl font-serif italic text-olive">{horse.totalTime || '0h'}</p>
          </div>
        </div>
      </div>
      <div className="bg-olive/5 p-8 rounded-[40px] border border-olive/10">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-xl font-serif italic text-olive">{t('progressStatus')}</h4>
          <HelpIcon text="Note globale sur la forme et l'évolution technique actuelle." />
        </div>
        <p className="text-2xl font-serif italic text-gold">{horse.progress || t('progressStable')}</p>
      </div>
    </div>
  );
};
