import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useShowcaseActions } from './useShowcaseActions';
import type { ShowcaseSection } from '../types/showcase';

// ─── Sample Data ─────────────────────────────────────────────────────────────

const sectionsMock: ShowcaseSection[] = [
  {
    id: 'sec-1',
    type: 'hero_fullscreen',
    order: 10,
    isActive: true,
    visibility: 'all',
    content: { title: { fr: 'Hero', en: 'Hero', es: '', ar: '' } },
    layout: { bgType: 'dark', alignment: 'center', containerWidth: 'full', spacing: 'large' },
    effects: { scrollAnimation: 'fade', hoverEffect: 'none', duration: 800 },
    metadata: { createdAt: { seconds: 1, nanoseconds: 0 } as any, updatedAt: { seconds: 2, nanoseconds: 0 } as any },
  },
  {
    id: 'sec-2',
    type: 'heritage_split',
    order: 20,
    isActive: false,
    visibility: 'all',
    content: { title: { fr: 'Héritage', en: 'Heritage', es: '', ar: '' } },
    layout: { bgType: 'light', alignment: 'left', containerWidth: 'standard', spacing: 'standard' },
    effects: { scrollAnimation: 'fade', hoverEffect: 'none', duration: 800 },
    metadata: { createdAt: { seconds: 3, nanoseconds: 0 } as any, updatedAt: { seconds: 4, nanoseconds: 0 } as any },
  },
];

// ─── Mocks ───────────────────────────────────────────────────────────────────

const mockShowNotification = vi.fn();
const mockShowConfirm = vi.fn();

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: any) => {
      const dict: Record<string, string> = {
        publishedSuccessfully: 'Publié avec succès',
        errorOccurred: 'Une erreur est survenue',
        updatedSuccessfully: 'Mis à jour avec succès',
        createdSuccessfully: 'Créé avec succès',
        deletedSuccessfully: 'Supprimé avec succès',
        sectionActivated: 'Section activée',
        sectionDeactivated: 'Section désactivée',
        publishAllValidationError: 'Validation échouée',
        publishAllFailed: 'Échec de la publication',
        delete: 'Delete',
        confirmDeleteMsg: 'Êtes-vous sûr de vouloir supprimer cette section ?',
      };
      return options?.defaultValue || dict[key] || key;
    },
    i18n: { language: 'fr' },
  }),
}));

vi.mock('@dnd-kit/sortable', () => ({
  arrayMove: vi.fn((arr: any[], oldIdx: number, newIdx: number) => {
    const result = [...arr];
    const [moved] = result.splice(oldIdx, 1);
    result.splice(newIdx, 0, moved);
    return result;
  }),
}));

vi.mock('uuid', () => ({
  v4: vi.fn(() => 'new-uuid-123'),
}));

vi.mock('../context/NotificationContext', () => ({
  useNotifications: () => ({
    showNotification: mockShowNotification,
    showConfirm: mockShowConfirm,
    showAlert: vi.fn(),
  }),
}));

vi.mock('../services/showcase/sectionService', () => ({
  sectionService: {
    reorderSections: vi.fn().mockResolvedValue(undefined),
    saveSection: vi.fn().mockResolvedValue(undefined),
    deleteSection: vi.fn().mockResolvedValue(undefined),
    toggleSectionActive: vi.fn().mockResolvedValue(undefined),
    saveAllSections: vi.fn().mockResolvedValue(undefined),
  },
}));

// ─── Helpers ─────────────────────────────────────────────────────────────────

const renderHookResult = (sections: ShowcaseSection[] = sectionsMock) =>
  renderHook(() => useShowcaseActions(sections));

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('useShowcaseActions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── editingSection state ─────────────────────────────────────────────────

  describe('editingSection state', () => {
    it('starts as null', () => {
      const { result } = renderHookResult();
      expect(result.current.editingSection).toBeNull();
    });

    it('can be set via setEditingSection', () => {
      const { result } = renderHookResult();
      act(() => result.current.setEditingSection({ id: 'test', type: 'hero_fullscreen' }));
      expect(result.current.editingSection).toMatchObject({ id: 'test' });
    });
  });

  // ── handleDragEnd ────────────────────────────────────────────────────

  describe('handleDragEnd', () => {
    it('calls reorderSections when dragging to a different position', async () => {
      const { result } = renderHookResult();
      const { sectionService } = await import('../services/showcase/sectionService');

      await act(async () => {
        await result.current.handleDragEnd({
          active: { id: 'sec-1' },
          over: { id: 'sec-2' },
        } as any);
      });

      expect(sectionService.reorderSections).toHaveBeenCalledOnce();
      expect(mockShowNotification).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Publié avec succès' }),
      );
    });

    it('does NOT call reorderSections when dropping on the same position', async () => {
      const { result } = renderHookResult();
      const { sectionService } = await import('../services/showcase/sectionService');

      await act(async () => {
        await result.current.handleDragEnd({
          active: { id: 'sec-1' },
          over: { id: 'sec-1' },
        } as any);
      });

      expect(sectionService.reorderSections).not.toHaveBeenCalled();
    });

    it('does NOT call reorderSections when over is null', async () => {
      const { result } = renderHookResult();
      const { sectionService } = await import('../services/showcase/sectionService');

      await act(async () => {
        await result.current.handleDragEnd({
          active: { id: 'sec-1' },
          over: null,
        } as any);
      });

      expect(sectionService.reorderSections).not.toHaveBeenCalled();
    });

    it('shows error notification when reorder fails', async () => {
      const { result } = renderHookResult();
      const { sectionService } = await import('../services/showcase/sectionService');
      (sectionService.reorderSections as any).mockRejectedValueOnce(new Error('Failed'));

      await act(async () => {
        await result.current.handleDragEnd({
          active: { id: 'sec-1' },
          over: { id: 'sec-2' },
        } as any);
      });

      expect(mockShowNotification).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'error' }),
      );
    });
  });

  // ── handleSelectType ─────────────────────────────────────────────────────

  describe('handleSelectType', () => {
    it('creates a new section with the selected type and section-specific content structure', () => {
      const { result } = renderHookResult();

      act(() => result.current.handleSelectType('hero_fullscreen'));

      const sec = result.current.editingSection!;
      expect(sec).toMatchObject({
        type: 'hero_fullscreen',
        isActive: true,
        order: (sectionsMock.length + 1) * 10, // 30
      });
      // Multilingual fields specific to hero_fullscreen
      expect(sec.content?.title).toEqual({ fr: '', en: '', es: '', ar: '' });
      expect(sec.content?.subtitle).toEqual({ fr: '', en: '', es: '', ar: '' });
      expect(sec.content?.badge).toEqual({ fr: '', en: '', es: '', ar: '' });
      expect(sec.content?.ctaLabel).toEqual({ fr: '', en: '', es: '', ar: '' });
      expect(sec.content?.cta2Label).toEqual({ fr: '', en: '', es: '', ar: '' });
      // Non-multilingual structural links initialized
      expect(sec.content?.ctaLink).toBe('');
      expect(sec.content?.cta2Link).toBe('');
      // Irrelevant fields are NOT present
      expect('body' in (sec.content || {})).toBe(false);
      expect('items' in (sec.content || {})).toBe(false);
    });

    it('creates a values_marquee section with only title in content and default data initialized', () => {
      const { result } = renderHookResult();

      act(() => result.current.handleSelectType('values_marquee'));

      const sec = result.current.editingSection!;
      expect(sec.type).toBe('values_marquee');
      // Only title is multilingual for values_marquee
      expect(sec.content?.title).toEqual({ fr: '', en: '', es: '', ar: '' });
      expect('subtitle' in (sec.content || {})).toBe(false);
      expect('badge' in (sec.content || {})).toBe(false);
      expect('body' in (sec.content || {})).toBe(false);
      expect(sec.content?.items).toEqual([]);
      // Data object initialized
      expect((sec as any).data).toEqual({
        items: [],
        speed: 40,
        direction: 'left',
        pauseOnHover: true,
      });
    });

    it('creates a bento_services section with items: [] and only title/subtitle/badge', () => {
      const { result } = renderHookResult();

      act(() => result.current.handleSelectType('bento_services'));

      const sec = result.current.editingSection!;
      expect(sec.type).toBe('bento_services');
      expect(sec.content?.items).toEqual([]);
      expect(sec.content?.title).toEqual({ fr: '', en: '', es: '', ar: '' });
      expect(sec.content?.subtitle).toEqual({ fr: '', en: '', es: '', ar: '' });
      expect(sec.content?.badge).toEqual({ fr: '', en: '', es: '', ar: '' });
      expect('ctaLabel' in (sec.content || {})).toBe(false);
      expect('body' in (sec.content || {})).toBe(false);
    });

    it('calculates order based on sections length + 1', () => {
      const { result } = renderHookResult([]); // empty sections

      act(() => result.current.handleSelectType('bento_services'));

      expect(result.current.editingSection?.order).toBe(10); // (0 + 1) * 10
    });

    it('sets default layout and effects', () => {
      const { result } = renderHookResult();

      act(() => result.current.handleSelectType('cta_dark'));

      expect(result.current.editingSection).toMatchObject({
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
      });
    });
  });

  // ── handleSaveSection ───────────────────────────────────────────────────

  describe('handleSaveSection', () => {
    it('calls sectionService.saveSection with the section', async () => {
      const { result } = renderHookResult();
      const { sectionService } = await import('../services/showcase/sectionService');

      await act(async () => {
        await result.current.handleSaveSection(sectionsMock[0]);
      });

      expect(sectionService.saveSection).toHaveBeenCalledWith(sectionsMock[0]);
    });

    it('clears editingSection after successful save', async () => {
      const { result } = renderHookResult();

      // Set editing section first
      act(() => result.current.setEditingSection({ id: 'test', type: 'hero_fullscreen' }));
      expect(result.current.editingSection).not.toBeNull();

      // Save it
      await act(async () => {
        await result.current.handleSaveSection(sectionsMock[0]);
      });

      expect(result.current.editingSection).toBeNull();
    });

    it('shows success notification with "updated" for existing sections', async () => {
      const { result } = renderHookResult();

      await act(async () => {
        await result.current.handleSaveSection(sectionsMock[0]); // has id
      });

      expect(mockShowNotification).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Mis à jour avec succès', type: 'success' }),
      );
    });

    it('shows success notification with "created" for new sections', async () => {
      const { result } = renderHookResult();
      const newSection = { ...sectionsMock[0], id: '' as any };

      await act(async () => {
        await result.current.handleSaveSection(newSection);
      });

      expect(mockShowNotification).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Créé avec succès', type: 'success' }),
      );
    });

    it('shows error notification and re-throws on failure', async () => {
      const { result } = renderHookResult();
      const { sectionService } = await import('../services/showcase/sectionService');
      const error = new Error('Save failed');
      (sectionService.saveSection as any).mockRejectedValueOnce(error);

      await expect(
        act(async () => {
          await result.current.handleSaveSection(sectionsMock[0]);
        }),
      ).rejects.toThrow(error);

      expect(mockShowNotification).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'error' }),
      );
    });
  });

  // ── handleDeleteSection ─────────────────────────────────────────────────

  describe('handleDeleteSection', () => {
    it('shows a confirmation dialog before deleting', async () => {
      const { result } = renderHookResult();

      await act(async () => {
        await result.current.handleDeleteSection('sec-1');
      });

      expect(mockShowConfirm).toHaveBeenCalledOnce();
      expect(mockShowConfirm).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Delete',
          confirmLabel: 'Delete',
        }),
      );
    });

    it('calls sectionService.deleteSection when confirmed', async () => {
      const { result } = renderHookResult();
      const { sectionService } = await import('../services/showcase/sectionService');

      // showConfirm calls onConfirm synchronously via the mock
      await act(async () => {
        await result.current.handleDeleteSection('sec-1');
      });

      // Wait for the onConfirm callback to execute
      const confirmOpts = mockShowConfirm.mock.calls[0][0];
      await act(async () => {
        await confirmOpts.onConfirm();
      });

      expect(sectionService.deleteSection).toHaveBeenCalledWith('sec-1');
    });

    it('shows success notification after deletion', async () => {
      const { result } = renderHookResult();

      await act(async () => {
        await result.current.handleDeleteSection('sec-1');
      });

      const confirmOpts = mockShowConfirm.mock.calls[0][0];
      await act(async () => {
        await confirmOpts.onConfirm();
      });

      expect(mockShowNotification).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Supprimé avec succès', type: 'success' }),
      );
    });

    it('shows error notification when delete fails', async () => {
      const { result } = renderHookResult();
      const { sectionService } = await import('../services/showcase/sectionService');
      (sectionService.deleteSection as any).mockRejectedValueOnce(new Error('Failed'));

      await act(async () => {
        await result.current.handleDeleteSection('sec-1');
      });

      const confirmOpts = mockShowConfirm.mock.calls[0][0];
      await act(async () => {
        await confirmOpts.onConfirm();
      });

      expect(mockShowNotification).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'error' }),
      );
    });
  });

  // ── handleDuplicate ────────────────────────────────────────────────────

  describe('handleDuplicate', () => {
    it('sets editingSection with a new UUID and (copie) suffix', () => {
      const { result } = renderHookResult();

      act(() => result.current.handleDuplicate(sectionsMock[0]));

      expect(result.current.editingSection).toMatchObject({
        id: 'new-uuid-123',
        type: 'hero_fullscreen',
        order: 30, // max(10, 20) + 10 = 30
        content: {
          title: {
            fr: 'Hero (copie)', // Only french gets the suffix
            en: 'Hero',          // Other languages keep original
          },
        },
      });
    });

    it('deep clones items to avoid shared references', () => {
      const sectionWithItems: ShowcaseSection = {
        ...sectionsMock[0],
        content: {
          ...sectionsMock[0].content,
          items: [
            {
              title: { fr: 'Item', en: 'Item', es: '', ar: '' },
              description: { fr: 'Desc', en: 'Desc', es: '', ar: '' },
              icon: 'Star',
              order: 10,
            },
          ],
        },
      };

      const { result } = renderHookResult();

      act(() => result.current.handleDuplicate(sectionWithItems));

      const duplicated = result.current.editingSection;
      expect(duplicated?.content?.items).toHaveLength(1);
      // The cloned items should not be the same reference
      expect(duplicated?.content?.items?.[0]).not.toBe(sectionWithItems.content?.items?.[0]);
    });
  });

  // ── handleToggleActive ──────────────────────────────────────────────────

  describe('handleToggleActive', () => {
    it('calls toggleSectionActive with inverted isActive', async () => {
      const { result } = renderHookResult();
      const { sectionService } = await import('../services/showcase/sectionService');

      await act(async () => {
        await result.current.handleToggleActive(sectionsMock[0]); // isActive: true
      });

      expect(sectionService.toggleSectionActive).toHaveBeenCalledWith('sec-1', false);
    });

    it('activates an inactive section', async () => {
      const { result } = renderHookResult();
      const { sectionService } = await import('../services/showcase/sectionService');

      await act(async () => {
        await result.current.handleToggleActive(sectionsMock[1]); // isActive: false
      });

      expect(sectionService.toggleSectionActive).toHaveBeenCalledWith('sec-2', true);
    });

    it('shows "activated" notification for activation', async () => {
      const { result } = renderHookResult();

      await act(async () => {
        await result.current.handleToggleActive(sectionsMock[1]); // inactive → activate
      });

      expect(mockShowNotification).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Section activée', type: 'success' }),
      );
    });

    it('shows "deactivated" notification for deactivation', async () => {
      const { result } = renderHookResult();

      await act(async () => {
        await result.current.handleToggleActive(sectionsMock[0]); // active → deactivate
      });

      expect(mockShowNotification).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Section désactivée', type: 'success' }),
      );
    });

    it('shows error notification on failure', async () => {
      const { result } = renderHookResult();
      const { sectionService } = await import('../services/showcase/sectionService');
      (sectionService.toggleSectionActive as any).mockRejectedValueOnce(new Error('Failed'));

      await act(async () => {
        await result.current.handleToggleActive(sectionsMock[0]);
      });

      expect(mockShowNotification).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'error' }),
      );
    });
  });

  // ── handlePublishAll ───────────────────────────────────────────────────

  describe('handlePublishAll', () => {
    it('calls saveAllSections with all sections', async () => {
      const { result } = renderHookResult();
      const { sectionService } = await import('../services/showcase/sectionService');

      await act(async () => {
        await result.current.handlePublishAll(sectionsMock);
      });

      expect(sectionService.saveAllSections).toHaveBeenCalledWith(sectionsMock);
    });

    it('shows success notification after publishing', async () => {
      const { result } = renderHookResult();

      await act(async () => {
        await result.current.handlePublishAll(sectionsMock);
      });

      expect(mockShowNotification).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'success' }),
      );
    });

    it('validates that all sections have an id before publishing', async () => {
      const { result } = renderHookResult();
      const { sectionService } = await import('../services/showcase/sectionService');
      const invalidSections = [
        sectionsMock[0],
        { ...sectionsMock[1], id: '' as any }, // no id
      ];

      await act(async () => {
        await result.current.handlePublishAll(invalidSections);
      });

      // saveAllSections should NOT be called because validation fails
      expect(sectionService.saveAllSections).not.toHaveBeenCalled();
      expect(mockShowNotification).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'error' }),
      );
    });

    it('shows error notification when publish fails', async () => {
      const { result } = renderHookResult();
      const { sectionService } = await import('../services/showcase/sectionService');
      (sectionService.saveAllSections as any).mockRejectedValueOnce(new Error('Failed'));

      await act(async () => {
        try {
          await result.current.handlePublishAll(sectionsMock);
        } catch {
          // expected
        }
      });

      expect(mockShowNotification).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'error' }),
      );
    });

    it('re-throws the error when publish fails', async () => {
      const { result } = renderHookResult();
      const { sectionService } = await import('../services/showcase/sectionService');
      const error = new Error('Publish failed');
      (sectionService.saveAllSections as any).mockRejectedValueOnce(error);

      await expect(
        act(async () => {
          await result.current.handlePublishAll(sectionsMock);
        }),
      ).rejects.toThrow(error);
    });
  });
});