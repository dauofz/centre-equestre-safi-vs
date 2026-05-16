import React from 'react';
import { useTranslation } from 'react-i18next';
import { Camera, Info, Eye, EyeOff, Video } from 'lucide-react';
import { AssetUpload } from '../../ui/AssetUpload';
import { Button } from '../../ui/Button';
import { cn } from '../../../lib/utils';
import { compressImage } from '../../../lib/imageUtils';

const Helper: React.FC<{ text: string }> = ({ text }) => (
  <div className="flex items-start gap-2 bg-gold/5 p-3 rounded-xl border border-gold/10 mt-1">
    <Info className="w-3 h-3 text-gold shrink-0 mt-0.5" />
    <p className="text-[10px] text-olive/60 leading-normal">{text}</p>
  </div>
);

interface HeritageSectionProps {
  vitrineConfig: any;
  setVitrineConfig: (v: any) => void;
}

export const HeritageSection: React.FC<HeritageSectionProps> = ({ vitrineConfig, setVitrineConfig }) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between bg-stone-100 p-6 rounded-[32px] border border-stone-200">
        <div className="flex items-center gap-4">
          <div className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors",
            vitrineConfig.showHeritage !== false ? "bg-emerald-500 text-white" : "bg-stone-300 text-stone-500"
          )}>
            {vitrineConfig.showHeritage !== false ? <Eye className="w-6 h-6" /> : <EyeOff className="w-6 h-6" />}
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-widest text-olive">Section Histoire & Esprit</h4>
            <p className="text-[10px] font-bold text-olive/40 italic">Activer ou masquer cette section sur la vitrine</p>
          </div>
        </div>
        <button 
          onClick={() => setVitrineConfig({...vitrineConfig, showHeritage: vitrineConfig.showHeritage === false})}
          className={cn(
            "px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
            vitrineConfig.showHeritage !== false ? "bg-white text-emerald-600 shadow-sm" : "bg-stone-200 text-stone-500"
          )}
        >
          {vitrineConfig.showHeritage !== false ? 'Activée' : 'Désactivée'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('heritageTitleField')}</label>
            <input 
              value={vitrineConfig.heritageTitle || ''}
              onChange={(e) => setVitrineConfig({...vitrineConfig, heritageTitle: e.target.value})}
              className="w-full bg-white rounded-2xl border border-olive/10 py-3 px-5 text-olive text-sm font-bold" 
              placeholder={t('heritageTitlePlaceholder')}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('heritageDescField')}</label>
            <textarea 
              value={vitrineConfig.heritageDesc || ''}
              onChange={(e) => setVitrineConfig({...vitrineConfig, heritageDesc: e.target.value})}
              className="w-full bg-white rounded-2xl border border-olive/10 py-3 px-5 text-olive text-sm min-h-[150px]" 
              placeholder={t('heritageDescPlaceholder')}
            />
            <Helper text={t('heritageDescHint')} />
          </div>
        </div>
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('citation')}</label>
            <textarea 
              value={vitrineConfig.heritageQuote || ''}
              onChange={(e) => setVitrineConfig({...vitrineConfig, heritageQuote: e.target.value})}
              className="w-full bg-white rounded-2xl border border-olive/10 py-3 px-5 text-olive text-sm italic" 
              placeholder={t('heritageQuotePlaceholder')}
            />
            <Helper text={t('heritageQuoteHint')} />
          </div>
          <div className="grid grid-cols-1 gap-8">
            {[1, 2].map(num => (
              <div key={num} className="p-6 bg-cream/20 rounded-[32px] border border-olive/5 space-y-4">
                <AssetUpload 
                  label={t(`heritageImageLabel${num}`)}
                  type="any"
                  value={vitrineConfig[`heritageImage${num}`]}
                  onUpload={(url) => setVitrineConfig({...vitrineConfig, [`heritageImage${num}`]: url})}
                  aspectRatio={num === 1 ? "aspect-[4/3]" : "aspect-square"}
                />
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-olive/30 ml-2">{t('heritageTileTitle')}</label>
                    <input 
                      value={vitrineConfig[`heritageImageTitle${num}`] || ''}
                      onChange={(e) => setVitrineConfig({...vitrineConfig, [`heritageImageTitle${num}`]: e.target.value})}
                      className="w-full bg-white rounded-xl border border-olive/10 py-2 px-4 text-olive text-[10px] font-bold" 
                      placeholder="Ex: Passion & Rigueur"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase font-bold text-olive/30 ml-2">{t('heritageCTA')}</label>
                    <input 
                      value={vitrineConfig[`heritageImageCTA${num}`] || ''}
                      onChange={(e) => setVitrineConfig({...vitrineConfig, [`heritageImageCTA${num}`]: e.target.value})}
                      className="w-full bg-white rounded-xl border border-olive/10 py-2 px-4 text-olive text-[10px] font-bold" 
                      placeholder="Ex: Découvrir"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
