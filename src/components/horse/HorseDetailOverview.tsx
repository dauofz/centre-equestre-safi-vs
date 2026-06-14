import React from 'react';
import { useTranslation } from 'react-i18next';
import { Info, Activity, TrendingUp } from 'lucide-react';
import { Horse } from '@/types';
import { cn } from '@/lib/utils';
import { HelpIcon } from '@/components/modals/shared';

interface HorseDetailOverviewProps {
  horse: Horse;
  t: (key: string, options?: any) => string;
}

export const HorseDetailOverview: React.FC<HorseDetailOverviewProps> = ({ horse, t }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-olive/5">
          <h4 className="text-xl font-serif italic text-olive mb-8 flex items-center gap-3">
            <Info className="w-5 h-5 text-gold" />
            {t('card_identity_title')}
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: t('birthDate'), value: horse.birthDate, help: t('helpBirthDate') },
              { label: t('sire'), value: horse.sire, help: t('helpSire') },
              { label: t('dam'), value: horse.dam, help: t('helpDam') },
              { label: t('usage'), value: horse.usage, help: t('helpUsage') },
              { label: t('microchip'), value: horse.microchip, help: t('helpMicrochip') },
              { label: t('passport'), value: horse.passportNumber, help: t('helpPassport') },
              { label: t('sex'), value: horse.sex ? t(horse.sex.toLowerCase()) : undefined, help: t('helpSex') },
              { label: t('coatColor'), value: horse.coatColor, help: t('helpCoatColor') },
            ].map((item, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{item.label}</p>
                  <HelpIcon text={item.help} />
                </div>
                <p className="font-bold text-olive">{item.value || '—'}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-gold/5 p-8 rounded-[40px] border border-gold/10">
            <h5 className="text-[10px] font-black uppercase tracking-widest text-gold mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {t('health')}
                <HelpIcon text={t('helpHealthStatus')} />
              </div>
              <Activity className="w-4 h-4 opacity-30" />
            </h5>
            <p className="text-2xl font-serif italic text-olive uppercase">
              {t(`status_${horse.healthStatus || 'healthy'}`)}
            </p>
            <p className="text-[9px] font-black uppercase text-olive/30 mt-2">
              {t('lastCheck')}: {horse.lastCheck || '—'}
            </p>
          </div>
          <div className="bg-olive/5 p-8 rounded-[40px] border border-olive/10">
            <h5 className="text-[10px] font-black uppercase tracking-widest text-olive/40 mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {t('training')}
                <HelpIcon text={t('helpTraining')} />
              </div>
              <TrendingUp className="w-4 h-4 opacity-30" />
            </h5>
            <p className="text-2xl font-serif italic text-olive">{horse.progress || t('stable')}</p>
            <p className="text-[9px] font-black uppercase text-olive/30 mt-2">
              {t('lastCheck')}: {horse.lastCheck || '—'}
            </p>
          </div>
        </div>

        {horse.temperamentTraits && horse.temperamentTraits.length > 0 && (
          <div className="bg-white p-8 rounded-[40px] shadow-sm border border-olive/5">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-olive/30 mb-4">{t('temperament')}</h4>
            <div className="flex flex-wrap gap-2">
              {horse.temperamentTraits.map((trait: string) => (
                <span key={trait} className="px-4 py-2 rounded-full bg-gold/10 text-gold text-[10px] font-black uppercase tracking-widest">
                  {t(`trait_${trait}`)}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-6">
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-olive/5">
          <h5 className="text-[10px] font-black uppercase tracking-widest text-olive/30 mb-4">{t('owner')}</h5>
          <p className="font-bold text-olive">{horse.owner || '—'}</p>
        </div>
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-olive/5">
          <h5 className="text-[10px] font-black uppercase tracking-widest text-olive/30 mb-4">{t('level')}</h5>
          <p className="font-bold text-olive">{horse.level || '—'}</p>
        </div>
        <div className="bg-white p-6 rounded-[32px] shadow-sm border border-olive/5">
          <h5 className="text-[10px] font-black uppercase tracking-widest text-olive/30 mb-4">{t('height')}</h5>
          <p className="font-bold text-olive">{horse.height ? `${horse.height} cm` : '—'}</p>
        </div>
      </div>
    </div>
  );
};
