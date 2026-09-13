import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Info, Activity, TrendingUp, AlertTriangle,
  Star, MessageSquare, Trophy as HorseIcon
} from 'lucide-react';
import { Horse } from '../../../types';
import { cn } from '../../../lib/utils';
import { HelpIcon } from '../../modals/shared';

interface HorseDetailOverviewProps {
  horse: Horse;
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

export const HorseDetailOverview: React.FC<HorseDetailOverviewProps> = ({ horse }) => {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left Column - Main Identity Cards */}
      <div className="lg:col-span-2 space-y-8">
        <div className="bg-white p-8 rounded-[40px] shadow-sm border border-olive/5">
          <h4 className="text-xl font-serif italic text-olive mb-8 flex items-center gap-3">
            <Info className="w-5 h-5 text-gold" />
            {t('card_identity_title')}
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('birthDate')}</p>
                <HelpIcon text="Date de naissance officielle figurant sur le livret d'accompagnement." />
              </div>
              <p className="font-bold text-olive">{horse.birthDate || '—'}</p>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('sire')}</p>
                <HelpIcon text="Identité du géniteur (Père)." />
              </div>
              <p className="font-bold text-olive">{horse.sire || '—'}</p>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('dam')}</p>
                <HelpIcon text="Identité de la lice (Mère)." />
              </div>
              <p className="font-bold text-olive">{horse.dam || '—'}</p>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('usage')}</p>
                <HelpIcon text="Activité principale assignée à cet équidé (Club, Concours, etc.)." />
              </div>
              <p className="font-bold text-olive">{horse.usage || '—'}</p>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('microchip')}</p>
                <HelpIcon text="Numéro de puce électronique à 15 chiffres." />
              </div>
              <p className="font-bold text-olive text-xs">{horse.microchip || '—'}</p>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('passport')}</p>
                <HelpIcon text="Numéro d'identification unique (UELN) ou numéro de passeport." />
              </div>
              <p className="font-bold text-olive text-xs">{horse.passportNumber || '—'}</p>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('sex')}</p>
                <HelpIcon text="Genre de l'équidé (Mâle, Femelle, Hongre)." />
              </div>
              <p className="font-bold text-olive">{horse.sex ? t(horse.sex.toLowerCase()) : '—'}</p>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('coatColor')}</p>
                <HelpIcon text="Couleur et particularités de la robe." />
              </div>
              <p className="font-bold text-olive">{horse.coatColor || '—'}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-gold/5 p-8 rounded-[40px] border border-gold/10">
            <h5 className="text-[10px] font-black uppercase tracking-widest text-gold mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {t('health')}
                <HelpIcon text="État de santé global basé sur le dernier bilan vétérinaire." />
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
                <HelpIcon text="Niveau de progression et intensité du travail récent." />
              </div>
              <TrendingUp className="w-4 h-4 opacity-30" />
            </h5>
            <p className="text-2xl font-serif italic text-olive">{horse.progress || 'Stable'}</p>
            <p className="text-[9px] font-black uppercase text-olive/30 mt-2">
              {horse.sessionsNum || 0} {t('sessionsNum')} • {horse.totalTime || '0h'}
            </p>
          </div>
        </div>

        {horse.notes && (
          <div className="bg-white p-8 rounded-[40px] border border-olive/5 italic">
            <div className="flex items-center justify-between mb-4">
              <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('notes')}</p>
              <HelpIcon text="Observations générales et particularités de cet équidé." />
            </div>
            <p className="text-sm text-olive/70 leading-relaxed">"{horse.notes}"</p>
          </div>
        )}
      </div>

      {/* Right Column - Status & Fast Glance */}
      <div className="space-y-8">
        <div className="bg-white p-8 rounded-[40px] border border-olive/5 shadow-sm space-y-6">
          <h5 className="text-[10px] font-black uppercase tracking-widest text-gold flex items-center gap-2">
            <HorseIcon className="w-4 h-4" />
            {t('skills')}
            <HelpIcon text="Évaluation des aptitudes techniques mise à jour périodiquement." />
          </h5>
          <div className="space-y-4">
            {[
              { label: t('dressage_skill'), value: horse.skillDressage, help: "Précision des figures et souplesse." },
              { label: t('obstacle_skill'), value: horse.skillObstacle, help: "Force de saut et respect." },
              { label: t('longe_skill'), value: horse.skillLonge, help: "Équilibre et obéissance en longe." },
              { label: t('comportement_skill'), value: horse.skillComportement, help: "Facilité de manipulation et calme." },
            ].map(skill => (
              <div key={skill.label} className="flex justify-between items-center bg-olive/[0.02] p-4 rounded-2xl">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-tight text-olive/60">{skill.label}</span>
                  <HelpIcon text={skill.help} />
                </div>
                <StarRating value={skill.value as number || 0} />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-8 rounded-[40px] border border-olive/5 shadow-sm">
          <h5 className="text-[10px] font-black uppercase tracking-widest text-olive mb-6 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-gold" />
            {t('behavior')}
            <HelpIcon text="Traits de caractère et observations comportementales." />
          </h5>
          <div className="flex flex-wrap gap-2 mb-6">
            {(horse.temperamentTraits || []).map(trait => trait && (
              <span key={trait} className="px-4 py-2 bg-gold/5 rounded-full text-[9px] font-black uppercase tracking-widest text-gold">
                {t(`trait_${trait.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")}`) || trait}
              </span>
            ))}
          </div>
          {horse.criticalNotes && (
            <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl">
              <div className="text-[9px] font-black text-rose-500 uppercase tracking-widest mb-1 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  {t('criticalAttention')}
                </div>
                <HelpIcon text="Informations de sécurité cruciales pour la manipulation de ce cheval." />
              </div>
              <p className="text-[11px] font-bold text-rose-900 leading-tight">
                {horse.criticalNotes}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
