import React, { Suspense, lazy, useEffect, useCallback } from 'react';
import { useShowcase, ShowcaseContextType } from '../../context/ShowcaseContext';
import { ActiveSection, ShowcaseSection } from '../../types/showcase';
import { MotionLazy } from '../ui/MotionLazy';
import { Icon } from '../ui/Icon';
import { cn } from '../../lib/utils';
import { SECTION_TYPE_LABELS, DEFAULT_SECTION_ANCHORS } from '../../constants/showcase';
import { SectionEditOverlay } from '../admin/LiveEditOverlay';
import type { DragEndEvent } from '@dnd-kit/core';
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
  CSS,
} from '../ui/DnDKit';
import { useTranslation } from 'react-i18next';
import { adaptOldHero } from '../../lib/heroAdapter';
import { resolveHero } from '../../lib/resolver';

import HeroFullscreen from './HeroFullscreen';
const Marquee = lazy(() => import('./Marquee').then(m => ({ default: m.default })));
const PlaceholderSection = lazy(() => import('./PlaceholderSection').then(m => ({ default: m.default })));
const BentoServices = lazy(() => import('./BentoServices').then(m => ({ default: m.default })));
const HeritageSplit = lazy(() => import('./HeritageSplit').then(m => ({ default: m.default })));
const MasonryGallery = lazy(() => import('./MasonryGallery').then(m => ({ default: m.default })));
const PricingTiers = lazy(() => import('./PricingTiers').then(m => ({ default: m.default })));
const TestimonialCarousel = lazy(() => import('./TestimonialCarousel').then(m => ({ default: m.default })));
const CTADark = lazy(() => import('./CTADark').then(m => ({ default: m.default })));
const FooterModular = lazy(() => import('./FooterModular').then(m => ({ default: m.default })));
const NewsSection = lazy(() => import('./NewsSection').then(m => ({ default: m.default })));

/**
 * Helper to convert snake_case to camelCase for i18n keys
 */
const toCamelCase = (str: string) => {
  return str.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
};

const SectionPlaceholder: React.FC<{ section: ActiveSection }> = ({ section }) => {
  const { t } = useTranslation();

  // Try to find a translated label for the section type
  const typeKey = toCamelCase(section.type);
  const typeLabel = t(`admin:vitrine.type${typeKey.charAt(0).toUpperCase() + typeKey.slice(1)}`, {
    defaultValue: SECTION_TYPE_LABELS[section.type] || t('sectionLabel')
  });

  return (
    <section className="min-h-[400px] flex flex-col items-center justify-center bg-stone-50 border-2 border-dashed border-stone-200 m-12 rounded-[40px]">
      <div className="text-center space-y-4">
        <span className="px-4 py-2 bg-gold/10 text-gold text-[10px] font-black uppercase tracking-widest rounded-full">
          {typeLabel}
        </span>
        <h3 className="text-2xl font-serif italic text-olive">{section.content.title}</h3>
        <p className="text-sm text-olive/40 max-w-md mx-auto">
          {section.content.subtitle || t('configInProgressDesc')}
        </p>
      </div>
    </section>
  );
};

interface DynamicSectionRendererProps {
  fallback?: React.ReactNode;
  isPreview?: boolean;
  isEditMode?: boolean;
  onEditSection?: (section: ShowcaseSection) => void;
  onResizeSection?: (section: ShowcaseSection, newWidth: string) => void;
  onReorderSections?: (sections: ShowcaseSection[]) => void;
  onMoveUpSection?: (section: ShowcaseSection) => void;
  onMoveDownSection?: (section: ShowcaseSection) => void;
  onDuplicateSection?: (section: ShowcaseSection) => void;
  onDeleteSection?: (sectionId: string) => void;
  onToggleActiveSection?: (section: ShowcaseSection) => void;
  dirtySections?: Set<string>;
}

/**
 * Draggable wrapper for a section in edit mode.
 * Uses useSortable from @dnd-kit and passes listeners/attributes to SectionEditOverlay.
 */
/**
 * Drop zone indicator — animated golden line that appears at the drop position
 * when dragging a section over another section.
 */
const DropIndicator: React.FC = () => (
  <MotionLazy component="motion.div"
    initial={{ scaleX: 0, opacity: 0 }}
    animate={{
      scaleX: 1,
      opacity: 1,
      transition: { type: 'spring', stiffness: 300, damping: 25 },
    }}
    exit={{ scaleX: 0, opacity: 0 }}
    className="absolute -top-[3px] left-0 right-0 z-[60] h-[3px] origin-left pointer-events-none"
  >
    {/* Main golden line */}
    <div className="absolute inset-0 bg-gradient-to-r from-gold/0 via-gold to-gold/0 rounded-full" />
    {/* Glow layer */}
    <MotionLazy component="motion.div"
      animate={{
        boxShadow: [
          '0 0 6px rgba(212,175,55,0.6)',
          '0 0 14px rgba(212,175,55,0.3)',
          '0 0 6px rgba(212,175,55,0.6)',
        ],
      }}
      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute inset-0 rounded-full"
    />
  </MotionLazy>
);

/**
 * Draggable wrapper for a section in edit mode.
 * Uses useSortable from @dnd-kit and passes listeners/attributes to SectionEditOverlay.
 */
const DraggableSection: React.FC<{
  sectionId: string;
  children: React.ReactNode;
  section: ShowcaseSection;
  isEditMode: boolean;
  isDirty: boolean;
  onEdit: (section: ShowcaseSection) => void;
  onResize?: (section: ShowcaseSection, newWidth: string) => void;
  onMoveUp?: (section: ShowcaseSection) => void;
  onMoveDown?: (section: ShowcaseSection) => void;
  onDuplicate?: (section: ShowcaseSection) => void;
  onDelete?: (sectionId: string) => void;
  onToggleActive?: (section: ShowcaseSection) => void;
  anchorId?: string;
  sectionType?: string;
}> = ({ sectionId, children, anchorId, sectionType, ...overlayProps }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
    isOver,
  } = useSortable({ id: sectionId });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.85 : 1,
    scale: isDragging ? 1.02 : 1,
    position: 'relative' as const,
    zIndex: isDragging ? 50 : 'auto' as any,
  };

  const isHero = overlayProps.section.type === 'hero_fullscreen' || overlayProps.section.order <= 10;

  return (
    <MotionLazy component="motion.div"
      id={anchorId || sectionId}
      data-section-type={sectionType}
      data-anchor={anchorId}
      ref={setNodeRef}
      style={style}
      className={cn(
        "rounded-[inherit] transition-shadow duration-300",
        isDragging && "ring-2 ring-gold ring-offset-4 ring-offset-transparent shadow-2xl shadow-gold/30"
      )}
      initial={isHero ? false : { opacity: 0, y: 20 }}
      animate={
        isDragging
          ? {
              boxShadow: ['0 0 20px rgba(212,175,55,0.3)', '0 0 40px rgba(212,175,55,0.15)', '0 0 20px rgba(212,175,55,0.3)'],
              transition: { duration: 1.5, repeat: Infinity, ease: 'easeInOut' },
            }
          : isHero
            ? { opacity: 1, y: 0 }
            : undefined
      }
      whileInView={isHero ? undefined : { opacity: 1, y: 0 }}
      viewport={isHero ? undefined : { once: true, margin: '-10%' }}
      transition={{
        duration: 800 / 1000,
        ease: 'easeOut',
      }}
    >
      {/* Drop zone indicator — appears when another section is dragged over this one */}
      <MotionLazy component="AnimatePresence">
        {isOver && !isDragging && <DropIndicator key="drop-indicator" />}
      </MotionLazy>

      <SectionEditOverlay
        section={overlayProps.section}
        isEditMode={overlayProps.isEditMode}
        isDirty={overlayProps.isDirty}
        onEdit={overlayProps.onEdit}
        onResize={overlayProps.onResize}
        onMoveUp={overlayProps.onMoveUp}
        onMoveDown={overlayProps.onMoveDown}
        onDuplicate={overlayProps.onDuplicate}
        onDelete={overlayProps.onDelete}
        onToggleActive={overlayProps.onToggleActive}
        dragListeners={listeners}
        dragAttributes={attributes}
      >
        {children}
      </SectionEditOverlay>
    </MotionLazy>
  );
};

export const DynamicSectionRenderer: React.FC<DynamicSectionRendererProps> = ({ 
  fallback, 
  isPreview, 
  isEditMode, 
  onEditSection, 
  onResizeSection, 
  onReorderSections, 
  onMoveUpSection,
  onMoveDownSection,
  onDuplicateSection,
  onDeleteSection,
  onToggleActiveSection,
  dirtySections 
}) => {
  const { sections, rawSections, loading, error, dir } = useShowcase();
  const { t, i18n } = useTranslation();

  useEffect(() => {
    // Removed console.log statements for production
  }, [sections, loading, error]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id || !onReorderSections || !isEditMode) return;

    const oldIndex = rawSections.findIndex((s) => s.id === active.id);
    const newIndex = rawSections.findIndex((s) => s.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const newOrder = arrayMove(rawSections, oldIndex, newIndex);
    onReorderSections(newOrder);
  }, [rawSections, onReorderSections, isEditMode]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-cream">
        <div className="relative">
          <Icon name="Loader2" className="w-12 h-12 animate-spin text-gold" />
          <div className="absolute inset-0 blur-xl opacity-20 animate-pulse bg-gold"></div>
        </div>
        <p className="mt-6 text-[10px] font-black uppercase tracking-[0.3em] text-olive/40 animate-pulse">
          {t('loadingExperience')}
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-12 text-center bg-rose-50/30 rounded-[40px] m-12 border border-rose-100">
        <div className="w-16 h-16 bg-rose-100 rounded-2xl flex items-center justify-center text-rose-500 mb-6 font-bold text-xl">!</div>
        <h3 className="text-xl font-serif italic text-olive mb-2">{t('loadingErrorTitle')}</h3>
        <p className="text-sm text-rose-500/60 max-w-md mx-auto">
          {error.message}
        </p>
      </div>
    );
  }

  const sectionIds = isEditMode ? rawSections.map((s) => s.id) : [];

  if (sections.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 border-2 border-dashed border-stone-200 m-12 rounded-[60px] p-24 text-center">
         <div className="w-20 h-20 bg-stone-100 rounded-[32px] flex items-center justify-center mx-auto mb-8">
            <Icon name="Layout" className="w-10 h-10 text-stone-300" />
         </div>
         <div className="space-y-4 max-w-sm mx-auto">
            <h3 className="text-3xl font-serif italic text-olive">{t('configInProgressTitle')}</h3>
            <p className="text-sm text-olive/50 leading-relaxed">
              {t('configInProgressDesc')}
            </p>
         </div>
      </div>
    );
  }

  /**
   * Render the visual content for a section.
   */
  const buildSectionContent = (section: ActiveSection) => (
    <Suspense fallback={<SectionPlaceholder section={section} />}>
      {(() => {
        if (section.type === 'values_marquee') {
          // Performance logging removed for production
        }
        const props = { section, isPreview };
        switch (section.type) {
          case 'hero_fullscreen': {
            const heroNew = adaptOldHero(rawSections.find(r => r.id === section.id) || section as any);
            const heroResolved = resolveHero(heroNew, i18n.language || 'fr');
            return <HeroFullscreen section={heroResolved} isPreview={isPreview} />;
          }
          case 'values_marquee': return <Marquee {...props} />;
          case 'bento_services': return <BentoServices {...props} />;
          case 'heritage_split': return <HeritageSplit {...props} />;
          case 'masonry_gallery': return <MasonryGallery {...props} />;
          case 'pricing_tiers': return <PricingTiers {...props} />;
          case 'testimonial_carousel': return <TestimonialCarousel {...props} />;
          case 'cta_dark': return <CTADark {...props} />;
          case 'footer_modular': return <FooterModular {...props} />;
          case 'news_section': return <NewsSection {...props} />;
          default: return <SectionPlaceholder section={section} />;
        }
      })()}
    </Suspense>
  );

  return (
    <div className="w-full relative" dir={dir}>
      {isEditMode ? (
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          <SortableContext items={sectionIds} strategy={verticalListSortingStrategy}>
            <MotionLazy component="AnimatePresence" mode="popLayout">
              {(isEditMode ? rawSections : []).map((sec: ShowcaseSection) => {
                const id = sec.id;
                // Match back to ActiveSection for content
                const activeSection = sections.find((s) => s.id === id) || sec as unknown as ActiveSection;
                const rawSection = rawSections.find((r) => r.id === id);
                const sectionContent = buildSectionContent(activeSection);
                const canonicalAnchor = activeSection.anchorId?.trim() || DEFAULT_SECTION_ANCHORS[activeSection.type] || id;

                return rawSection ? (
                  <DraggableSection
                    key={id}
                    sectionId={id}
                    anchorId={canonicalAnchor}
                    sectionType={activeSection.type}
                    section={rawSection}
                    isEditMode={true}
                    isDirty={dirtySections?.has(id) ?? false}
                    onEdit={(s) => onEditSection?.(s)}
                    onResize={onResizeSection}
                    onMoveUp={onMoveUpSection}
                    onMoveDown={onMoveDownSection}
                    onDuplicate={onDuplicateSection}
                    onDelete={onDeleteSection}
                    onToggleActive={onToggleActiveSection}
                  >
                    {sectionContent}
                  </DraggableSection>
                ) : (() => {
                  const isHero = activeSection.type === 'hero_fullscreen' || id === (rawSections[0]?.id);
                  return (
                    <MotionLazy component="motion.div"
                      key={id}
                      id={canonicalAnchor}
                      data-section-type={activeSection.type}
                      data-anchor={canonicalAnchor}
                      initial={isHero ? false : { opacity: 0, y: 20 }}
                      animate={isHero ? { opacity: 1, y: 0 } : undefined}
                      whileInView={isHero ? undefined : { opacity: 1, y: 0 }}
                      viewport={isHero ? undefined : { once: true, margin: '-10%' }}
                      transition={{
                        duration: (activeSection.effects.duration || 800) / 1000,
                        delay: (activeSection.effects.staggerDelay || 0) / 1000,
                        ease: (activeSection.effects.easing as any) || 'easeOut',
                      }}
                    >
                      {sectionContent}
                    </MotionLazy>
                  );
                })();
              })}
            </MotionLazy>
          </SortableContext>
        </DndContext>
      ) : (
        <MotionLazy component="AnimatePresence" mode="popLayout">
          {sections.map((section: ActiveSection, index: number) => {
            const isHero = section.type === 'hero_fullscreen' || index === 0;
            const canonicalAnchor = section.anchorId?.trim() || DEFAULT_SECTION_ANCHORS[section.type] || section.id;
            return (
              <MotionLazy component="motion.div"
                key={section.id}
                id={canonicalAnchor}
                data-section-type={section.type}
                data-anchor={canonicalAnchor}
                initial={isHero ? false : { opacity: 0, y: 20 }}
                animate={isHero ? { opacity: 1, y: 0 } : undefined}
                whileInView={isHero ? undefined : { opacity: 1, y: 0 }}
                viewport={isHero ? undefined : { once: true, margin: '-10%' }}
                transition={{
                  duration: (section.effects.duration || 800) / 1000,
                  delay: (section.effects.staggerDelay || 0) / 1000,
                  ease: (section.effects.easing as any) || 'easeOut',
                }}
              >
                {buildSectionContent(section)}
              </MotionLazy>
            );
          })}
        </MotionLazy>
      )}
    </div>
  );
};