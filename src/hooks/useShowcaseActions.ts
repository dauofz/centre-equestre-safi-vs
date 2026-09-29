import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '../components/ui/DnDKit';
import { v4 as uuidv4 } from 'uuid';
import { ShowcaseSection, SectionType } from '../types/showcase';
import { SECTION_TYPE_LABELS } from '../constants/showcase';
import { useNotifications } from '../context/NotificationContext';
import { sectionService } from '../services/showcase/sectionService';
import { initMultilingualContent } from '../utils/multilingual';
import { getSectionMlFields } from '../constants/showcase';

export function useShowcaseActions(rawSections: ShowcaseSection[]) {
  const { t } = useTranslation();
  const { showConfirm, showNotification } = useNotifications();
  const [editingSection, setEditingSection] = useState<Partial<ShowcaseSection> | null>(null);

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = rawSections.findIndex((s) => s.id === active.id);
      const newIndex = rawSections.findIndex((s) => s.id === over.id);

      const newOrder = arrayMove(rawSections, oldIndex, newIndex);

      try {
        await sectionService.reorderSections(newOrder);
        showNotification({ message: t('publishedSuccessfully') });
      } catch (err) {
        console.error('Reorder failed:', err);
        showNotification({ message: t('errorOccurred'), type: 'error' });
      }
    }
  };  const handleMoveUp = async (section: ShowcaseSection) => {
    const sorted = [...rawSections].sort((a, b) => a.order - b.order);
    const index = sorted.findIndex((s) => s.id === section.id);
    if (index <= 0) return;
    const newOrder = arrayMove(sorted, index, index - 1);
    try {
      await sectionService.reorderSections(newOrder);
      showNotification({ message: t('reorderSuccess', { defaultValue: 'Section déplacée vers le haut' }) });
    } catch (err) {
      console.error('Move up failed:', err);
      showNotification({ message: t('errorOccurred'), type: 'error' });
    }
  };

  const handleMoveDown = async (section: ShowcaseSection) => {
    const sorted = [...rawSections].sort((a, b) => a.order - b.order);
    const index = sorted.findIndex((s) => s.id === section.id);
    if (index === -1 || index >= sorted.length - 1) return;
    const newOrder = arrayMove(sorted, index, index + 1);
    try {
      await sectionService.reorderSections(newOrder);
      showNotification({ message: t('reorderSuccess', { defaultValue: 'Section déplacée vers le bas' }) });
    } catch (err) {
      console.error('Move down failed:', err);
      showNotification({ message: t('errorOccurred'), type: 'error' });
    }
  };


  const handleSelectType = (type: SectionType) => {
    const fields = getSectionMlFields(type);
    const baseContent: Record<string, unknown> = {
      ...initMultilingualContent(fields),
    };

    // Preserve and initialize structural non-multilingual fields based on type
    if (['hero_fullscreen', 'cta_dark'].includes(type)) {
      baseContent.ctaLink = '';
      baseContent.cta2Link = '';
    }
    if (['values_marquee', 'bento_services', 'heritage_split', 'masonry_gallery', 'pricing_tiers', 'testimonial_carousel'].includes(type)) {
      baseContent.items = [];
    }

    const baseSection: Partial<ShowcaseSection> = {
      type,
      isActive: true,
      order: (rawSections.length + 1) * 10,
      content: baseContent as any,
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
    if (type === 'values_marquee') {
      (baseSection as any).data = {
        items: [],
        speed: 40,
        direction: 'left',
        pauseOnHover: true,
      };
    }

    setEditingSection(baseSection);
  };

  const handleSaveSection = async (section: ShowcaseSection) => {
    try {
      await sectionService.saveSection(section);
      setEditingSection(null);
      showNotification({
        message: section.id ? t('updatedSuccessfully') : t('createdSuccessfully'),
        type: 'success',
      });
    } catch (error: any) {
      console.error('❌ Save failed:', error);
      showNotification({ message: t('errorOccurred'), type: 'error' });
      throw error;
    }
  };

  const handleSaveSectionKeepOpen = async (section: ShowcaseSection) => {
    try {
      await sectionService.saveSection(section);
      setEditingSection(section);
      showNotification({
        message: section.id ? t('updatedSuccessfully', { defaultValue: 'Section enregistrée' }) : t('createdSuccessfully', { defaultValue: 'Section créée' }),
        type: 'success',
      });
    } catch (error: any) {
      console.error('❌ Save keep open failed:', error);
      showNotification({ message: t('errorOccurred'), type: 'error' });
      throw error;
    }
  };

  const handleDeleteSection = async (id: string) => {
    showConfirm({
      title: t('delete'),
      message: t('confirmDeleteMsg', { defaultValue: 'Êtes-vous sûr de vouloir supprimer cette section ?' }),
      confirmLabel: t('delete'),
      onConfirm: async () => {
        try {
          await sectionService.deleteSection(id);
          showNotification({ message: t('deletedSuccessfully'), type: 'success' });
        } catch (error) {
          console.error('❌ Delete failed:', error);
          showNotification({ message: t('errorOccurred'), type: 'error' });
        }
      },
    });
  };

  const handleDuplicate = (section: ShowcaseSection) => {
    // Deep-clone items to avoid shared references between original and duplicate
    const clonedItems = (section.content?.items || []).map(item => ({
      ...item,
      title: typeof item.title === 'object' ? { ...(item.title as any) } : item.title,
      description: typeof item.description === 'object' ? { ...(item.description as any) } : item.description,
    }));

    // Find the next available order slot (section.order + 10, avoiding conflicts)
    const nextOrder = Math.max(
      ...rawSections.map(s => s.order),
      section.order + 10
    ) + 10;

    const duplicated: Partial<ShowcaseSection> = {
      ...section,
      id: uuidv4(),
      content: {
        ...section.content,
        items: clonedItems,
        title: {
          ...(section.content?.title as any),
          fr: `${(section.content?.title as any)?.fr || SECTION_TYPE_LABELS[section.type] || 'Section'} (copie)`,
        },
      },
      order: nextOrder,
    };
    setEditingSection(duplicated);
  };

  const handleToggleActive = async (section: ShowcaseSection) => {
    try {
      const updatedIsActive = !section.isActive;
      await sectionService.toggleSectionActive(section.id, updatedIsActive);
      showNotification({
        message: updatedIsActive ? t('sectionActivated') : t('sectionDeactivated'),
        type: 'success',
      });
    } catch (error) {
      console.error('❌ Toggle failed:', error);
      showNotification({ message: t('errorOccurred'), type: 'error' });
    }
  };

  const handlePublishAll = async (sections: ShowcaseSection[]): Promise<void> => {
    // Validate: every section must have an id
    const invalidSections = sections.filter(s => !s.id);
    if (invalidSections.length > 0) {
      showNotification({
        message: t('publishAllValidationError', {
          defaultValue: `${invalidSections.length} section(s) sans ID — sauvegarde impossible`
        }),
        type: 'error'
      });
      return;
    }

    try {
      await sectionService.saveAllSections(sections);
      showNotification({
        message: t('publishedSuccessfully', {
          defaultValue: `${sections.length} section(s) publiée(s) avec succès`
        }),
        type: 'success'
      });
    } catch (error: any) {
      console.error('❌ Publish all failed:', error);
      showNotification({
        message: t('publishAllFailed', {
          defaultValue: 'Échec de la publication globale'
        }),
        type: 'error'
      });
      throw error;
    }
  };

  return {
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
    handlePublishAll,
  };
}