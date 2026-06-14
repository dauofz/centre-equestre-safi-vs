import React from 'react';
import { Heart, ShieldCheck, AlertCircle, Calendar, Clock } from 'lucide-react';
import { Horse } from '@/types';
import { cn } from '@/lib/utils';

interface HorseDetailHealthProps {
  horse: Horse;
  t: (key: string) => string;
}

export const HorseDetailHealth: React.FC<HorseDetailHealthProps> = ({ horse, t }) => {
  return (
    <div className="space-y-8">
      {/* Health Status Card */}
      <div className="bg-white p-8 rounded-[40px] shadow-sm border border-olive/5">
        <h4 className="text-xl font-serif italic text-olive mb-8 flex items-center gap-3">
          <Heart className="w-5 h-5 text-gold" />
          {t('health')}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-gold/5 p-6 rounded-[32px] border border-gold/10">
            <h5 className="text-[10px] font-black uppercase tracking-widest text-gold mb-4">{t('healthStatus')}</h5>
            <p className="text-2xl font-serif italic text-olive uppercase">{t(`status_${horse.healthStatus || 'healthy'}`)}</p>
          </div>
          <div className="bg-olive/5 p-6 rounded-[32px] border border-olive/10">
            <h5 className="text-[10px] font-black uppercase tracking-widest text-olive/40 mb-4">{t('lastCheck')}</h5>
            <p className="text-2xl font-serif italic text-olive">{horse.lastCheck || '—'}</p>
          </div>
        </div>
      </div>

      {/* Critical Notes */}
      {horse.criticalNotes && (
        <div className="bg-rose-50 p-6 rounded-[32px] border border-rose-100">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-4 h-4 text-rose-500" />
            <h5 className="text-[10px] font-black uppercase tracking-widest text-rose-500">{t('criticalNotes')}</h5>
          </div>
          <p className="text-sm text-rose-700">{horse.criticalNotes}</p>
        </div>
      )}

      {/* Health Notes */}
      {horse.healthNotes && (
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-olive/5">
          <h5 className="text-[10px] font-black uppercase tracking-widest text-olive/30 mb-4">{t('healthNotes')}</h5>
          <p className="text-sm text-olive">{horse.healthNotes}</p>
        </div>
      )}

      {/* Next Checks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {horse.nextVaccine && (
          <div className="bg-white p-6 rounded-[32px] shadow-sm border border-olive/5">
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="w-4 h-4 text-gold" />
              <h5 className="text-[10px] font-black uppercase tracking-widest text-olive/30">{t('nextVaccine')}</h5>
            </div>
            <p className="font-bold text-olive">{horse.nextVaccine}</p>
          </div>
        )}
        {horse.nextDeworming && (
          <div className="bg-white p-6 rounded-[32px] shadow-sm border border-olive/5">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-4 h-4 text-gold" />
              <h5 className="text-[10px] font-black uppercase tracking-widest text-olive/30">{t('nextDeworming')}</h5>
            </div>
            <p className="font-bold text-olive">{horse.nextDeworming}</p>
          </div>
        )}
      </div>
    </div>
  );
};
