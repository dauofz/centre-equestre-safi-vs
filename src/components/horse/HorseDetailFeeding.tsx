import React from 'react';
import { Utensils, Clock } from 'lucide-react';
import { Horse } from '@/types';

interface HorseDetailFeedingProps {
  horse: Horse;
  t: (key: string) => string;
}

export const HorseDetailFeeding: React.FC<HorseDetailFeedingProps> = ({ horse, t }) => {
  return (
    <div className="space-y-8">
      {/* Feeding Schedule */}
      <div className="bg-white p-8 rounded-[40px] shadow-sm border border-olive/5">
        <h4 className="text-xl font-serif italic text-olive mb-8 flex items-center gap-3">
          <Utensils className="w-5 h-5 text-gold" />
          {t('feeding')}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-gold/5 p-6 rounded-[32px] border border-gold/10">
            <h5 className="text-[10px] font-black uppercase tracking-widest text-gold mb-4">{t('morning')}</h5>
            <p className="text-sm text-olive">{horse.feedMorning || '—'}</p>
          </div>
          <div className="bg-gold/5 p-6 rounded-[32px] border border-gold/10">
            <h5 className="text-[10px] font-black uppercase tracking-widest text-gold mb-4">{t('midday')}</h5>
            <p className="text-sm text-olive">{horse.feedMidday || '—'}</p>
          </div>
          <div className="bg-gold/5 p-6 rounded-[32px] border border-gold/10">
            <h5 className="text-[10px] font-black uppercase tracking-widest text-gold mb-4">{t('evening')}</h5>
            <p className="text-sm text-olive">{horse.feedEvening || '—'}</p>
          </div>
        </div>
      </div>

      {/* Supplements */}
      {horse.feedSupplements && (
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-olive/5">
          <h5 className="text-[10px] font-black uppercase tracking-widest text-olive/30 mb-4">{t('supplements')}</h5>
          <p className="text-sm text-olive">{horse.feedSupplements}</p>
        </div>
      )}

      {/* Feed Notes */}
      {horse.feedNotes && (
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-olive/5">
          <h5 className="text-[10px] font-black uppercase tracking-widest text-olive/30 mb-4">{t('feedNotes')}</h5>
          <p className="text-sm text-olive">{horse.feedNotes}</p>
        </div>
      )}
    </div>
  );
};
