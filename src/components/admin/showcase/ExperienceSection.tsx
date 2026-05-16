import React from 'react';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, Video } from 'lucide-react';
import { AssetUpload } from '../../ui/AssetUpload';
import { cn } from '../../../lib/utils';

interface ExperienceSectionProps {
  vitrineConfig: any;
  setVitrineConfig: (v: any) => void;
}

export const ExperienceSection: React.FC<ExperienceSectionProps> = ({ vitrineConfig, setVitrineConfig }) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between bg-stone-100 p-6 rounded-[32px] border border-stone-200">
        <div className="flex items-center gap-4">
          <div className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors",
            vitrineConfig.showExperience !== false ? "bg-emerald-500 text-white" : "bg-stone-300 text-stone-500"
          )}>
            {vitrineConfig.showExperience !== false ? <Eye className="w-6 h-6" /> : <EyeOff className="w-6 h-6" />}
          </div>
          <div>
            <h4 className="text-sm font-black uppercase tracking-widest text-olive">L'Équipe & Expérience</h4>
            <p className="text-[10px] font-bold text-olive/40 italic">Activer ou masquer la présentation de l'équipe et des valeurs</p>
          </div>
        </div>
        <button 
          onClick={() => setVitrineConfig({...vitrineConfig, showExperience: vitrineConfig.showExperience === false})}
          className={cn(
            "px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
            vitrineConfig.showExperience !== false ? "bg-white text-emerald-600 shadow-sm" : "bg-stone-200 text-stone-500"
          )}
        >
          {vitrineConfig.showExperience !== false ? 'Activée' : 'Désactivée'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-12">
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">Présentation de l'équipe</label>
              <textarea 
                value={vitrineConfig.teamDesc || ''}
                onChange={(e) => setVitrineConfig({...vitrineConfig, teamDesc: e.target.value})}
                className="w-full bg-white rounded-3xl border border-olive/10 py-4 px-6 text-olive text-sm min-h-[100px] outline-none transition-all" 
              />
            </div>
            
            <div className="space-y-4">
              <AssetUpload 
                label="Photo ou Vidéo de l'équipe"
                type="any"
                value={vitrineConfig.teamImage}
                onUpload={(url) => setVitrineConfig({...vitrineConfig, teamImage: url})}
                aspectRatio="aspect-video"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8">
             <div className="p-8 bg-sand/10 rounded-[40px] space-y-6">
                <div className="flex items-center justify-between">
                  <h5 className="text-[10px] uppercase font-black tracking-widest text-gold">{t('cavalerie')}</h5>
                   <button 
                    onClick={() => setVitrineConfig({...vitrineConfig, showCavalerie: vitrineConfig.showCavalerie === false})}
                    className={cn(
                      "w-8 h-4 rounded-full relative transition-colors",
                      vitrineConfig.showCavalerie !== false ? "bg-emerald-500" : "bg-stone-300"
                    )}
                   >
                     <div className={cn(
                       "absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all",
                       vitrineConfig.showCavalerie !== false ? "left-4" : "left-0.5"
                     )} />
                   </button>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">Titre</label>
                  <input 
                    value={vitrineConfig.cavalerieTitle || ''}
                    onChange={(e) => setVitrineConfig({...vitrineConfig, cavalerieTitle: e.target.value})}
                    className="w-full bg-white rounded-2xl border border-olive/10 py-3 px-5 text-olive text-sm font-bold" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">Description</label>
                  <textarea 
                    value={vitrineConfig.cavalerieDesc || ''}
                    onChange={(e) => setVitrineConfig({...vitrineConfig, cavalerieDesc: e.target.value})}
                    className="w-full bg-white rounded-2xl border border-olive/10 py-3 px-5 text-olive text-xs min-h-[80px]" 
                  />
                </div>
             </div>

             <div className="p-8 bg-gold/5 rounded-[40px] space-y-6">
                <div className="flex items-center justify-between">
                  <h5 className="text-[10px] uppercase font-black tracking-widest text-gold">{t('callToAction')}</h5>
                   <button 
                    onClick={() => setVitrineConfig({...vitrineConfig, showCTA: vitrineConfig.showCTA === false})}
                    className={cn(
                      "w-8 h-4 rounded-full relative transition-colors",
                      vitrineConfig.showCTA !== false ? "bg-emerald-500" : "bg-stone-300"
                    )}
                   >
                     <div className={cn(
                       "absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all",
                       vitrineConfig.showCTA !== false ? "left-4" : "left-0.5"
                     )} />
                   </button>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">Titre d'engagement</label>
                  <input 
                    value={vitrineConfig.ctaTitle || ''}
                    onChange={(e) => setVitrineConfig({...vitrineConfig, ctaTitle: e.target.value})}
                    className="w-full bg-white rounded-2xl border border-olive/10 py-3 px-5 text-olive text-sm font-bold" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">Texte incitatif</label>
                  <textarea 
                    value={vitrineConfig.ctaDesc || ''}
                    onChange={(e) => setVitrineConfig({...vitrineConfig, ctaDesc: e.target.value})}
                    className="w-full bg-white rounded-2xl border border-olive/10 py-3 px-5 text-olive text-xs min-h-[80px]" 
                  />
                </div>
             </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">Citation finale de bas de page</label>
            <textarea 
              value={vitrineConfig.finalQuote || ''}
              onChange={(e) => setVitrineConfig({...vitrineConfig, finalQuote: e.target.value})}
              className="w-full bg-white rounded-3xl border border-olive/10 py-4 px-6 text-olive text-sm min-h-[120px] font-serif italic" 
            />
          </div>

          <div className="p-8 bg-white border border-olive/10 rounded-[48px] shadow-sm space-y-6">
             <div className="flex items-center justify-between">
                <h5 className="text-[10px] uppercase font-black tracking-widest text-olive/30">{t('valuesLabel')}</h5>
                <button 
                  onClick={() => setVitrineConfig({...vitrineConfig, showValues: vitrineConfig.showValues === false})}
                  className={cn(
                    "w-8 h-4 rounded-full relative transition-colors",
                    vitrineConfig.showValues !== false ? "bg-emerald-500" : "bg-stone-300"
                  )}
                 >
                   <div className={cn(
                     "absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all",
                     vitrineConfig.showValues !== false ? "left-4" : "left-0.5"
                   )} />
                 </button>
             </div>
             <div className="grid grid-cols-1 gap-4">
               {[1, 2, 3, 4].map(idx => (
                  <div key={idx} className="flex gap-4 items-start pb-6 border-b border-olive/5 last:border-0 last:pb-0">
                    <div className="flex flex-col gap-2 shrink-0">
                      <div className="w-8 h-8 rounded-full bg-gold/10 flex items-center justify-center">
                         <span className="text-[10px] font-black text-gold">{idx}</span>
                      </div>
                      <div className="w-16">
                        <AssetUpload 
                          type="image"
                          value={vitrineConfig[`value${idx}Image`]}
                          onUpload={(url) => setVitrineConfig({...vitrineConfig, [`value${idx}Image`]: url})}
                          aspectRatio="aspect-[4/5]"
                        />
                      </div>
                    </div>
                    <div className="space-y-1 w-full pt-1">
                      <input 
                        value={vitrineConfig[`value${idx}Title`] || ''}
                        onChange={(e) => setVitrineConfig({...vitrineConfig, [`value${idx}Title`]: e.target.value})}
                        className="bg-transparent border-0 p-0 text-sm font-bold text-olive focus:ring-0 w-full"
                        placeholder="Titre de la valeur"
                      />
                      <textarea 
                        value={vitrineConfig[`value${idx}Desc`] || ''}
                        onChange={(e) => setVitrineConfig({...vitrineConfig, [`value${idx}Desc`]: e.target.value})}
                        className="bg-transparent border-0 p-0 text-[10px] text-olive/60 font-serif italic focus:ring-0 w-full min-h-[40px] resize-none"
                        placeholder="Explication courte..."
                      />
                    </div>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
