import React, { useState, useEffect } from 'react';
import { ShowcaseSection, MultilingualContent } from '../../../types/showcase';
import { Button } from '../../ui/Button';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Save, Globe, Layout as LayoutIcon, 
  Settings2, Eye, EyeOff, 
  Type, Image as ImageIcon, Video, Layers, 
  MousePointer2, AlertCircle
} from 'lucide-react';
import { cn } from '../../../lib/utils';
import { useTranslation } from 'react-i18next';
import { LivePreview } from './LivePreview';
import { useAvailableLanguages } from '../../../hooks/useAvailableLanguages';

import { ContentTab } from './tabs/ContentTab';
import { LayoutTab } from './tabs/LayoutTab';
import { EffectsTab } from './tabs/EffectsTab';
import { MediaTab } from './tabs/MediaTab';
import { ItemsTab } from './tabs/ItemsTab';

interface SectionEditorProps {
  section: Partial<ShowcaseSection>;
  onSave: (section: ShowcaseSection) => void;
  onCancel: () => void;
  isAdmin?: boolean;
}

export const SectionEditor: React.FC<SectionEditorProps> = ({ section, onSave, onCancel }) => {
  const { t } = useTranslation('showcase');
  const { t: tc } = useTranslation('common');
  const { vitrineLangs } = useAvailableLanguages();
  
  const [activeLang, setActiveLang] = useState<string>('fr');
  const [activeTab, setActiveTab] = useState<'content' | 'layout' | 'effects' | 'media' | 'items'>('content');
  const [showPreview, setShowPreview] = useState(false);
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Initialize only with active vitrine languages, strip deactivated ones from existing data
  const activeLangCodes = vitrineLangs.map(l => l.code);
  const initMultilingual = (data: any) => {
    if (!data || typeof data !== 'object') {
      const base: Record<string, string> = {};
      activeLangCodes.forEach(code => { base[code] = ''; });
      return base;
    }
    // Only keep active language keys from existing data
    const filtered: Record<string, string> = {};
    activeLangCodes.forEach(code => {
      filtered[code] = data[code] || '';
    });
    return filtered;
  };

  const [editedSection, setEditedSection] = useState<Partial<ShowcaseSection>>({
    ...section,
    content: {
      title: initMultilingual(section.content?.title),
      subtitle: initMultilingual(section.content?.subtitle),
      body: initMultilingual(section.content?.body),
      badge: initMultilingual(section.content?.badge),
      ctaLabel: initMultilingual(section.content?.ctaLabel),
      ctaLink: initMultilingual(section.content?.ctaLink),
      cta2Label: initMultilingual(section.content?.cta2Label),
      cta2Link: initMultilingual(section.content?.cta2Link),
      brandSlogan: initMultilingual(section.content?.brandSlogan),
      copyright: initMultilingual(section.content?.copyright),
      contact: { 
        address: section.content?.contact?.address || '', 
        phone: section.content?.contact?.phone || '', 
        email: section.content?.contact?.email || '', 
        hours: section.content?.contact?.hours || '' 
      },
      socials: { 
        instagram: section.content?.socials?.instagram || '', 
        facebook: section.content?.socials?.facebook || '', 
        youtube: section.content?.socials?.youtube || '', 
        linkedin: section.content?.socials?.linkedin || '' 
      },
      newsletter: { 
        enabled: section.content?.newsletter?.enabled || false, 
        placeholder: initMultilingual(section.content?.newsletter?.placeholder)
      },
      items: (section.content?.items || []).map(item => {
        const cleanedItem = { ...item };
        for (const key of ['title', 'description', 'quote', 'currency', 'period', 'caption'] as const) {
          if (cleanedItem[key] && typeof cleanedItem[key] === 'object') {
            const filtered: Record<string, string> = {};
            activeLangCodes.forEach(code => {
              filtered[code] = (cleanedItem[key] as any)?.[code] || '';
            });
            (cleanedItem as any)[key] = filtered;
          }
        }
        if (Array.isArray(cleanedItem.features)) {
          cleanedItem.features = cleanedItem.features.map(f => {
            if (typeof f === 'object' && f !== null) {
              const filtered: Record<string, string> = {};
              activeLangCodes.forEach(code => {
                filtered[code] = (f as any)?.[code] || '';
              });
              return filtered;
            }
            return f;
          });
        }
        return cleanedItem;
      })
    },
    layout: { 
      bgType: 'light',
      containerWidth: 'standard',
      spacing: 'standard',
      alignment: 'center',
      ...section.layout 
    },
    effects: { 
      scrollAnimation: 'fade', 
      hoverEffect: 'none',
      duration: 800,
      staggerDelay: 0,
      parallaxSpeed: 0.5,
      ...section.effects 
    },
    media: {
      type: 'image',
      url: '',
      urls: [],
      overlay: true,
      overlayOpacity: 0.4,
      ...section.media
    }
  });

  // Effect to ensure activeLang is one of the available vitrineLangs
  useEffect(() => {
    if (vitrineLangs.length > 0 && !vitrineLangs.find(l => l.code === activeLang)) {
      setActiveLang(vitrineLangs[0].code);
    }
  }, [vitrineLangs]);

  const handleContentChange = (field: string, value: string) => {
    setEditedSection(prev => ({
      ...prev,
      content: {
        ...prev.content,
        [field]: {
          ...(prev.content as any)[field],
          [activeLang]: value
        }
      } as any
    }));
  };

  const handleNestedContentChange = (field: string, subField: string, value: any) => {
    setEditedSection(prev => ({
      ...prev,
      content: {
        ...prev.content,
        [field]: {
          ...(prev.content as any)[field],
          [subField]: value
        }
      } as any
    }));
  };

  const handleLayoutChange = (field: string, value: any) => {
    setEditedSection(prev => ({
      ...prev,
      layout: { ...prev.layout, [field]: value } as any
    }));
  };

  const handleEffectChange = (field: string, value: any) => {
    setEditedSection(prev => ({
      ...prev,
      effects: { ...prev.effects, [field]: value } as any
    }));
  };

  const handleAddItem = () => {
    const newItem = {
      title: { fr: '', en: '', es: '', ar: '' },
      description: { fr: '', en: '', es: '', ar: '' },
      icon: 'Star',
      order: (editedSection.content?.items?.length || 0) * 10
    };
    setEditedSection(prev => ({
      ...prev,
      content: {
        ...prev.content,
        items: [...(prev.content?.items || []), newItem]
      } as any
    }));
  };

  const handleRemoveItem = (idx: number) => {
    setEditedSection(prev => ({
      ...prev,
      content: {
        ...prev.content,
        items: (prev.content?.items || []).filter((_, i) => i !== idx)
      } as any
    }));
  };

  const handleItemChange = (idx: number, field: string, value: any) => {
    setEditedSection(prev => {
      const newItems = [...(prev.content?.items || [])];
      const updatedItem = { ...newItems[idx] };
      
      if (['title', 'description', 'currency', 'period', 'quote', 'caption'].includes(field)) {
        updatedItem[field] = {
          ...(updatedItem[field] as any),
          [activeLang]: value
        };
      } else {
        updatedItem[field] = value;
      }

      newItems[idx] = updatedItem as any;
      return {
        ...prev,
        content: { ...prev.content, items: newItems } as any
      };
    });
  };

  // Strip deactivated languages from multilingual fields before saving
  const stripInactiveLanguages = (obj: any): any => {
    if (!obj || typeof obj !== 'object') return obj;
    const result: any = {};
    for (const key of Object.keys(obj)) {
      if (activeLangCodes.includes(key) || !obj[key] || obj[key] === '') {
        result[key] = obj[key];
      }
      // Keep non-language keys (like 'fr' if it's always needed)
    }
    // Always keep French
    if (obj.fr !== undefined) result.fr = obj.fr;
    return result;
  };

  const cleanSectionForSave = (section: Partial<ShowcaseSection>): Partial<ShowcaseSection> => {
    const cleaned = { ...section };
    if (cleaned.content) {
      const c = { ...cleaned.content };
      const mlFields = ['title', 'subtitle', 'body', 'badge', 'ctaLabel', 'ctaLink', 'cta2Label', 'cta2Link', 'brandSlogan', 'copyright'] as const;
      for (const field of mlFields) {
        if (c[field] && typeof c[field] === 'object') {
          (c as any)[field] = stripInactiveLanguages(c[field]);
        }
      }
      if (c.newsletter?.placeholder && typeof c.newsletter.placeholder === 'object') {
        c.newsletter = { ...c.newsletter, placeholder: stripInactiveLanguages(c.newsletter.placeholder) };
      }
      if (c.items) {
        c.items = c.items.map(item => {
          const cleanedItem = { ...item };
          for (const key of ['title', 'description', 'quote', 'currency', 'period', 'caption'] as const) {
            if (cleanedItem[key] && typeof cleanedItem[key] === 'object') {
              (cleanedItem as any)[key] = stripInactiveLanguages(cleanedItem[key]);
            }
          }
          if (Array.isArray(cleanedItem.features)) {
            cleanedItem.features = cleanedItem.features.map(f =>
              typeof f === 'object' ? stripInactiveLanguages(f) : f
            );
          }
          return cleanedItem;
        });
      }
      cleaned.content = c;
    }
    return cleaned;
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const cleaned = cleanSectionForSave(editedSection);
      await onSave(cleaned as ShowcaseSection);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-white">
      {/* Header */}
      <div className="h-20 border-b border-stone-100 px-8 flex items-center justify-between bg-white/80 backdrop-blur-xl">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <h3 className="text-xl font-serif italic text-olive">{t('admin:vitrine.editSection')}</h3>
            <p className="text-[10px] font-black uppercase tracking-widest text-gold">
              {t(`admin:vitrine.type${editedSection.type?.split('_').map((word: string) => word.charAt(0).toUpperCase() + word.slice(1)).join('')}`, { defaultValue: t('sectionLabel') })}
            </p>
          </div>
          
          <div className="h-8 w-px bg-stone-100" />
          
          <div className="flex items-center gap-6">
            {/* Language Switcher - Only if more than 1 language active */}
            {vitrineLangs.length > 1 && (
              <div className="flex bg-stone-100 p-1 rounded-2xl">
                {vitrineLangs.map(lang => (
                  <button
                    key={lang.code}
                    onClick={() => setActiveLang(lang.code)}
                    className={cn(
                      "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                      activeLang === lang.code ? "bg-white text-stone-900 shadow-sm" : "text-olive/40 hover:text-olive"
                    )}
                  >
                    {tc(`language_${lang.code}`, { defaultValue: lang.label })}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setShowLivePreview(!showLivePreview)}
            className={cn("rounded-2xl border-stone-100", showLivePreview && "bg-gold/10 text-gold")}
          >
            {showLivePreview ? <EyeOff className="w-4 h-4 mr-2" /> : <Eye className="w-4 h-4 mr-2" />}
            {showLivePreview ? t('admin:vitrine.hidePreview') : t('admin:vitrine.showPreview')}
          </Button>
          <Button variant="ghost" size="sm" onClick={onCancel} className="rounded-2xl">
            <X className="w-4 h-4 mr-2" /> {tc('cancel')}
          </Button>
          <Button size="sm" onClick={handleSave} disabled={isSaving} className="bg-stone-900 text-white border-none rounded-2xl px-8 shadow-xl shadow-stone-900/20">
            {isSaving ? <Globe className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            {tc('save')}
          </Button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Navigation Sidebar */}
        <div className="w-24 border-r border-stone-50 flex flex-col items-center py-12 gap-8 bg-stone-50/30">
          {(['content', 'layout', 'effects', 'media', 'items'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500",
                activeTab === tab 
                  ? "bg-olive text-white shadow-xl shadow-olive/20 scale-110" 
                  : "text-olive/30 hover:bg-white hover:text-olive hover:shadow-sm"
              )}
            >
              {tab === 'content' && <Type className="w-5 h-5" />}
              {tab === 'layout' && <LayoutIcon className="w-5 h-5" />}
              {tab === 'effects' && <MousePointer2 className="w-5 h-5" />}
              {tab === 'media' && <ImageIcon className="w-5 h-5" />}
              {tab === 'items' && <Layers className="w-5 h-5" />}
            </button>
          ))}
        </div>

        {/* Editor Form */}
        <div className={cn(
          "flex-1 overflow-y-auto p-12 bg-white transition-all duration-700 custom-scrollbar",
          showLivePreview && "max-w-2xl"
        )}>
          <AnimatePresence mode="wait">
            {activeTab === 'content' && (
              <ContentTab 
                editedSection={editedSection}
                setEditedSection={setEditedSection}
                activeLang={activeLang}
                handleContentChange={handleContentChange}
                handleNestedContentChange={handleNestedContentChange}
                showLivePreview={showLivePreview}
              />
            )}
            {activeTab === 'layout' && (
              <LayoutTab 
                editedSection={editedSection}
                handleLayoutChange={handleLayoutChange}
                showLivePreview={showLivePreview}
              />
            )}
            {activeTab === 'effects' && (
              <EffectsTab 
                editedSection={editedSection}
                handleEffectChange={handleEffectChange}
                showLivePreview={showLivePreview}
              />
            )}
            {activeTab === 'media' && (
              <MediaTab 
                editedSection={editedSection}
                setEditedSection={setEditedSection}
                activeLang={activeLang}
                showLivePreview={showLivePreview}
              />
            )}
            {activeTab === 'items' && (
              <ItemsTab 
                editedSection={editedSection}
                setEditedSection={setEditedSection}
                activeLang={activeLang}
                handleAddItem={handleAddItem}
                handleRemoveItem={handleRemoveItem}
                handleItemChange={handleItemChange}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Live Preview Pane */}
        <AnimatePresence>
          {showLivePreview && (
            <motion.div 
              initial={{ x: '100%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="flex-1 border-l border-stone-100 bg-stone-50 overflow-hidden relative shadow-2xl"
            >
              <div className="absolute inset-0 flex flex-col">
                <div className="h-12 bg-white/80 backdrop-blur-sm border-b border-stone-100 flex items-center justify-between px-6">
                  <span className="text-[10px] font-black uppercase tracking-widest text-olive/40">{t('admin:vitrine.livePreview')}</span>
                  <div className="flex items-center gap-2">
                     <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                     <span className="text-[8px] font-black text-emerald-600 uppercase tracking-widest">{t('admin:vitrine.realTimeSync')}</span>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar-hide bg-cream p-4">
                   <div className="max-w-4xl mx-auto bg-white rounded-[40px] shadow-2xl shadow-stone-200/50 overflow-hidden min-h-full border border-stone-100 scale-95 origin-top">
                      <LivePreview section={editedSection as ShowcaseSection} activeLang={activeLang as 'fr' | 'en' | 'es' | 'ar'} />
                   </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Unsaved Changes Alert */}
      <AnimatePresence>
        {JSON.stringify(section) !== JSON.stringify(editedSection) && (
          <motion.div 
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-stone-900 text-white px-8 py-4 rounded-[32px] shadow-2xl flex items-center gap-6 z-[110] border border-stone-800"
          >
             <div className="w-10 h-10 rounded-2xl bg-gold/20 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-gold" />
             </div>
             <div>
                <p className="text-xs font-bold leading-none">{t('admin:vitrine.unsavedChanges')}</p>
                <p className="text-[10px] text-stone-400 font-medium">{t('admin:vitrine.unsavedChangesDesc')}</p>
             </div>
             <div className="h-8 w-px bg-stone-800" />
             <button onClick={handleSave} className="text-xs font-black uppercase tracking-widest text-gold hover:text-white transition-colors">
                {t('admin:vitrine.applyNow')}
             </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
