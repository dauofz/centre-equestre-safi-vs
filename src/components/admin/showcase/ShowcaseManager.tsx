import React, { useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { MotionLazy } from '../../ui/MotionLazy';
import {
  Layout, Layers, ImageIcon, Sparkles, MousePointer2,
  List as ListOrdered, Newspaper, Plus, Upload, Loader2, Eye, EyeOff
} from 'lucide-react';
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCenter,
} from '../../ui/DnDKit';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '../../ui/DnDKit';

import { Button } from '../../ui/Button';
import { cn } from '../../../lib/utils';
import { useNotifications } from '../../../context/NotificationContext';
import { useShowcase } from '../../../context/ShowcaseContext';
import { ShowcaseSection, SectionType } from '../../../types/showcase';
import { SectionEditor } from './SectionEditor';
import { useShowcaseActions } from '../../../hooks/useShowcaseActions';

import { SortableSectionItem } from './manager/SortableSectionItem';
import { TemplateModal } from './manager/TemplateModal';
import { SectionMockupItem } from './manager/SectionMockupItem';
import { SectionTypeModal } from './manager/SectionTypeModal';
import { DynamicSectionRenderer } from '../../sections/DynamicSectionRenderer';

export const ShowcaseManager: React.FC = () => {
  const { t } = useTranslation('showcase');
  const { t: tc } = useTranslation('common');
  const { rawSections, setRawSections, loading, error } = useShowcase();
  const { showNotification } = useNotifications();
  const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'mockup' | 'page'>('list');
  const [isPublishing, setIsPublishing] = useState(false);
  // Dirty tracking for the Page (live) view — mirrors the public-page edit mode
  const [pageDirtySections, setPageDirtySections] = useState<Set<string>>(new Set());

  const {
    editingSection,
    setEditingSection,
    handleDragEnd,
    handleSelectType,
    handleSaveSection,
    handleSaveSectionKeepOpen,
    handleDeleteSection,
    handleMoveUp,
    handleMoveDown,
    handleDuplicate,
    handleToggleActive,
    handlePublishAll
  } = useShowcaseActions(rawSections);

  const handleLiveUpdate = useCallback((updated: ShowcaseSection) => {
    setRawSections((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s))
    );
    setPageDirtySections((prev) => new Set(prev).add(updated.id));
  }, [setRawSections]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const SECTION_TYPES: {
    id: SectionType;
    label: string;
    icon: any;
    description: string;
    category: string;
    previewClass?: string
  }[] = [
    {
      id: 'hero_fullscreen',
      label: t('admin:vitrine.typeHeroFullscreen', { defaultValue: "Carte d'en-tête (Hero Plein Écran)" }),
      icon: Layout,
      description: t('admin:vitrine.descHero', { defaultValue: "Bannière d'en-tête immersive avec visuel plein écran, titre et boutons d'action" }),
      category: 'Mise en avant',
      previewClass: 'bg-gradient-to-br from-emerald-50 to-emerald-100'
    },
    {
      id: 'values_marquee',
      label: t('admin:vitrine.typeValuesMarquee'),
      icon: ListOrdered,
      description: t('admin:vitrine.descValues'),
      category: 'Contenu',
      previewClass: 'bg-gradient-to-br from-amber-50 to-amber-100'
    },
    {
      id: 'bento_services',
      label: t('admin:vitrine.typeBentoServices'),
      icon: Layout,
      description: t('admin:vitrine.descBento'),
      category: 'Conversion',
      previewClass: 'bg-gradient-to-br from-rose-50 to-rose-100'
    },
    {
      id: 'heritage_split',
      label: t('admin:vitrine.typeHeritageSplit'),
      icon: Layers,
      description: t('admin:vitrine.descHeritage'),
      category: 'Confiance',
      previewClass: 'bg-gradient-to-br from-violet-50 to-violet-100'
    },
    {
      id: 'masonry_gallery',
      label: t('admin:vitrine.typeMasonryGallery'),
      icon: ImageIcon,
      description: t('admin:vitrine.descGallery'),
      category: 'Contenu',
      previewClass: 'bg-gradient-to-br from-green-50 to-green-100'
    },
    {
      id: 'pricing_tiers',
      label: t('admin:vitrine.typePricingTiers'),
      icon: Sparkles,
      description: t('admin:vitrine.descPricing'),
      category: 'Conversion',
      previewClass: 'bg-gradient-to-br from-blue-50 to-blue-100'
    },
    {
      id: 'testimonial_carousel',
      label: t('admin:vitrine.typeTestimonialCarousel'),
      icon: Sparkles,
      description: t('admin:vitrine.descTestimonials'),
      category: 'Confiance',
      previewClass: 'bg-gradient-to-br from-indigo-50 to-indigo-100'
    },
    {
      id: 'cta_dark',
      label: t('admin:vitrine.typeCtaDark'),
      icon: MousePointer2,
      description: t('admin:vitrine.descCTA'),
      category: 'Conversion',
      previewClass: 'bg-gradient-to-br from-stone-50 to-stone-100'
    },
    {
      id: 'footer_modular',
      label: t('admin:vitrine.typeFooterModular'),
      icon: ListOrdered,
      description: t('admin:vitrine.descFooter'),
      category: 'Navigation',
      previewClass: 'bg-gradient-to-br from-stone-50 to-stone-100'
    },
    {
      id: 'news_section',
      label: t('admin:vitrine.typeNewsSection'),
      icon: Newspaper,
      description: t('admin:vitrine.descNews'),
      category: 'Contenu',
      previewClass: 'bg-gradient-to-br from-sky-50 to-sky-100'
    },
  ];

  if (loading) return <div className="flex items-center justify-center h-64"><div className="text-olive/40 italic">{t('admin:vitrine.loadingSections')}</div></div>;
  if (error) return <div className="bg-rose-50 border border-rose-200 rounded-2xl p-8 text-center"><p className="text-rose-600">{String(error)}</p></div>;

  const sortedSections = [...rawSections].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between border-b border-stone-200 pb-6">
        <div>
          <h2 className="text-2xl font-serif italic text-olive">{t('admin:vitrine.title')}</h2>
          <p className="text-sm text-olive/40 mt-1">{t('admin:vitrine.subtitle')}</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="bg-stone-100 rounded-xl p-1 flex items-center gap-1">
            {(['list', 'mockup', 'page'] as const).map(mode => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={cn(
                  "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-1.5",
                  viewMode === mode ? "bg-white text-stone-900 shadow-sm" : "text-olive/40 hover:text-olive"
                )}
              >
                {mode === 'page' ? <Eye className="w-3.5 h-3.5" /> : mode === 'mockup' ? <EyeOff className="w-3.5 h-3.5" /> : null}
                {mode === 'list' ? t('admin:vitrine.viewList') : mode === 'mockup' ? t('admin:vitrine.viewMockup') : t('admin:vitrine.viewPage', { defaultValue: 'Page' })}
              </button>
            ))}
          </div>
          <Button onClick={() => setIsTypeModalOpen(true)} className="bg-stone-900 text-white shadow-2xl">
            <Plus className="w-4 h-4 mr-2" /> {t('admin:vitrine.addSection')}
          </Button>
          <Button onClick={() => setIsTemplateModalOpen(true)} className="bg-stone-900 text-white shadow-2xl">
            <Plus className="w-4 h-4 mr-2" /> {t('admin:vitrine.startWithTemplate')}
          </Button>

          {sortedSections.length > 0 && (
            <Button 
              onClick={async () => {
                setIsPublishing(true);
                try {
                  await handlePublishAll(rawSections);
                } finally {
                  setIsPublishing(false);
                }
              }}
              disabled={isPublishing}
              variant="outline"
              size="sm"
              className="border-gold text-gold hover:bg-gold hover:text-white rounded-2xl border-2 shadow-lg shadow-gold/10"
            >
              {isPublishing ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Upload className="w-4 h-4 mr-2" />
              )}
              {isPublishing 
                ? t('admin:vitrine.publishing', {defaultValue: 'Publication…'})
                : t('admin:vitrine.publishAll', {defaultValue: 'Publier tout'})
              }
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-6">
        {sortedSections.length === 0 ? (
          <div className="bg-stone-50 border-2 border-dashed border-stone-200 rounded-[40px] p-24 text-center space-y-6">
            <div className="w-20 h-20 bg-stone-100 rounded-[32px] flex items-center justify-center mx-auto">
              <Layout className="w-10 h-10 text-stone-300" />
            </div>
            <div className="space-y-2">
              <h4 className="text-xl font-serif italic text-olive">{t('admin:vitrine.emptyStateTitle')}</h4>
              <p className="text-sm text-olive/40 max-w-sm mx-auto italic">{t('admin:vitrine.emptyStateDesc')}</p>
            </div>
            <Button onClick={() => setIsTypeModalOpen(true)} variant="outline" size="sm">{t('admin:vitrine.addSection')}</Button>
          </div>
        ) : viewMode === 'page' ? (
          /* A) MODE PAGE — Rendu vertical éditable identique à la page d'accueil publique */
          <div className="relative bg-cream rounded-[40px] border border-stone-200 overflow-hidden shadow-inner">
            {/* Bandeau d'indication du mode Page */}
            <div className="sticky top-0 z-30 bg-stone-900/95 backdrop-blur-md border-b border-gold/20 px-6 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2 text-white">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[9px] font-black uppercase tracking-widest">
                  {t('admin:vitrine.pageViewTitle', { defaultValue: 'Aperçu Page d\'accueil' })}
                </span>
                <span className="text-[8px] font-medium text-white/40 hidden md:inline">
                  · {t('admin:vitrine.pageViewHint', { defaultValue: 'Survolez une section pour l\'éditer' })}
                </span>
              </div>
              <button
                onClick={() => setIsTypeModalOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 text-[8px] font-black uppercase tracking-widest border border-emerald-500/20 flex items-center gap-1.5 transition-all"
              >
                <Plus className="w-3 h-3" />
                {t('admin:vitrine.addSection', { defaultValue: 'Ajouter' })}
              </button>
            </div>
            <DynamicSectionRenderer
              isEditMode={true}
              isPreview={false}
              onEditSection={(section) => {
                setEditingSection(section);
                setPageDirtySections((prev) => new Set(prev).add(section.id));
              }}
              onResizeSection={(section, newWidth) => {
                setRawSections((prev) =>
                  prev.map((s) =>
                    s.id === section.id
                      ? { ...s, layout: { ...s.layout, containerWidth: newWidth as any } }
                      : s
                  )
                );
                setPageDirtySections((prev) => new Set(prev).add(section.id));
              }}
              onReorderSections={(newOrder) => {
                setRawSections(newOrder);
                newOrder.forEach((s) => setPageDirtySections((prev) => new Set(prev).add(s.id)));
              }}
              onMoveUpSection={handleMoveUp}
              onMoveDownSection={handleMoveDown}
              onDuplicateSection={handleDuplicate}
              onDeleteSection={handleDeleteSection}
              onToggleActiveSection={handleToggleActive}
              dirtySections={pageDirtySections}
            />
          </div>
        ) : (
          <div className={cn(viewMode === 'mockup' && "bg-stone-50 rounded-[40px] p-8 border border-stone-200")}>
            {viewMode === 'mockup' && <h4 className="text-lg font-serif italic text-olive mb-6">{t('admin:vitrine.mockupTitle')}</h4>}
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={sortedSections.map(s => s.id)} strategy={verticalListSortingStrategy}>
                <div className={cn(viewMode === 'mockup' ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" : "space-y-3")}>
                  {sortedSections.map((section, index) => {
                    const typeInfo = SECTION_TYPES.find(t => t.id === section.type);
                    return viewMode === 'mockup' ? (
                      <SectionMockupItem
                        key={section.id} 
                        id={section.id} 
                        section={section} 
                        index={index} 
                        totalCount={sortedSections.length}
                        typeInfo={typeInfo}
                        onEdit={setEditingSection} 
                        onDuplicate={handleDuplicate} 
                        onDelete={handleDeleteSection}
                        onMoveUp={handleMoveUp}
                        onMoveDown={handleMoveDown}
                        onToggleActive={handleToggleActive}
                      />
                    ) : (
                      <SortableSectionItem
                        key={section.id}
                        section={section}
                        index={index}
                        totalCount={sortedSections.length}
                        typeInfo={typeInfo}
                        onEdit={setEditingSection}
                        onToggleActive={handleToggleActive}
                        onMoveUp={handleMoveUp}
                        onMoveDown={handleMoveDown}
                        onDuplicate={handleDuplicate}
                        onDelete={handleDeleteSection}
                      />
                    );
                  })}
                </div>
              </SortableContext>
            </DndContext>
          </div>
        )}
      </div>

      <SectionTypeModal
        isOpen={isTypeModalOpen}
        onClose={() => setIsTypeModalOpen(false)}
        onSelect={(type) => {
          const existing = sortedSections.find((s) => s.type === type);
          if (existing) {
            setEditingSection(existing);
          } else {
            handleSelectType(type);
          }
          setIsTypeModalOpen(false);
        }}
        sectionTypes={SECTION_TYPES}
        existingTypes={sortedSections.map(s => s.type)}
      />
      <TemplateModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        onSelect={(templateId) => {
          // Clear any existing editing section when starting from a template
          setEditingSection(null);
          
          // Create sections based on the selected template
          const templateSections = [];
          let orderCounter = 1;
          
          switch (templateId) {
            case 'complete-site':
              templateSections.push(
                { type: 'hero_fullscreen' },
                { type: 'heritage_split' },
                { type: 'bento_services' },
                { type: 'values_marquee' },
                { type: 'testimonial_carousel' },
                { type: 'pricing_tiers' },
                { type: 'news_section' },
                { type: 'cta_dark' },
                { type: 'footer_modular' }
              );
              break;
            case 'light-showcase':
              templateSections.push(
                { type: 'hero_fullscreen' },
                { type: 'heritage_split' },
                { type: 'bento_services' },
                { type: 'cta_dark' },
                { type: 'footer_modular' }
              );
              break;
            case 'landing-page':
              templateSections.push(
                { type: 'hero_fullscreen' },
                { type: 'bento_services' },
                { type: 'testimonial_carousel' },
                { type: 'cta_dark' }
              );
              break;
            case 'recovery':
              templateSections.push(
                { type: 'hero_fullscreen' },
                { type: 'cta_dark' }
              );
              break;
          }
          
          // Assign orders and create the sections
          const newSections = templateSections.map((section, index) => {
            const baseSection: Partial<ShowcaseSection> = {
              type: section.type,
              isActive: true,
              order: orderCounter * 10,
              content: initMultilingualContent(mlFields) as any,
              layout: {
                bgType: 'light',
                containerWidth: 'standard',
                spacing: 'standard',
                alignment: 'center',
              },
              effects: {
                scrollAnimation: 'fade',
                hoverEffect: 'none',
                duration: 800,
                staggerDelay: 0,
                parallaxSpeed: 0.5,
              },
            };
            
            // Initialize type-appropriate default data
            if (section.type === 'values_marquee') {
              (baseSection as any).data = {
                items: [],
                speed: 40,
                direction: 'left',
                pauseOnHover: true,
              };
            }
            
            orderCounter++;
            return baseSection;
          });
          
          // Update the sections in state
          setRawSections(newSections);
          
          // Close the template modal
          setIsTemplateModalOpen(false);
        }}
      />

      <MotionLazy component="AnimatePresence" mode="wait">
        {editingSection && (
          <SectionEditor
            section={editingSection}
            onSave={handleSaveSection}
            onSaveAndKeepOpen={handleSaveSectionKeepOpen}
            onLiveUpdate={handleLiveUpdate}
            onCancel={() => setEditingSection(null)}
          />
        )}
      </MotionLazy>
    </div>
  );
};
