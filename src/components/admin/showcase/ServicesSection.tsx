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

interface ServicesSectionProps {
  vitrineConfig: any;
  setVitrineConfig: (v: any) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ vitrineConfig, setVitrineConfig }) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between bg-stone-100 p-6 rounded-[32px] border border-stone-200">
        <div className="flex items-center gap-4">
          <div className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors",
            vitrineConfig.showServices !== false ? "bg-emerald-500 text-white" : "bg-stone-300 text-stone-500"
          )}>
            {vitrineConfig.showServices !== false ? <Eye className="w-6 h-6" /> : <EyeOff className="w-6 h-6" />}
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-widest text-olive">Section Services & Domaine</h4>
            <p className="text-[10px] font-bold text-olive/40 italic">Activer ou masquer la présentation des infrastructures</p>
          </div>
        </div>
        <button 
          onClick={() => setVitrineConfig({...vitrineConfig, showServices: vitrineConfig.showServices === false})}
          className={cn(
            "px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
            vitrineConfig.showServices !== false ? "bg-white text-emerald-600 shadow-sm" : "bg-stone-200 text-stone-500"
          )}
        >
          {vitrineConfig.showServices !== false ? 'Activée' : 'Désactivée'}
        </button>
      </div>

      <div className="space-y-2 max-w-xl">
        <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">Titre de la section</label>
        <input 
          value={vitrineConfig.servicesTitle || ''}
          onChange={(e) => setVitrineConfig({...vitrineConfig, servicesTitle: e.target.value})}
          className="w-full bg-white rounded-2xl border border-olive/10 py-4 px-6 text-olive text-sm font-bold shadow-sm" 
        />
        <Helper text={t('servicesTitleHint')} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {[1, 2, 3, 4].map(idx => (
          <div key={idx} className="p-8 bg-white rounded-[40px] border border-olive/10 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">Bloc Service {idx}</label>
              <div className="flex items-center gap-2">
                 <span className="text-[9px] font-black uppercase text-olive/40 italic">Affichage</span>
                 <button 
                  onClick={() => setVitrineConfig({...vitrineConfig, [`showService${idx}`]: vitrineConfig[`showService${idx}`] === false})}
                  className={cn(
                    "w-8 h-4 rounded-full relative transition-colors",
                    vitrineConfig[`showService${idx}`] !== false ? "bg-emerald-500" : "bg-stone-200"
                  )}
                 >
                   <div className={cn(
                     "absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all",
                     vitrineConfig[`showService${idx}`] !== false ? "left-4" : "left-0.5"
                   )} />
                 </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-olive/30 ml-2">Intitulé du service</label>
                <input 
                  value={vitrineConfig[`service${idx}Title`] || ''}
                  onChange={(e) => setVitrineConfig({...vitrineConfig, [`service${idx}Title`]: e.target.value})}
                  className="w-full bg-sand/10 rounded-2xl border-transparent py-3 px-5 text-olive text-sm font-bold focus:bg-white focus:border-gold/30 transition-all outline-none" 
                  placeholder="Ex: Écurie de Propriétaires"
                />
              </div>
              
              <AssetUpload 
                label="Média (Photo ou Vidéo)"
                type="any"
                value={vitrineConfig[`service${idx}Image`]}
                onUpload={(url) => setVitrineConfig({...vitrineConfig, [`service${idx}Image`]: url})}
                aspectRatio="aspect-video"
              />

              <div className="space-y-1">
                <label className="text-[9px] uppercase font-bold text-olive/30 ml-2">Description</label>
                <textarea 
                  value={vitrineConfig[`service${idx}Desc`] || ''}
                  onChange={(e) => setVitrineConfig({...vitrineConfig, [`service${idx}Desc`]: e.target.value})}
                  className="w-full bg-sand/10 rounded-2xl border-transparent py-3 px-5 text-olive text-xs min-h-[80px] outline-none" 
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
