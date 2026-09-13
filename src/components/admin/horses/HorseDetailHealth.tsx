import React from 'react';
import { useTranslation } from 'react-i18next';
import { AlertCircle } from 'lucide-react';
import { Horse } from '../../../types';
import { HelpIcon } from '../../modals/shared';

interface HorseDetailHealthProps {
  horse: Horse;
}

export const HorseDetailHealth: React.FC<HorseDetailHealthProps> = ({ horse }) => {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="bg-white p-8 rounded-[40px] border border-olive/5">
        <h4 className="text-xl font-serif italic text-olive mb-6">{t('card_health_title')}</h4>
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-[9px] uppercase font-black text-olive/30">{t('lastCheck')}</p>
                <HelpIcon text="Dernière visite vétérinaire ou contrôle de santé effectué." />
              </div>
              <p className="font-bold text-olive">{horse.lastCheck || '—'}</p>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-[9px] uppercase font-black text-olive/30">{t('nextCheck')}</p>
                <HelpIcon text="Date du prochain rappel de vaccin ou visite périodique." />
              </div>
              <p className="font-bold text-olive">{horse.nextCheck || '—'}</p>
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <p className="text-[9px] uppercase font-black text-olive/30">{t('allergies_treatments')}</p>
              <HelpIcon text="Liste des intolérances alimentaires ou traitements médicamenteux en cours." />
            </div>
            <p className="text-sm font-medium text-olive/70">{horse.healthNotes || t('noData')}</p>
          </div>
        </div>
      </div>
      <div className="bg-rose-50/50 p-8 rounded-[40px] border border-rose-100 flex flex-col items-center justify-center text-center">
        <AlertCircle className="w-12 h-12 text-rose-500/20 mb-4" />
        <h5 className="text-sm font-bold text-olive mb-1">{t('eventLog')}</h5>
        <p className="text-[10px] uppercase font-black text-olive/30 tracking-widest">{t('noData')}</p>
      </div>
    </div>
  );
};
