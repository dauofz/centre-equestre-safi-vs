import React from 'react';
import { motion } from 'motion/react';
import { Gauge, Clock } from 'lucide-react';
import { cn } from '../../../../lib/utils';
import { useTranslation } from 'react-i18next';
import { ShowcaseSection } from '../../../../types/showcase';

interface EffectsTabProps {
  editedSection: Partial<ShowcaseSection>;
  handleEffectChange: (field: string, value: any) => void;
  showLivePreview?: boolean;
}

export const EffectsTab: React.FC<EffectsTabProps> = ({ 
  editedSection, 
  handleEffectChange, 
  showLivePreview 
}) => {
  const { t } = useTranslation('showcase');

  return (
    <motion.div
      key="effects"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-12"
    >
      <div className={cn(
        "grid gap-12",
        showLivePreview ? "grid-cols-1" : "grid-cols-2"
      )}>
         <div className="space-y-6">
            <h5 className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-olive">   
              <Gauge className="w-4 h-4 text-gold" /> {t('admin:vitrine.animationEngine')}
            </h5>
            <div className="space-y-4">
              <div className="space-y-2">
                 <label className="text-[8px] font-black uppercase tracking-widest text-olive/40 px-2">{t('admin:vitrine.animationEntry')}</label>
                 <select
                   value={editedSection.effects?.scrollAnimation}
                   onChange={(e) => handleEffectChange('scrollAnimation', e.target.value)}
                   className="w-full bg-stone-50 rounded-xl border-stone-100 py-3 px-4 text-xs font-bold"
                 >
                   <option value="fade">{t('admin:vitrine.animFade')}</option>
                   <option value="slide">{t('admin:vitrine.animSlide')}</option>
                   <option value="zoom">{t('admin:vitrine.animZoom')}</option>
                   <option value="parallax">{t('admin:vitrine.animParallax')}</option>
                   <option value="none">{t('admin:vitrine.spacingNone')}</option>
                 </select>
              </div>
              <div className="space-y-2">
                 <label className="text-[8px] font-black uppercase tracking-widest text-olive/40 px-2">{t('admin:vitrine.animationDuration')}</label>
                 <input
                     type="number" step="100" min="0" max="5000"
                     value={editedSection.effects?.duration || 800}
                     onChange={(e) => handleEffectChange('duration', parseInt(e.target.value))}
                     className="w-full bg-stone-50 rounded-xl border-stone-100 py-2 px-4 text-xs font-mono font-bold"
                 />
              </div>
              <div className="space-y-2">
                 <label className="text-[8px] font-black uppercase tracking-widest text-olive/40 px-2">{t('admin:vitrine.animationEasing')}</label>
                 <select
                   value={editedSection.effects?.easing || 'easeOut'}
                   onChange={(e) => handleEffectChange('easing', e.target.value)}
                   className="w-full bg-stone-50 rounded-xl border-stone-100 py-3 px-4 text-xs font-bold"
                 >
                   <option value="easeOut">{t('admin:vitrine.easingSmooth')}</option>
                   <option value="easeInOut">{t('admin:vitrine.easingSmooth')} (In/Out)</option>
                   <option value="circOut">{t('admin:vitrine.easingSnap')} (Circular)</option>
                   <option value="backOut">{t('admin:vitrine.easingSnap')} (Elastic)</option>
                   <option value="linear">{t('admin:vitrine.easingLinear')}</option>
                 </select>
              </div>
              <div className="flex items-center justify-between p-4 bg-gold/5 rounded-2xl border border-gold/10">  
                  <div>
                     <p className="text-[10px] font-black uppercase tracking-widest text-gold italic">{t('admin:vitrine.animationPulse')}</p>
                     <p className="text-[8px] font-bold text-gold/60 leading-tight">{t('admin:vitrine.animationPulseDesc')}</p>
                  </div>
                  <button
                     onClick={() => handleEffectChange('pulse', !editedSection.effects?.pulse)}
                     className={cn(
                       "w-10 h-6 rounded-full relative transition-colors",
                       editedSection.effects?.pulse ? "bg-gold" : "bg-stone-300"
                     )}
                  >
                     <div className={cn("absolute top-1 w-4 h-4 bg-white rounded-full transition-all", editedSection.effects?.pulse ? "left-5" : "left-1")} />
                  </button>
               </div>
            </div>
         </div>

         <div className="space-y-6">
            <h5 className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-olive">   
              <Clock className="w-4 h-4 text-gold" /> {t('admin:vitrine.animationSync')}
            </h5>
            <div className="space-y-4">
               <div className="p-6 bg-stone-50 rounded-[32px] border border-stone-100 space-y-4">
                  <div className="space-y-2">
                     <div className="flex justify-between text-[8px] font-black uppercase tracking-widest text-olive/40">
                        <span>{t('admin:vitrine.animationDelay', 'Délai d\'apparition')}: {editedSection.effects?.staggerDelay || 0}ms</span>
                     </div>
                     <input
                        type="range" min="0" max="2000" step="100"
                        value={editedSection.effects?.staggerDelay || 0}
                        onChange={(e) => handleEffectChange('staggerDelay', parseInt(e.target.value))}
                        className="w-full h-1.5 bg-stone-200 rounded-full appearance-none cursor-pointer accent-gold"
                     />
                  </div>
                  <div className="space-y-2">
                     <div className="flex justify-between text-[8px] font-black uppercase tracking-widest text-olive/40">
                        <span>{t('admin:vitrine.animationParallax', 'Vitesse Parallax')}: {editedSection.effects?.parallaxSpeed || 0.5}</span>
                     </div>
                     <input
                        type="range" min="0" max="1" step="0.1"
                        value={editedSection.effects?.parallaxSpeed || 0.5}
                        onChange={(e) => handleEffectChange('parallaxSpeed', parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-stone-200 rounded-full appearance-none cursor-pointer accent-gold"
                     />
                  </div>
               </div>
               <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                  <div>
                     <p className="text-[10px] font-black uppercase tracking-widest text-emerald-700 italic">{t('admin:vitrine.animationMobileOptim', 'Optimisation Mobile')}</p>
                     <p className="text-[8px] font-bold text-emerald-600/60 leading-tight">{t('admin:vitrine.animationReducedMotion', 'Réduire les mouvements')}</p>
                  </div>
                  <button
                     onClick={() => handleEffectChange('fallbackReducedMotion', !editedSection.effects?.fallbackReducedMotion)}
                     className={cn(
                       "w-10 h-6 rounded-full relative transition-colors",
                       editedSection.effects?.fallbackReducedMotion ? "bg-emerald-500" : "bg-stone-300"
                     )}
                  >
                     <div className={cn("absolute top-1 w-4 h-4 bg-white rounded-full transition-all", editedSection.effects?.fallbackReducedMotion ? "left-5" : "left-1")} />
                  </button>
               </div>
            </div>
         </div>
      </div>
    </motion.div>
  );
};
