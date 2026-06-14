import React from 'react';
import { Activity, TrendingUp, Clock, Star } from 'lucide-react';
import { Horse } from '@/types';
import { cn } from '@/lib/utils';

interface HorseDetailTrainingProps {
  horse: Horse;
  t: (key: string) => string;
}

const StarRating = ({ value }: { value: number }) => (
  <div className="flex gap-1">
    {[1, 2, 3, 4, 5].map((star) => (
      <Star 
        key={star} 
        className={cn("w-4 h-4", star <= value ? "fill-gold text-gold" : "text-olive/10")} 
      />
    ))}
  </div>
);

export const HorseDetailTraining: React.FC<HorseDetailTrainingProps> = ({ horse, t }) => {
  return (
    <div className="space-y-8">
      {/* Training Overview */}
      <div className="bg-white p-8 rounded-[40px] shadow-sm border border-olive/5">
        <h4 className="text-xl font-serif italic text-olive mb-8 flex items-center gap-3">
          <Activity className="w-5 h-5 text-gold" />
          {t('training')}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-olive/5 p-6 rounded-[32px] border border-olive/10">
            <h5 className="text-[10px] font-black uppercase tracking-widest text-olive/40 mb-4">{t('progress')}</h5>
            <p className="text-2xl font-serif italic text-olive">{horse.progress || '—'}</p>
          </div>
          <div className="bg-olive/5 p-6 rounded-[32px] border border-olive/10">
            <h5 className="text-[10px] font-black uppercase tracking-widest text-olive/40 mb-4">{t('sessionsNum')}</h5>
            <p className="text-2xl font-serif italic text-olive">{horse.sessionsNum || 0}</p>
          </div>
          <div className="bg-olive/5 p-6 rounded-[32px] border border-olive/10">
            <h5 className="text-[10px] font-black uppercase tracking-widest text-olive/40 mb-4">{t('totalTime')}</h5>
            <p className="text-2xl font-serif italic text-olive">{horse.totalTime ? `${horse.totalTime}h` : '—'}</p>
          </div>
        </div>
      </div>

      {/* Skills Assessment */}
      <div className="bg-white p-8 rounded-[40px] shadow-sm border border-olive/5">
        <h5 className="text-[10px] font-black uppercase tracking-widest text-olive/30 mb-6">{t('skills')}</h5>
        <div className="space-y-4">
          {[
            { label: t('dressage'), value: horse.skillDressage },
            { label: t('jumping'), value: horse.skillObstacle },
            { label: t('longe'), value: horse.skillLonge },
            { label: t('comportement'), value: horse.skillComportement },
          ].filter(s => s.value !== undefined).map((skill) => (
            <div key={skill.label} className="flex items-center justify-between">
              <span className="text-sm font-bold text-olive">{skill.label}</span>
              <StarRating value={skill.value || 0} />
            </div>
          ))}
        </div>
      </div>

      {/* Last Check */}
      {horse.lastCheck && (
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-olive/5">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-gold" />
            <h5 className="text-[10px] font-black uppercase tracking-widest text-olive/30">{t('lastCheck')}</h5>
          </div>
          <p className="font-bold text-olive">{horse.lastCheck}</p>
        </div>
      )}
    </div>
  );
};
