import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../../../../lib/utils';
import { useTranslation } from 'react-i18next';
import { ShowcaseSection } from '../../../../types/showcase';
import { MediaUploader } from '../../MediaUploader';

interface ContentTabProps {
  editedSection: Partial<ShowcaseSection>;
  setEditedSection: React.Dispatch<React.SetStateAction<Partial<ShowcaseSection>>>;
  activeLang: string;
  handleContentChange: (field: string, value: string) => void;
  handleNestedContentChange: (field: string, subField: string, value: any) => void;
  showLivePreview?: boolean;
}

export const ContentTab: React.FC<ContentTabProps> = ({ 
  editedSection, 
  setEditedSection,
  activeLang,
  handleContentChange,
  handleNestedContentChange,
  showLivePreview 
}) => {
  const { t } = useTranslation('showcase');

  return (
    <motion.div
      key="content"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('admin:vitrine.fieldBadge')}</label>
            <input
              value={(editedSection.content?.badge as any)?.[activeLang] || ''}
              onChange={(e) => handleContentChange('badge', e.target.value)}
              className="w-full bg-stone-50 rounded-2xl border border-stone-100 py-3 px-5 text-olive font-bold text-xs"
              placeholder={t('admin:vitrine.placeholderBadge') || "Ex : NOUVEAUTÉ"}
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('admin:vitrine.fieldAnchorId')}</label>
            <input
              value={editedSection.anchorId || ''}
              onChange={(e) => setEditedSection(p => ({ ...p, anchorId: e.target.value }))}
              className="w-full bg-stone-50 rounded-2xl border border-stone-100 py-3 px-5 text-olive font-mono text-xs"
              placeholder={t('admin:vitrine.placeholderAnchorId') || "ex: club, contact"}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('admin:vitrine.fieldTitle')} ({activeLang})</label>
          <input
            value={(editedSection.content?.title as any)?.[activeLang] || ''}
            onChange={(e) => handleContentChange('title', e.target.value)}
            className="w-full bg-stone-50 rounded-3xl border border-stone-100 py-6 px-8 text-olive text-2xl font-serif italic focus:ring-4 focus:ring-gold/5 outline-none transition-all"
            placeholder={t('admin:vitrine.placeholderTitle') || "Titre principal de la section..."}
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('admin:vitrine.fieldSubtitle')} ({activeLang})</label>
          <textarea
            value={(editedSection.content?.subtitle as any)?.[activeLang] || ''}
            onChange={(e) => handleContentChange('subtitle', e.target.value)}
            className="w-full bg-stone-50 rounded-3xl border border-stone-100 py-4 px-6 text-olive text-sm min-h-[80px]"
            placeholder={t('admin:vitrine.placeholderSubtitle') || "Sous-titre ou phrase d'accroche..."}
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('admin:vitrine.fieldBody')} ({activeLang})</label>
          <textarea
            value={(editedSection.content?.body as any)?.[activeLang] || ''}
            onChange={(e) => handleContentChange('body', e.target.value)}
            className="w-full bg-stone-50 rounded-3xl border border-stone-100 py-6 px-8 text-olive text-sm min-h-[200px] leading-relaxed"
            placeholder={t('admin:vitrine.placeholderBody') || "Texte de présentation détaillé..."}
          />
        </div>

        <div className={cn(
          "grid gap-6 p-8 bg-stone-50 rounded-[40px] border border-stone-100",
          showLivePreview ? "grid-cols-1" : "grid-cols-2"
        )}>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('admin:vitrine.fieldPrimaryCta')} ({activeLang})</label>
              <input
                value={(editedSection.content?.ctaLabel as any)?.[activeLang] || ''}
                onChange={(e) => handleContentChange('ctaLabel', e.target.value)}
                className="w-full bg-white rounded-2xl border border-stone-200 py-3 px-5 text-olive font-bold text-xs shadow-sm"
                placeholder={t('admin:vitrine.placeholderPrimaryCta') || "En savoir plus"}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('admin:vitrine.fieldPrimaryLink')}</label>
              <input
                value={(editedSection.content?.ctaLink as any)?.[activeLang] || ''}
                onChange={(e) => handleContentChange('ctaLink', e.target.value)}
                className="w-full bg-white rounded-2xl border border-stone-200 py-3 px-5 text-olive font-mono text-xs shadow-sm"
                placeholder={t('admin:vitrine.linkUrlPlaceholder') || 'https://... ou #contact'}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('admin:vitrine.fieldSecondaryCta')} ({activeLang})</label>
              <input
                value={(editedSection.content?.cta2Label as any)?.[activeLang] || ''}
                onChange={(e) => handleContentChange('cta2Label', e.target.value)}
                className="w-full bg-white rounded-2xl border border-stone-200 py-3 px-5 text-olive font-bold text-xs shadow-sm"
                placeholder={t('admin:vitrine.placeholderSecondaryCta') || "Nous contacter"}
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('admin:vitrine.fieldSecondaryLink')}</label>
              <input
                value={(editedSection.content?.cta2Link as any)?.[activeLang] || ''}
                onChange={(e) => handleContentChange('cta2Link', e.target.value)}
                className="w-full bg-white rounded-2xl border border-stone-200 py-3 px-5 text-olive font-mono text-xs shadow-sm"
                placeholder={t('admin:vitrine.linkUrlPlaceholder') || 'https://... ou #tarifs'}
              />
            </div>
          </div>
        </div>

        {editedSection.type === 'footer_modular' && (
          <div className="pt-12 border-t border-stone-200 mt-12 space-y-12">
            <div className="space-y-6">
              <h4 className="text-sm font-serif italic text-gold">{t('admin:vitrine.footerIdentity')}</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('admin:vitrine.fieldLogo')}</label>
                   <MediaUploader
                     accept="image"
                     initialMedia={{ type: 'image', url: (editedSection.media?.url as any) || '' }}
                     onMediaChange={(media) => setEditedSection(prev => ({
                       ...prev,
                       media: { ...prev.media, url: media.url || '', type: 'image' } as any
                     }))}
                   />
                </div>
                <div className="space-y-4">
                  <div className="space-y-2">
                     <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('admin:vitrine.fieldCenterName')} ({activeLang})</label>
                     <input
                      value={(editedSection.content?.title as any)?.[activeLang] || ''}
                      onChange={(e) => handleContentChange('title', e.target.value)}
                      className="w-full bg-stone-50 rounded-2xl border border-stone-100 py-3 px-5 text-olive text-xs font-serif italic"
                      placeholder={t('admin:vitrine.placeholderCenterName') || "Ex : Centre Équestre de Safi"}
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('admin:vitrine.fieldBrandSlogan')} ({activeLang})</label>
                     <input
                      value={(editedSection.content?.brandSlogan as any)?.[activeLang] || ''}
                      onChange={(e) => handleContentChange('brandSlogan', e.target.value)}
                      className="w-full bg-stone-50 rounded-2xl border border-stone-100 py-3 px-5 text-olive text-xs"
                     />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="text-sm font-serif italic text-gold">{t('admin:vitrine.footerBrandNewsletter')}</h4>  
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('admin:vitrine.fieldCopyright')} ({activeLang})</label>
                   <input
                    value={(editedSection.content?.copyright as any)?.[activeLang] || ''}
                    onChange={(e) => handleContentChange('copyright', e.target.value)}
                    className="w-full bg-stone-50 rounded-2xl border border-stone-100 py-3 px-5 text-olive text-xs"
                   />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('admin:vitrine.fieldNewsletterPlaceholder')} ({activeLang})</label>
                   <input
                    value={(editedSection.content?.newsletter?.placeholder as any)?.[activeLang] || ''}
                    onChange={(e) => {
                      setEditedSection(prev => ({
                        ...prev,
                        content: {
                          ...prev.content,
                          newsletter: {
                            ...prev.content?.newsletter,
                            placeholder: {
                              ...(prev.content?.newsletter?.placeholder as any),
                              [activeLang]: e.target.value
                            }
                          }
                        } as any
                      }));
                    }}
                    className="w-full bg-stone-50 rounded-2xl border border-stone-100 py-3 px-5 text-olive text-xs"
                   />
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="text-sm font-serif italic text-gold">{t('admin:vitrine.footerContactInfo')}</h4>      
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                   <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('admin:vitrine.fieldAddress')}</label>
                   <input
                    value={editedSection.content?.contact?.address || ''}
                    onChange={(e) => handleNestedContentChange('contact', 'address', e.target.value)}
                    className="w-full bg-stone-50 rounded-2xl border border-stone-100 py-3 px-5 text-olive text-xs"
                   />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('admin:vitrine.fieldPhone')}</label>
                   <input
                    value={editedSection.content?.contact?.phone || ''}
                    onChange={(e) => handleNestedContentChange('contact', 'phone', e.target.value)}
                    className="w-full bg-stone-50 rounded-2xl border border-stone-100 py-3 px-5 text-olive text-xs"
                   />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('admin:vitrine.fieldEmail')}</label>
                   <input
                    value={editedSection.content?.contact?.email || ''}
                    onChange={(e) => handleNestedContentChange('contact', 'email', e.target.value)}
                    className="w-full bg-stone-50 rounded-2xl border border-stone-100 py-3 px-5 text-olive text-xs"
                   />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('admin:vitrine.fieldWhatsApp')}</label>
                   <input
                    value={(editedSection.content?.contact as any)?.whatsapp || ''}
                    onChange={(e) => handleNestedContentChange('contact', 'whatsapp', e.target.value)}
                    className="w-full bg-stone-50 rounded-2xl border border-stone-100 py-3 px-5 text-olive text-xs"
                    placeholder="+212 6XX..."
                   />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('admin:vitrine.fieldHours')}</label>
                   <input
                    value={editedSection.content?.contact?.hours || ''}
                    onChange={(e) => handleNestedContentChange('contact', 'hours', e.target.value)}
                    className="w-full bg-stone-50 rounded-2xl border border-stone-100 py-3 px-5 text-olive text-xs"
                   />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">{t('admin:vitrine.fieldWebsite')}</label>
                   <input
                    value={(editedSection.content?.contact as any)?.website || ''}
                    onChange={(e) => handleNestedContentChange('contact', 'website', e.target.value)}
                    className="w-full bg-stone-50 rounded-2xl border border-stone-100 py-3 px-5 text-olive text-xs"
                    placeholder="https://..."
                   />
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <h4 className="text-sm font-serif italic text-gold">{t('admin:vitrine.footerSocials')}</h4>
              <div className="grid grid-cols-2 gap-6">
                {['instagram', 'facebook', 'youtube', 'linkedin'].map(social => (
                  <div key={social} className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-olive/40">
                      {social.charAt(0).toUpperCase() + social.slice(1)}
                    </label>
                    <input
                      value={(editedSection.content?.socials as any)?.[social] || ''}
                      onChange={(e) => handleNestedContentChange('socials', social, e.target.value)}
                      className="w-full bg-stone-50 rounded-2xl border border-stone-100 py-3 px-5 text-olive text-xs"
                      placeholder="https://..."
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
};
