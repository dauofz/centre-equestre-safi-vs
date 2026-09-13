import { useState, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNotifications } from '../context/NotificationContext';
import { useShowcase } from '../context/ShowcaseContext';
import { sectionService } from '../services/showcase/sectionService';
import { ShowcaseSection, SectionType } from '../types/showcase';
import { WIDTH_PRESETS } from '../constants/showcase';

export function useSectionActions({ markDirty, clearDirty, clearAllDirty }: {
  markDirty: (id: string) => void;
  clearDirty: (id: string) => void;
  clearAllDirty: () => void;
}) {
  const { t } = useTranslation();
  const { showNotification } = useNotifications();
  const { rawSections, setRawSections } = useShowcase();

  const [isSavingAll, setIsSavingAll] = useState(false);
  const [editingSection, setEditingSection] = useState<Partial<ShowcaseSection> | null>(null);
  const [undoOrder, setUndoOrder] = useState<ShowcaseSection[] | null>(null);
  const undoTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevOrderRef = useRef<ShowcaseSection[] | null>(null);

  const handleCloseEditor = useCallback(() => setEditingSection(null), []);

  const handleSaveAll = useCallback(async () => {
    const dirtyIds = Array.from(new Set<string>());
    if (dirtyIds.length === 0) return;
    setIsSavingAll(true);
    const toSave = rawSections.filter((s) => dirtyIds.includes(s.id));
    let successCount = 0;
    let failCount = 0;
    for (const section of toSave) {
      try {
        await sectionService.saveSection(section);
        successCount++;
      } catch (error) {
        console.error(`Save failed for section ${section.id}:`, error);
        failCount++;
      }
    }
    setIsSavingAll(false);
    if (failCount === 0) {
      clearAllDirty();
      showNotification({ message: `${successCount} sections sauvegardées`, type: 'success' });
    } else {
      showNotification({ message: `${successCount} sauvegardées, ${failCount} échouées`, type: 'error' });
    }
  }, [rawSections, showNotification, clearAllDirty]);

  const handleResizeSection = useCallback(async (section: ShowcaseSection, newWidth: string) => {
    const updated = {
      ...section,
      layout: { ...section.layout, containerWidth: newWidth as 'narrow' | 'standard' | 'wide' | 'full' },
    };
    markDirty(section.id);
    try {
      await sectionService.saveSection(updated);
      clearDirty(section.id);
      const widthLabel = WIDTH_PRESETS.find(p => p.key === newWidth)?.label || newWidth;
      showNotification({ message: `Largeur changée : ${widthLabel}`, type: 'success' });
    } catch (error) {
      console.error('Resize save failed:', error);
      showNotification({ message: 'Erreur lors du redimensionnement', type: 'error' });
    }
  }, [markDirty, clearDirty, showNotification]);

  const handleReorderSections = useCallback(async (newOrder: ShowcaseSection[]) => {
    prevOrderRef.current = rawSections;
    setRawSections(newOrder);
    const ids = newOrder.map((s) => s.id);
    ids.forEach((id) => markDirty(id));
    try {
      await sectionService.reorderSections(newOrder);
      ids.forEach((id) => clearDirty(id));
      if (undoTimeoutRef.current) clearTimeout(undoTimeoutRef.current);
      setUndoOrder(prevOrderRef.current);
      undoTimeoutRef.current = setTimeout(() => {
        setUndoOrder(null);
        undoTimeoutRef.current = null;
      }, 5000);
    } catch (error) {
      console.error('Reorder failed:', error);
      showNotification({ message: 'Erreur lors de la réorganisation', type: 'error' });
    }
  }, [rawSections, setRawSections, markDirty, clearDirty, showNotification]);

  const handleUndoReorder = useCallback(async () => {
    if (!undoOrder) return;
    if (undoTimeoutRef.current) {
      clearTimeout(undoTimeoutRef.current);
      undoTimeoutRef.current = null;
    }
    setRawSections(undoOrder);
    setUndoOrder(null);
    try {
      await sectionService.reorderSections(undoOrder);
      showNotification({ message: 'Ordre restauré', type: 'success' });
    } catch (error) {
      console.error('Undo reorder failed:', error);
      showNotification({ message: 'Erreur lors de la restauration', type: 'error' });
    }
  }, [undoOrder, setRawSections, showNotification]);

  const handleAddSection = useCallback((type: SectionType) => {
    const newSection: Partial<ShowcaseSection> = {
      type,
      isActive: true,
      order: (rawSections.length + 1) * 10,
      content: {
        title: { fr: '', en: '', es: '', ar: '' },
        subtitle: { fr: '', en: '', es: '', ar: '' },
      },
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
    setEditingSection(newSection);
  }, [rawSections.length]);

  return {
    isSavingAll,
    editingSection,
    handleCloseEditor,
    handleSaveAll,
    handleResizeSection,
    handleReorderSections,
    handleUndoReorder,
    handleAddSection,
    undoOrder,
    rawSections,
  };
}
