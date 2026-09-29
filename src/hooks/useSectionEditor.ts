import { useState, useEffect, useCallback } from 'react';
import { ShowcaseSection } from '../types/showcase';
import { useAvailableLanguages } from './useAvailableLanguages';
import { initMultilingualContent, stripInactiveLanguages } from '../utils/multilingual';
import { mlFields, getSectionMlFields } from '../constants/showcase';
import { vitrineLangCodes } from '../config/vitrineLanguages';
import { normalizeSectionMedia, hasUnfinalizedMedia } from '../services/showcase/sectionMediaNormalizer';

export function useSectionEditor(
  section: Partial<ShowcaseSection>,
  onLiveUpdate?: (section: ShowcaseSection) => void
) {
  const { vitrineLangs } = useAvailableLanguages();
  const fields = section?.type ? getSectionMlFields(section.type) : mlFields;

  const [editedSection, setEditedSection] = useState<Partial<ShowcaseSection> | null | undefined>(() => {
    const content = section && section.content
      ? { ...section.content, ...initMultilingualContent(fields, section.content as any) }
      : initMultilingualContent(fields);
    return {
      ...(section ?? {}),
      content: content as any,
    };
  });

  const [activeLang, setActiveLang] = useState<string>(vitrineLangCodes[0] || 'fr');

  // Ensure the hook's language matches the first available language if list changes
  useEffect(() => {
    if (vitrineLangs && vitrineLangs.length > 0 && !vitrineLangs.some(l => l.code === activeLang)) {
      setActiveLang(vitrineLangs[0].code);
    }
  }, [vitrineLangs, activeLang, setActiveLang]);

  const handleContentChange = useCallback((field: string, val: any) => {
    setEditedSection(prev => {
      if (!prev) return prev;
      const prevContent = { ...(prev.content || {}) } as any;
      const currentFieldVal = prevContent[field];

      if (
        fields.includes(field as any) ||
        (typeof currentFieldVal === 'object' && currentFieldVal !== null && !Array.isArray(currentFieldVal))
      ) {
        prevContent[field] = {
          ...(typeof currentFieldVal === 'object' && currentFieldVal !== null ? currentFieldVal : {}),
          [activeLang]: val,
        };
      } else {
        prevContent[field] = val;
      }

      return {
        ...prev,
        content: prevContent,
      };
    });
  }, [activeLang, fields]);

  const handleNestedContentChange = useCallback(
    (parentField: string, arg2: any, arg3: any, arg4?: any) => {
      setEditedSection(prev => {
        if (!prev) return prev;
        const prevContent = { ...(prev.content || {}) } as any;

        if (arg4 !== undefined) {
          // 4 arguments: (parentField, index, subField, val)
          const index = Number(arg2);
          const subField = arg3;
          const val = arg4;
          const list = Array.isArray(prevContent[parentField]) ? [...prevContent[parentField]] : [];
          const item = { ...(list[index] || {}) };
          if (typeof item[subField] === 'object' && item[subField] !== null) {
            item[subField] = { ...item[subField], [activeLang]: val };
          } else {
            item[subField] = val;
          }
          list[index] = item;
          prevContent[parentField] = list;
        } else {
          // 3 arguments: (parentField, subField, val)
          const subField = arg2;
          const val = arg3;
          const parentObj = (prevContent[parentField] && typeof prevContent[parentField] === 'object' && !Array.isArray(prevContent[parentField]))
            ? { ...prevContent[parentField] }
            : {};
          parentObj[subField] = val;
          prevContent[parentField] = parentObj;
        }

        return {
          ...prev,
          content: prevContent,
        };
      });
    },
    [activeLang]
  );

  const [activeTab, setActiveTab] = useState<
    'content' | 'layout' | 'effects' | 'media' | 'items' | 'values-marquee'
  >(section?.type === 'values_marquee' ? 'values-marquee' : 'content');
  const [showPreview, setShowPreview] = useState(false);
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleLayoutChange = useCallback((field: string, value: any) => {
    setEditedSection(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        layout: { ...prev.layout, [field]: value } as any
      };
    });
  }, []);

  const handleEffectChange = useCallback((field: string, value: any) => {
    setEditedSection(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        effects: { ...prev.effects, [field]: value } as any
      };
    });
  }, []);

  const handleAddItem = useCallback(() => {
    setEditedSection(prev => {
      if (!prev) return prev;
      const newItem = {
        title: { fr: '', en: '', es: '', ar: '' },
        description: { fr: '', en: '', es: '', ar: '' },
        icon: 'Star',
        order: (prev.content?.items?.length || 0) * 10
      };
      return {
        ...prev,
        content: {
          ...prev.content,
          items: [...(prev.content?.items || []), newItem]
        } as any
      };
    });
  }, []);

  const handleRemoveItem = useCallback((idx: number) => {
    setEditedSection(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        content: {
          ...prev.content,
          items: (prev.content?.items || []).filter((_, i) => i !== idx)
        } as any
      };
    });
  }, []);

  const handleItemChange = useCallback((idx: number, field: string, value: any) => {
    setEditedSection(prev => {
      if (!prev) return prev;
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
  }, [activeLang]);

  const cleanSectionForSave = useCallback((section: Partial<ShowcaseSection> | null): Partial<ShowcaseSection> | null => {
    if (!section) return null;
    const cleaned = { ...section };
    if (cleaned.content) {
      const c = { ...cleaned.content };
      const sectionFields = section.type ? getSectionMlFields(section.type) : mlFields;
      for (const field of sectionFields) {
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
    if (cleaned.media) {
      cleaned.media = normalizeSectionMedia(cleaned.media as any, { allowLocalPreview: false });
    }
    return cleaned;
  }, [stripInactiveLanguages]);

  const [isLiveSyncEnabled, setIsLiveSyncEnabled] = useState(true);
  const [justSaved, setJustSaved] = useState(false);
  const isMediaUploadPending = hasUnfinalizedMedia(editedSection);

  // Live update effect with debounce to propagate real-time changes
  useEffect(() => {
    if (!isLiveSyncEnabled || !onLiveUpdate || !editedSection) return;
    const timer = setTimeout(() => {
      const cleaned = cleanSectionForSave(editedSection);
      if (cleaned && cleaned.id) {
        onLiveUpdate(cleaned as ShowcaseSection);
      }
    }, 120);
    return () => clearTimeout(timer);
  }, [editedSection, isLiveSyncEnabled, onLiveUpdate, cleanSectionForSave]);

  const handleSaveKeepOpen = useCallback(async (onSaveKeepOpen?: (section: ShowcaseSection) => Promise<void> | void) => {
    if (hasUnfinalizedMedia(editedSection)) {
      console.warn('[useSectionEditor] Sauvegarde bloquée: présence de Data URL non finalisée');
      return;
    }
    setIsSaving(true);
    try {
      if (!editedSection) return;
      const cleaned = cleanSectionForSave(editedSection);
      if (cleaned) {
        if (onSaveKeepOpen) {
          await onSaveKeepOpen(cleaned as ShowcaseSection);
        }
        setJustSaved(true);
        setTimeout(() => setJustSaved(false), 2500);
      }
    } finally {
      setIsSaving(false);
    }
  }, [editedSection, cleanSectionForSave]);

  const handleSave = useCallback(async (onSave: (section: ShowcaseSection) => void) => {
    if (hasUnfinalizedMedia(editedSection)) {
      console.warn('[useSectionEditor] Sauvegarde bloquée: présence de Data URL non finalisée');
      return;
    }
    setIsSaving(true);
    try {
      if (!editedSection) return;
      const cleaned = cleanSectionForSave(editedSection);
      if (cleaned) {
        await onSave(cleaned as ShowcaseSection);
      }
    } finally {
      setIsSaving(false);
    }
  }, [editedSection, cleanSectionForSave]);

  return {
    activeLang,
    setActiveLang,
    activeTab,
    setActiveTab,
    showPreview,
    setShowPreview,
    showLivePreview,
    setShowLivePreview,
    isSaving,
    isLiveSyncEnabled,
    setIsLiveSyncEnabled,
    justSaved,
    isMediaUploadPending,
    editedSection,
    setEditedSection,
    handleContentChange,
    handleNestedContentChange,
    handleLayoutChange,
    handleEffectChange,
    handleAddItem,
    handleRemoveItem,
    handleItemChange,
    handleSave,
    handleSaveKeepOpen,
  };
}