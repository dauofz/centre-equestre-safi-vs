import React from 'react';
import { useTranslation } from 'react-i18next';
import { Utensils } from 'lucide-react';
import { Horse } from '../../../types';
import { HelpIcon } from '../../modals/shared';

interface HorseDetailFeedingProps {
  horse: Horse;
}

export const HorseDetailFeeding: React.FC<HorseDetailFeedingProps> = ({ horse }) => {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[
        { label: t('morning_ration'), value: horse.feedMorning, help: "Distribution du matin (souvent floconnés ou granulés)." },
        { label: t('midday_ration'), value: horse.feedMidday, help: "Distribution du midi." },
        { label: t('evening_ration'), value: horse.feedEvening, help: "Distribution du soir (ration principale avant la nuit)." },
      ].map(ration => (
        <div key={ration.label} className="bg-white p-8 rounded-[40px] border border-olive/5 flex flex-col h-full">
          <div className="flex items-center justify-between mb-4">
            <p className="text-[10px] font-black uppercase text-gold tracking-widest">{ration.label}</p>
            <HelpIcon text={ration.help} />
          </div>
          <p className="text-lg font-bold text-olive">{ration.value || '—'}</p>
          <Utensils className="w-6 h-6 text-olive/5 mt-auto self-end" />
        </div>
      ))}
      <div className="md:col-span-3 bg-gold/5 p-8 rounded-[40px] border border-gold/10">
        <div className="flex items-center justify-between mb-2">
          <p className="text-[10px] font-black uppercase text-gold tracking-widest">{t('supplements')}</p>
          <HelpIcon text="Vitamines, minéraux ou compléments spécifiques ajoutés aux rations." />
        </div>
        <p className="text-sm font-bold text-olive">{horse.feedSupplements || '—'}</p>
        {horse.feedNotes && (
          <div className="mt-4 pt-4 border-t border-gold/10 italic">
            <p className="text-sm text-olive/60 leading-relaxed">"{horse.feedNotes}"</p>
          </div>
        )}
      </div>
    </div>
  );
};
