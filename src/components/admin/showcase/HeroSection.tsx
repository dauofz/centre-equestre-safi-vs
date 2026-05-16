import React from 'react';
import { useTranslation } from 'react-i18next';
import { Camera, Smartphone, Star, Eye, EyeOff, Video } from 'lucide-react';
import { AssetUpload } from '../../ui/AssetUpload';
import { Button } from '../../ui/Button';
import { cn } from '../../../lib/utils';
import { compressImage } from '../../../lib/imageUtils';

interface HelperProps {
  text: string;
}

const Helper: React.FC<HelperProps> = ({ text }) => (
  <div className="flex items-start gap-2 bg-gold/5 p-3 rounded-xl border border-gold/10 mt-1">
    <div className="w-3 h-3 text-gold shrink-0 mt-0.5" />
    <p className="text-[10px] text-olive/60 leading-normal">{text}</p>
  </div>
);

interface HeroSectionProps {
  vitrineConfig: any;
  setVitrineConfig: (v: any) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ vitrineConfig, setVitrineConfig }) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between bg-stone-100 p-6 rounded-[32px] border border-stone-200">
        <div className="flex items-center gap-4">
          <div className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors",
            vitrineConfig.showHero !== false ? "bg-emerald-500 text-white" : "bg-stone-300 text-stone-500"
          )}>
            {vitrineConfig.showHero !== false ? <Eye className="w-6 h-6" /> : <EyeOff className="w-6 h-6" />}
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-widest text-olive">Section d'accueil</h4>
            <p className="text-[10px] font-bold text-olive/40 italic">Activer ou masquer cette section sur la vitrine</p>
          </div>
        </div>
        <button 
          onClick={() => setVitrineConfig({...vitrineConfig, showHero: vitrineConfig.showHero === false})}
          className={cn(
            "px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
            vitrineConfig.showHero !== false ? "bg-white text-emerald-600 shadow-sm" : "bg-stone-200 text-stone-500"
          )}
        >
          {vitrineConfig.showHero !== false ? 'Activée' : 'Désactivée'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-8">
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic flex items-center gap-2">
              <Star className="w-3 h-3 text-gold" /> {t('acronymLabel') || "Acronyme du Centre"}
            </label>
            <input 
              value={vitrineConfig.acronym || ''}
              onChange={(e) => setVitrineConfig({...vitrineConfig, acronym: e.target.value.toUpperCase().slice(0, 5)})}
              className="w-full bg-white rounded-3xl border border-olive/10 py-4 px-6 text-olive text-sm font-bold focus:ring-2 focus:ring-gold/20 outline-none transition-all uppercase" 
              placeholder={t('acronymPlaceholder') || "Ex: CES"} 
              maxLength={5}
            />
            <Helper text={t('acronymHint') || "L'acronyme sera affiché sur les fiches cavalerie et dans les menus (max 5 char)."} />
          </div>

          <div className="space-y-4">
            <AssetUpload 
              label={t('heroImageLabel')}
              type="any"
              value={vitrineConfig.heroImage}
              onUpload={(url) => setVitrineConfig({...vitrineConfig, heroImage: url})}
              helperText={t('heroImageHint')}
              aspectRatio="aspect-video"
            />
          </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('heroTitleLabel')}</label>
          <input 
            value={vitrineConfig.heroTitle || ''}
            onChange={(e) => setVitrineConfig({...vitrineConfig, heroTitle: e.target.value})}
            className="w-full bg-white rounded-3xl border border-olive/10 py-4 px-6 text-olive text-sm font-bold focus:ring-2 focus:ring-gold/20 outline-none transition-all" 
            placeholder={t('heroTitlePlaceholder')} 
          />
          <Helper text={t('heroTitleHint')} />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('heroSloganLabel')}</label>
          <textarea 
            value={vitrineConfig.heroSlogan || ''}
            onChange={(e) => setVitrineConfig({...vitrineConfig, heroSlogan: e.target.value})}
            className="w-full bg-white rounded-3xl border border-olive/10 py-4 px-6 text-olive text-sm min-h-[100px] focus:ring-2 focus:ring-gold/20 outline-none transition-all" 
            placeholder={t('heroSloganDefault')} 
          />
          <Helper text={t('heroSloganHint')} />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('heroDescLabel')}</label>
          <textarea 
            value={vitrineConfig.heroDesc || ''}
            onChange={(e) => setVitrineConfig({...vitrineConfig, heroDesc: e.target.value})}
            className="w-full bg-white rounded-3xl border border-olive/10 py-4 px-6 text-olive text-sm min-h-[120px] focus:ring-2 focus:ring-gold/20 outline-none transition-all" 
            placeholder={t('heroDescDefault')} 
          />
          <Helper text={t('heroDescHint')} />
        </div>
      </div>

      <div className="space-y-6">
        <div className="p-8 rounded-[48px] bg-white border border-olive/10 overflow-hidden relative group h-[450px] shadow-xl shadow-olive/5">
          <div className="absolute inset-0 bg-olive/20 z-0 text-white flex items-center justify-center">
            {vitrineConfig.heroImage ? (
              <img 
                src={vitrineConfig.heroImage} 
                alt="Aperçu" 
                className="w-full h-full object-cover opacity-60"
              />
            ) : (
              <Video className="w-12 h-12 opacity-20" />
            )}
          </div>
          <div className="relative z-10 flex flex-col items-center justify-center h-full text-center p-8">
            <span className="text-gold font-black tracking-[0.4em] text-[10px] uppercase mb-4 drop-shadow-md">{t('showcasePreview')}</span>
            <h1 className="text-4xl font-serif italic text-white mb-4 drop-shadow-lg">{vitrineConfig.heroTitle}</h1>
            <p className="text-xs text-white/90 font-serif italic max-w-xs drop-shadow-md leading-relaxed">{vitrineConfig.heroSlogan}</p>
          </div>
        </div>
        <div className="p-6 bg-cream/30 rounded-3xl border border-olive/10 italic text-[10px] text-olive/60 text-center">
          {t('publishChangesHint')}
        </div>
      </div>
    </div>
    </div>
  );
};
