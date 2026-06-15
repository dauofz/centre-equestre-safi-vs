import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../../../../lib/utils';
import { useTranslation } from 'react-i18next';
import { MediaUploader } from '../../MediaUploader';
import { ShowcaseSection } from '../../../../types/showcase';

interface MediaTabProps {
  editedSection: Partial<ShowcaseSection>;
  setEditedSection: React.Dispatch<React.SetStateAction<Partial<ShowcaseSection>>>;
  activeLang: string;
  showLivePreview?: boolean;
}

export const MediaTab: React.FC<MediaTabProps> = ({ 
  editedSection, 
  setEditedSection, 
  activeLang,
  showLivePreview 
}) => {
  const { t } = useTranslation('showcase');

  return (
    <motion.div
      key="media"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-12"
    >
      <div className="space-y-6">
        <MediaUploader
          initialMedia={editedSection.media as { type: 'image' | 'video', url: string }}
          onMediaChange={(media) => {
            setEditedSection(prev => {
              const newType = media.type || 'image';

              if (prev.type === 'masonry_gallery') {
                const newItem: any = {
                  imageUrl: media.url || '',
                  type: newType,
                  title: { fr: '', en: '' },
                  caption: { fr: '', en: '' },
                  order: (prev.content?.items?.length || 0) * 10
                };

                return {
                  ...prev,
                  content: {
                    ...prev.content,
                    items: [...(prev.content?.items || []), newItem]
                  } as any
                };
              }

              return {
                ...prev,
                media: { ...prev.media, url: media.url || '', type: newType } as any
              };
            });
          }}
          accept="both"
        />

        <div className={cn(
          "grid gap-6 p-8 bg-gold/5 rounded-[40px] border border-gold/10",
          showLivePreview ? "grid-cols-1" : "grid-cols-2"
        )}>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-black uppercase tracking-widest text-gold italic">{t('admin:vitrine.fieldOverlay')}</label>
              <button
                onClick={() => setEditedSection(prev => ({ ...prev, media: { ...prev.media, overlay: !prev.media?.overlay } as any }))}
                className={cn(
                  "w-10 h-6 rounded-full relative transition-colors",
                  editedSection.media?.overlay ? "bg-gold" : "bg-stone-200"
                )}
              >
                <div className={cn("absolute top-1 w-4 h-4 bg-white rounded-full transition-all", editedSection.media?.overlay ? "left-5" : "left-1")} />
              </button>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-[8px] font-black uppercase tracking-widest text-gold/60">  
                 <span>{t('admin:vitrine.fieldOpacity')}: {Math.round((editedSection.media?.overlayOpacity || 0.4) * 100)}%</span>
              </div>
              <input
                 type="range" min="0" max="1" step="0.1"
                 value={editedSection.media?.overlayOpacity || 0.4}
                 onChange={(e) => setEditedSection(prev => ({ ...prev, media: { ...prev.media, overlayOpacity: parseFloat(e.target.value) } as any }))}
                 className="w-full h-1.5 bg-stone-200 rounded-full appearance-none cursor-pointer accent-gold"     
              />
            </div>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
               <label className="text-[10px] uppercase font-black tracking-widest text-gold/40 italic">{t('admin:vitrine.fieldPhotoCredit')} ({activeLang})</label>
               <input
                value={(editedSection.media?.credit as any)?.[activeLang] || ''}
                onChange={(e) => setEditedSection(prev => ({
                   ...prev,
                   media: {
                     ...prev.media,
                     credit: { ...(prev.media?.credit as any), [activeLang]: e.target.value }
                   } as any
                }))}
                className="w-full bg-white rounded-2xl border border-gold/10 py-3 px-5 text-olive text-xs"
                placeholder={t('admin:vitrine.placeholderPhotoCredit')}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-gold/40 italic">{t('admin:vitrine.fieldAspectRatio')}</label>
              <select
                value={editedSection.media?.aspectRatio || 'standard'}
                onChange={(e) => setEditedSection(prev => ({ ...prev, media: { ...prev.media, aspectRatio: e.target.value } as any }))}
                className="w-full bg-white rounded-2xl border border-gold/10 py-3 px-5 text-olive text-xs"
              >
                <option value="standard">{t('admin:vitrine.spacingNormal')}</option>
                <option value="square">{t('admin:vitrine.aspectSquare')}</option>
                <option value="4/5">{t('admin:vitrine.aspectPortrait45')}</option>
                <option value="3/4">{t('admin:vitrine.aspectPortrait34')}</option>
                <option value="16/9">{t('admin:vitrine.aspectLandscape169')}</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
