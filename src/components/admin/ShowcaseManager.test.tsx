import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ShowcaseManager } from './showcase/ShowcaseManager';

// ─── Sample Data ─────────────────────────────────────────────────────────────

const sectionsMock = [
  {
    id: 'sec-1',
    type: 'hero_fullscreen' as const,
    order: 10,
    isActive: true,
    visibility: 'all' as const,
    content: {
      title: { fr: 'Bienvenue au Centre Équestre', en: 'Welcome', es: '', ar: '' },
      subtitle: { fr: 'Sous-titre', en: '', es: '', ar: '' },
    },
    layout: {
      bgType: 'dark' as const,
      alignment: 'center' as const,
      containerWidth: 'full' as const,
      spacing: 'large' as const,
    },
    effects: {
      scrollAnimation: 'fade' as const,
      hoverEffect: 'none' as const,
      duration: 1200,
      parallaxSpeed: 0.3,
    },
    media: {
      type: 'image' as const,
      url: '/images/hero.jpg',
      overlay: true,
      overlayOpacity: 0.5,
    },
    metadata: { createdAt: { seconds: 1, nanoseconds: 0 } as any, updatedAt: { seconds: 2, nanoseconds: 0 } as any, author: 'admin' },
  },
  {
    id: 'sec-2',
    type: 'heritage_split' as const,
    order: 20,
    isActive: false,
    visibility: 'all' as const,
    content: {
      title: { fr: 'Notre Héritage', en: 'Our Heritage', es: '', ar: '' },
      body: { fr: 'Description', en: '', es: '', ar: '' },
    },
    layout: {
      bgType: 'light' as const,
      alignment: 'left' as const,
      containerWidth: 'standard' as const,
      spacing: 'large' as const,
      imagePosition: 'right' as const,
    },
    effects: {
      scrollAnimation: 'slide' as const,
      hoverEffect: 'none' as const,
      duration: 800,
    },
    metadata: { createdAt: { seconds: 3, nanoseconds: 0 } as any, updatedAt: { seconds: 4, nanoseconds: 0 } as any, author: 'admin' },
  },
];

// ─── Mocks ───────────────────────────────────────────────────────────────────

// Mock react-i18next with namespace support
vi.mock('react-i18next', () => ({
  useTranslation: (ns?: string | string[]) => {
    const currentNs = Array.isArray(ns) ? ns[0] : ns || 'common';
    return {
      t: (key: string, options?: any) => {
        const translations: Record<string, any> = {
          showcase: {
            admin: {
              vitrine: {
                title: 'Gestion de la Vitrine',
                subtitle: 'Organisez les sections de votre page d\'accueil',
                loadingSections: 'Chargement des sections...',
                viewList: 'Liste',
                viewMockup: 'Mockup',
                addSection: 'Ajouter une section',
                emptyStateTitle: 'Aucune section',
                emptyStateDesc: 'Ajoutez votre première section pour commencer',
                publishAll: 'Publier tout',
                publishing: 'Publication…',
                statusActive: 'Actif',
                statusInactive: 'Inactif',
                sectionLabel: 'Section',
                selectType: 'Choisir un type',
                typeHeroFullscreen: 'Hero Plein Écran',
                descHero: 'Section d\'accueil avec image',
                typeHeritageSplit: 'Héritage Divisé',
                descHeritage: 'Notre histoire',
                typeValuesMarquee: 'Défilement Valeurs',
                descValues: 'Valeurs du centre',
                typeBentoServices: 'Services Bento',
                descBento: 'Grille de services',
                typeMasonryGallery: 'Galerie Masonry',
                descGallery: 'Galerie d\'images',
                typePricingTiers: 'Niveaux de Tarifs',
                descPricing: 'Tableau des prix',
                typeTestimonialCarousel: 'Carrousel Témoignages',
                descTestimonials: 'Avis clients',
                typeCtaDark: 'CTA Sombre',
                descCTA: 'Appel à l\'action',
                typeFooterModular: 'Pied de Page Modulaire',
                descFooter: 'Footer personnalisé',
                typeNewsSection: 'Section Actualités',
                descNews: 'Dernières nouvelles',
                mockupTitle: 'Aperçu des sections',
                actionEdit: 'Modifier',
                actionDuplicate: 'Dupliquer',
                actionDelete: 'Supprimer',
                statusHiddenOverlay: 'Masquée',
              },
            },
          },
          common: {
            cancel: 'Annuler',
            save: 'Enregistrer',
          },
        };

        // Handle namespace:prefix format (e.g. 'admin:vitrine.loadingSections')
        if (key.includes(':')) {
          const [ns, actualKey] = key.split(':');
          // For keys like 'admin:vitrine.loadingSections', look in translations.showcase.admin.vitrine...
          const dict = translations.showcase || {};
          const parts = [ns, ...actualKey.split('.')];
          let current: any = dict;
          for (const part of parts) {
            if (current && typeof current === 'object' && part in current) {
              current = current[part];
            } else {
              return options?.defaultValue || key;
            }
          }
          return typeof current === 'string' ? current : (options?.defaultValue || key);
        }

        const dict = currentNs === 'showcase' ? translations.showcase : translations.common;
        const parts = key.split('.');
        let current: any = dict;
        for (const part of parts) {
          if (current && typeof current === 'object' && part in current) {
            current = current[part];
          } else {
            return options?.defaultValue || key;
          }
        }
        return typeof current === 'string' ? current : (options?.defaultValue || key);
      },
      i18n: { language: 'fr', changeLanguage: vi.fn() },
    };
  },
}));

// Track DndContext onDragEnd for programmatic testing
let mockOnDragEnd: ((event: any) => void) | null = null;

// Mock motion (AnimatePresence renders children directly, motion.div renders as div)
vi.mock('motion/react', () => ({
  AnimatePresence: ({ children }: any) => children,
  motion: {
    div: ({ children, ...props }: any) => {
      const { initial, animate, exit, ...clean } = props;
      return <div {...clean}>{children}</div>;
    },
  },
}));

// Mock @dnd-kit/core to capture onDragEnd
vi.mock('@dnd-kit/core', () => ({
  DndContext: ({ children, onDragEnd, sensors, collisionDetection }: any) => {
    mockOnDragEnd = onDragEnd;
    return <div data-testid="dnd-context">{children}</div>;
  },
  PointerSensor: vi.fn(() => ({})),
  KeyboardSensor: vi.fn(() => ({})),
  useSensor: vi.fn((s: any) => s),
  useSensors: vi.fn((...s: any[]) => s),
  closestCenter: vi.fn(),
}));

// Mock @dnd-kit/sortable
vi.mock('@dnd-kit/sortable', () => ({
  SortableContext: ({ children }: any) => <div>{children}</div>,
  sortableKeyboardCoordinates: vi.fn(),
  verticalListSortingStrategy: vi.fn(() => {}),
  arrayMove: vi.fn((arr: any[], oldIdx: number, newIdx: number) => {
    const result = [...arr];
    const [moved] = result.splice(oldIdx, 1);
    result.splice(newIdx, 0, moved);
    return result;
  }),
  useSortable: vi.fn(() => ({
    attributes: {},
    listeners: {},
    setNodeRef: vi.fn(),
    transform: null,
    transition: null,
    isDragging: false,
  })),
}));

// Mock lucide-react icons as simple spans
vi.mock('lucide-react', () => {
  const createIcon = (name: string) => {
    const Icon = ({ className, ...props }: any) => {
      const { size, ...rest } = props;
      return <span data-icon={name} className={className} {...rest} />;
    };
    return Icon;
  };

  const icons = [
    'Layout', 'Layers', 'ImageIcon', 'Sparkles', 'MousePointer2',
    'List', 'ListOrdered', 'Newspaper', 'Plus', 'Upload', 'Loader2',
    'Zap', 'RefreshCw',
    'GripVertical', 'MoreVertical', 'X', 'Image', 'Video', 'Grid3X3',
    'Eye', 'EyeOff', 'Save', 'Trash2', 'Edit2', 'Copy', 'Check',
  ];

  const iconMap: Record<string, any> = {};
  icons.forEach(name => { iconMap[name] = createIcon(name); });

  return iconMap;
});

// Mock ShowcaseContext
let mockShowcaseState = {
  rawSections: [] as any[],
  setRawSections: vi.fn(),
  loading: true,
  error: null as Error | null,
  dir: 'ltr' as const,
  sections: [],
};

vi.mock('../../context/ShowcaseContext', () => ({
  useShowcase: () => mockShowcaseState,
}));

// Mock NotificationContext — path from src/components/admin/ → src/context/
const mockShowNotification = vi.fn();
const mockShowConfirm = vi.fn((opts: any) => {
  // Invoke onConfirm synchronously to simulate user confirmation
  if (opts?.onConfirm) setImmediate(() => opts.onConfirm());
});

vi.mock('../../context/NotificationContext', () => ({
  useNotifications: () => ({
    showNotification: mockShowNotification,
    showAlert: vi.fn(),
    showConfirm: mockShowConfirm,
  }),
}));

// Mock sectionService used by the hook — path from src/components/admin/ → src/services/
vi.mock('../../services/showcase/sectionService', () => ({
  sectionService: {
    reorderSections: vi.fn().mockResolvedValue(undefined),
    saveSection: vi.fn().mockResolvedValue({}),
    deleteSection: vi.fn().mockResolvedValue(undefined),
    toggleSectionActive: vi.fn().mockResolvedValue(undefined),
    saveAllSections: vi.fn().mockResolvedValue(undefined),
  },
}));

// Mock child components
vi.mock('./showcase/SectionEditor', () => ({
  SectionEditor: ({ onSave, onCancel }: any) => (
    <div data-testid="section-editor">
      <button data-testid="editor-save" onClick={() => onSave({ id: 'new', type: 'hero_fullscreen' })}>
        Save
      </button>
      <button data-testid="editor-cancel" onClick={onCancel}>
        Cancel
      </button>
    </div>
  ),
}));

vi.mock('./showcase/manager/SortableSectionItem', () => ({
  SortableSectionItem: ({ section, onEdit, onToggleActive }: any) => (
    <div data-testid={`sortable-section-${section.id}`} data-active={section.isActive}>
      <span data-testid="section-title">
        {typeof section.content?.title === 'object' ? section.content.title.fr : section.content?.title}
      </span>
      <button data-testid={`edit-${section.id}`} onClick={() => onEdit(section)}>
        Modifier
      </button>
      <button data-testid={`toggle-${section.id}`} onClick={() => onToggleActive(section)}>
        Toggle
      </button>
    </div>
  ),
}));

vi.mock('./showcase/manager/SectionMockupItem', () => ({
  SectionMockupItem: ({ section, onEdit, onDelete, onDuplicate }: any) => (
    <div data-testid={`mockup-section-${section.id}`} data-active={section.isActive}>
      <span>{typeof section.content?.title === 'object' ? section.content.title.fr : section.content?.title}</span>
      <button data-testid={`mockup-edit-${section.id}`} onClick={() => onEdit(section)}>
        Éditer
      </button>
      <button data-testid={`mockup-delete-${section.id}`} onClick={() => onDelete(section.id)}>
        Supprimer
      </button>
      <button data-testid={`mockup-duplicate-${section.id}`} onClick={() => onDuplicate(section)}>
        Dupliquer
      </button>
    </div>
  ),
}));

vi.mock('./showcase/manager/SectionTypeModal', () => ({
  SectionTypeModal: ({ isOpen, onSelect, onClose }: any) => {
    if (!isOpen) return null;
    return (
      <div data-testid="section-type-modal">
        <button data-testid="select-hero" onClick={() => onSelect('hero_fullscreen')}>
          Hero Plein Écran
        </button>
        <button data-testid="modal-close" onClick={onClose}>
          Fermer
        </button>
      </div>
    );
  },
}));

// ─── Helpers ─────────────────────────────────────────────────────────────────

const renderShowcase = () => render(<ShowcaseManager />);

const setShowcaseData = (overrides: Partial<typeof mockShowcaseState>) => {
  Object.assign(mockShowcaseState, overrides);
};

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('ShowcaseManager — integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockShowcaseState = {
      rawSections: [],
      setRawSections: vi.fn(),
      loading: true,
      error: null,
      dir: 'ltr',
      sections: [],
    };
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // ── Loading state ───────────────────────────────────────────────────────

  describe('Loading state', () => {
    it('shows a loading indicator when sections are loading', () => {
      renderShowcase();
      expect(screen.getByText('Chargement des sections...')).toBeTruthy();
    });
  });

  // ── Error state ─────────────────────────────────────────────────────────

  describe('Error state', () => {
    it('shows the error message when Firestore snapshot fails', () => {
      setShowcaseData({ loading: false, error: new Error('Permission denied') });
      renderShowcase();
      expect(screen.getByText(/Permission denied/)).toBeTruthy();
    });
  });

  // ── Empty state ─────────────────────────────────────────────────────────

  describe('Empty state', () => {
    it('shows empty state when no sections exist', () => {
      setShowcaseData({ loading: false, rawSections: [] });
      renderShowcase();
      expect(screen.getByText('Aucune section')).toBeTruthy();
      expect(screen.getByText('Ajoutez votre première section pour commencer')).toBeTruthy();
    });

    it('contains an add-section button in empty state', () => {
      setShowcaseData({ loading: false, rawSections: [] });
      renderShowcase();
      const addButtons = screen.getAllByText('Ajouter une section');
      expect(addButtons.length).toBeGreaterThanOrEqual(1);
    });

    it('opens the type modal when clicking add in empty state', () => {
      setShowcaseData({ loading: false, rawSections: [] });
      renderShowcase();
      fireEvent.click(screen.getAllByText('Ajouter une section')[0]);
      expect(screen.getByTestId('section-type-modal')).toBeTruthy();
    });
  });

  // ── Sections list ───────────────────────────────────────────────────────

  describe('Sections list', () => {
    it('renders all sections from context after loading', () => {
      setShowcaseData({ loading: false, rawSections: sectionsMock });
      renderShowcase();
      expect(screen.getByTestId('sortable-section-sec-1')).toBeTruthy();
      expect(screen.getByTestId('sortable-section-sec-2')).toBeTruthy();
    });

    it('displays section titles', () => {
      setShowcaseData({ loading: false, rawSections: sectionsMock });
      renderShowcase();
      expect(screen.getByText('Bienvenue au Centre Équestre')).toBeTruthy();
      expect(screen.getByText('Notre Héritage')).toBeTruthy();
    });

    it('shows active/inactive status correctly', () => {
      setShowcaseData({ loading: false, rawSections: sectionsMock });
      renderShowcase();
      const sections = screen.getAllByTestId(/sortable-section-sec-/);
      expect(sections).toHaveLength(2);
      expect(sections[0].getAttribute('data-active')).toBe('true');
      expect(sections[1].getAttribute('data-active')).toBe('false');
    });
  });

  // ── View mode toggle ────────────────────────────────────────────────────

  describe('View mode toggle', () => {
    it('renders in list view by default', () => {
      setShowcaseData({ loading: false, rawSections: sectionsMock });
      renderShowcase();
      expect(screen.getByTestId('sortable-section-sec-1')).toBeTruthy();
      expect(screen.queryByTestId('mockup-section-sec-1')).toBeNull();
    });

    it('switches to mockup view when clicking Mockup', () => {
      setShowcaseData({ loading: false, rawSections: sectionsMock });
      renderShowcase();
      fireEvent.click(screen.getByText('Mockup'));
      expect(screen.getByTestId('mockup-section-sec-1')).toBeTruthy();
      expect(screen.getByTestId('mockup-section-sec-2')).toBeTruthy();
      expect(screen.queryByTestId('sortable-section-sec-1')).toBeNull();
    });

    it('switches back to list view from mockup', () => {
      setShowcaseData({ loading: false, rawSections: sectionsMock });
      renderShowcase();
      fireEvent.click(screen.getByText('Mockup'));
      expect(screen.getByTestId('mockup-section-sec-1')).toBeTruthy();
      fireEvent.click(screen.getByText('Liste'));
      expect(screen.getByTestId('sortable-section-sec-1')).toBeTruthy();
      expect(screen.queryByTestId('mockup-section-sec-1')).toBeNull();
    });
  });

  // ── Add section flow ────────────────────────────────────────────────────

  describe('Add section flow', () => {
    it('opens the type modal when clicking "Ajouter une section" in header', () => {
      setShowcaseData({ loading: false, rawSections: sectionsMock });
      renderShowcase();
      fireEvent.click(screen.getByText('Ajouter une section'));
      expect(screen.getByTestId('section-type-modal')).toBeTruthy();
    });

    it('opens SectionEditor after selecting a section type', () => {
      setShowcaseData({ loading: false, rawSections: sectionsMock });
      renderShowcase();
      fireEvent.click(screen.getByText('Ajouter une section'));
      fireEvent.click(screen.getByTestId('select-hero'));
      expect(screen.getByTestId('section-editor')).toBeTruthy();
    });

    it('closes the type modal when clicking close', () => {
      setShowcaseData({ loading: false, rawSections: sectionsMock });
      renderShowcase();
      fireEvent.click(screen.getByText('Ajouter une section'));
      expect(screen.getByTestId('section-type-modal')).toBeTruthy();
      fireEvent.click(screen.getByTestId('modal-close'));
      expect(screen.queryByTestId('section-type-modal')).toBeNull();
    });

    it('closes SectionEditor when clicking cancel', () => {
      setShowcaseData({ loading: false, rawSections: sectionsMock });
      renderShowcase();
      fireEvent.click(screen.getByText('Ajouter une section'));
      fireEvent.click(screen.getByTestId('select-hero'));
      expect(screen.getByTestId('section-editor')).toBeTruthy();
      fireEvent.click(screen.getByTestId('editor-cancel'));
      expect(screen.queryByTestId('section-editor')).toBeNull();
    });
  });

  // ── Delete section flow ─────────────────────────────────────────────────

  describe('Delete section flow', () => {
    it('calls sectionService.deleteSection when deleting from mockup view', async () => {
      const { sectionService } = await import('../../services/showcase/sectionService');

      setShowcaseData({ loading: false, rawSections: sectionsMock });
      renderShowcase();

      // Switch to mockup view
      fireEvent.click(screen.getByText('Mockup'));
      expect(screen.getByTestId('mockup-section-sec-1')).toBeTruthy();

      // Click delete
      fireEvent.click(screen.getByTestId('mockup-delete-sec-1'));

      await waitFor(() => {
        expect(sectionService.deleteSection).toHaveBeenCalledWith('sec-1');
      });
    });

    it('deletes the correct section when clicking delete on another section', async () => {
      const { sectionService } = await import('../../services/showcase/sectionService');

      setShowcaseData({ loading: false, rawSections: sectionsMock });
      renderShowcase();

      // Switch to mockup view
      fireEvent.click(screen.getByText('Mockup'));

      // Delete second section
      fireEvent.click(screen.getByTestId('mockup-delete-sec-2'));

      await waitFor(() => {
        expect(sectionService.deleteSection).toHaveBeenCalledWith('sec-2');
      });
    });
  });

  // ── Drag & Drop reordering ──────────────────────────────────────────────

  describe('Drag & Drop reordering', () => {
    it('calls reorderSections when a drag ends over a different position', async () => {
      const { sectionService } = await import('../../services/showcase/sectionService');

      setShowcaseData({ loading: false, rawSections: sectionsMock });
      renderShowcase();

      // Simulate drag end: move sec-1 (index 0) over sec-2 (index 1)
      expect(mockOnDragEnd).not.toBeNull();
      mockOnDragEnd!({ active: { id: 'sec-1' }, over: { id: 'sec-2' } });

      await waitFor(() => {
        expect(sectionService.reorderSections).toHaveBeenCalled();
      });
    });

    it('does NOT call reorderSections when dragging onto the same position', async () => {
      const { sectionService } = await import('../../services/showcase/sectionService');

      setShowcaseData({ loading: false, rawSections: sectionsMock });
      renderShowcase();

      // Simulate drag end: same position (no over target means no change)
      mockOnDragEnd!({ active: { id: 'sec-1' }, over: null });

      // Give the async operation a moment — should not call reorderSections
      await new Promise(r => setTimeout(r, 100));
      expect(sectionService.reorderSections).not.toHaveBeenCalled();
    });
  });

  // ── Toggle active/inactive ──────────────────────────────────────────────

  describe('Toggle active state', () => {
    it('calls toggleSectionActive when clicking toggle in list view', async () => {
      const { sectionService } = await import('../../services/showcase/sectionService');

      setShowcaseData({ loading: false, rawSections: sectionsMock });
      renderShowcase();

      // Toggle active section
      fireEvent.click(screen.getByTestId('toggle-sec-1'));

      await waitFor(() => {
        expect(sectionService.toggleSectionActive).toHaveBeenCalledWith(
          'sec-1',
          false, // was active → becomes inactive
        );
      });
    });

    it('calls toggleSectionActive when toggling an inactive section', async () => {
      const { sectionService } = await import('../../services/showcase/sectionService');

      setShowcaseData({ loading: false, rawSections: sectionsMock });
      renderShowcase();

      // Toggle inactive section
      fireEvent.click(screen.getByTestId('toggle-sec-2'));

      await waitFor(() => {
        expect(sectionService.toggleSectionActive).toHaveBeenCalledWith(
          'sec-2',
          true, // was inactive → becomes active
        );
      });
    });

    it('shows a success notification after toggling', async () => {
      setShowcaseData({ loading: false, rawSections: sectionsMock });
      renderShowcase();

      fireEvent.click(screen.getByTestId('toggle-sec-1'));

      await waitFor(() => {
        expect(mockShowNotification).toHaveBeenCalledWith(
          expect.objectContaining({ type: 'success' }),
        );
      });
    });
  });

  // ── Publish All button ──────────────────────────────────────────────────

  describe('Publish All button', () => {
    it('shows "Publier tout" button when sections exist', () => {
      setShowcaseData({ loading: false, rawSections: sectionsMock });
      renderShowcase();
      expect(screen.getByText('Publier tout')).toBeTruthy();
    });

    it('does not show "Publier tout" when no sections', () => {
      setShowcaseData({ loading: false, rawSections: [] });
      renderShowcase();
      expect(screen.queryByText('Publier tout')).toBeNull();
    });

    it('calls saveAllSections with all sections when clicked', async () => {
      const { sectionService } = await import('../../services/showcase/sectionService');

      setShowcaseData({ loading: false, rawSections: sectionsMock });
      renderShowcase();

      fireEvent.click(screen.getByText('Publier tout'));

      await waitFor(() => {
        expect(sectionService.saveAllSections).toHaveBeenCalledWith(
          expect.arrayContaining([
            expect.objectContaining({ id: 'sec-1' }),
            expect.objectContaining({ id: 'sec-2' }),
          ]),
        );
      });
    });

    it('shows a success notification after publishing', async () => {
      setShowcaseData({ loading: false, rawSections: sectionsMock });
      renderShowcase();

      fireEvent.click(screen.getByText('Publier tout'));

      await waitFor(() => {
        expect(mockShowNotification).toHaveBeenCalledWith(
          expect.objectContaining({ type: 'success' }),
        );
      });
    });
  });
});
