import React from 'react';
import { MotionLazy } from '../../../ui/MotionLazy';
import { Icon } from '../../../ui/Icon';
import { cn } from '../../../../lib/utils';
import { useTranslation } from 'react-i18next';
import { ShowcaseSection } from '../../../../types/showcase';

interface LayoutTabProps {
  editedSection: Partial<ShowcaseSection>;
  handleLayoutChange: (field: string, value: any) => void;
  showLivePreview?: boolean;
}

export const LayoutTab: React.FC<LayoutTabProps> = ({ 
  editedSection, 
  handleLayoutChange, 
  showLivePreview 
}) => {
  const { t } = useTranslation('showcase');

  return (
    <MotionLazy component="motion.div"
      key="layout"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-12"
    >
      <div className={cn(
        "grid gap-8",
        showLivePreview ? "grid-cols-1" : "grid-cols-2"
      )}>
        <div className="space-y-6">
          <h5 className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-olive">     
             <Icon name="palette" className="w-4 h-4 text-gold" /> {t('admin:vitrine.layoutBackground') || "Arrière-plan"}
          </h5>
          <div className="grid grid-cols-2 gap-4">
            {['light', 'dark', 'gradient', 'transparent'].map(type => (
              <button
                key={type}
                onClick={() => handleLayoutChange('bgType', type)}
                className={cn(
                  "py-4 rounded-2xl border-2 transition-all p-4 text-[10px] font-black uppercase tracking-widest flex flex-col items-center gap-2",
                  editedSection.layout?.bgType === type
                    ? "bg-stone-900 border-stone-900 text-white shadow-xl scale-105"
                    : "bg-white border-stone-100 text-olive/40 hover:border-gold/20"
                )}
              >
                 <div className={cn(
                   "w-8 h-8 rounded-lg",
                   type === 'light' ? "bg-stone-50 border border-stone-100" :
                   type === 'dark' ? "bg-olive font-black" :
                   type === 'gradient' ? "bg-gradient-to-br from-gold/40 to-olive/40" : "bg-transparent border-2 border-dashed border-stone-200"
                 )} />
                 {type === 'light' ? (t('admin:vitrine.bgWhite') || "Blanc Pur") : type === 'dark' ? (t('admin:vitrine.bgBlack') || "Noir Profond") : type === 'gradient' ? (t('admin:vitrine.themeInherit') || "Dégradé Thème") : (t('admin:vitrine.bgTransparent') || "Transparent")}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <h5 className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-olive">     
             <Icon name="move" className="w-4 h-4 text-gold" /> {t('admin:vitrine.layoutAlignmentSize') || "Alignement & Dimensions"}
          </h5>
          <div className="space-y-4">
             <div className="flex p-2 bg-stone-100 rounded-2xl gap-2">
               {(['left', 'center', 'right'] as const).map(align => (
                 <button
                   key={align}
                   onClick={() => handleLayoutChange('alignment', align)}
                   className={cn(
                     "flex-1 py-2 rounded-xl flex items-center justify-center transition-all",
                     editedSection.layout?.alignment === align ? "bg-white text-stone-900 shadow-sm" : "text-olive/40 hover:text-olive"
                   )}
                 >
                   {align === 'left' ? <Icon name="align-left" className="w-4 h-4" /> : align === 'center' ? <Icon name="align-center" className="w-4 h-4" /> : <Icon name="align-right" className="w-4 h-4" />}
                 </button>
               ))}
             </div>
             <div className="space-y-2">
               <label className="text-[8px] uppercase font-bold tracking-widest text-olive/40 px-2">{t('admin:vitrine.fieldContainerWidth') || "Largeur du conteneur"}</label>
               <select
                 value={editedSection.layout?.containerWidth}
                 onChange={(e) => handleLayoutChange('containerWidth', e.target.value)}
                 className="w-full bg-stone-50 rounded-xl border-stone-100 py-3 px-4 text-xs font-bold"
               >
                 <option value="narrow">{t('admin:vitrine.widthNarrow') || "Étroit (Centré)"}</option>
                 <option value="standard">{t('admin:vitrine.widthStandard') || "Standard (Équilibré)"}</option>
                 <option value="wide">{t('admin:vitrine.widthWide') || "Large (Panoramique)"}</option>
                 <option value="full">{t('admin:vitrine.widthFull') || "Plein écran (Bord à bord)"}</option>
               </select>
             </div>
             <div className="space-y-2">
               <label className="text-[8px] uppercase font-bold tracking-widest text-olive/40 px-2">{t('admin:vitrine.layoutSpacing') || "Espacement vertical"}</label>
               <select
                 value={editedSection.layout?.spacing}
                 onChange={(e) => handleLayoutChange('spacing', e.target.value)}
                 className="w-full bg-stone-50 rounded-xl border-stone-100 py-3 px-4 text-xs font-bold"
               >
                 <option value="none">{t('admin:vitrine.spacingNone') || "Aucun espacement"}</option>
                 <option value="small">{t('admin:vitrine.spacingCompact') || "Compact"}</option>
                 <option value="standard">{t('admin:vitrine.spacingNormal') || "Normal (Recommandé)"}</option>
                 <option value="large">{t('admin:vitrine.spacingComfort') || "Confort (Aéré)"}</option>
               </select>
             </div>
          </div>
        </div>
      </div>
    </MotionLazy>
  );
};
