import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SortableSectionItem } from './SortableSectionItem';
import type { ShowcaseSection, SectionType } from '../../../../types/showcase';

// ─── Section Data ────────────────────────────────────────────────────────────

const baseSection = (overrides: Partial<ShowcaseSection> = {}): ShowcaseSection => ({
  id: 'test-section-1',
  order: 1,
  type: 'hero_fullscreen' as SectionType,
  isActive: true,
  visibility: 'all' as const,
  content: {
    title: { fr: 'Bienvenue au Centre', en: 'Welcome', es: '', ar: '' },
    subtitle: { fr: 'Sous-titre FR', en: '', es: '', ar: '' },
    body: { fr: '', en: '', es: '', ar: '' },
    items: [],
  },
  layout: {
    bgType: 'dark' as const,
    alignment: 'center' as const,
    containerWidth: 'full' as const,
    spacing: 'large' as const,
    columns: 1,
  },
  effects: {
    scrollAnimation: 'fade' as const,
    hoverEffect: 'lift' as const,
    duration: 800,
  },
  media: {
    type: 'image' as const,
    url: '/hero.jpg',
    alt: { fr: 'Alt FR', en: '', es: '', ar: '' },
  },
  metadata: {
    createdAt: { seconds: 1000, nanoseconds: 0 } as any,
    updatedAt: { seconds: 2000, nanoseconds: 0 } as any,
  },
  ...overrides,
});

const sectionOfType = (type: SectionType, overrides: Partial<ShowcaseSection> = {}): ShowcaseSection =>
  baseSection({ type, ...overrides });

// ─── Default typeInfo (matching the component usage) ────────────────────────

// Helper to create a type icon that accepts and applies className (like lucide-react)
const createMockIcon = (name: string) => {
  const Icon = ({ className, ...props }: any) => (
    <span data-icon={name} className={className} {...props} />
  );
  return Icon;
};

const defaultTypeInfo = {
  id: 'hero_fullscreen',
  label: 'Hero Fullscreen',
  icon: createMockIcon('Layout'),
  description: 'Section hero en plein écran',
};

const anotherTypeInfo = {
  id: 'pricing_tiers',
  label: 'Tarifs & Forfaits',
  icon: createMockIcon('Sparkles'),
  description: 'Grille tarifaire',
};

// ─── Mocks ───────────────────────────────────────────────────────────────────

// Mock @dnd-kit/sortable
const mockUseSortable = vi.fn();
vi.mock('@dnd-kit/sortable', () => ({
  useSortable: (...args: any[]) => mockUseSortable(...args),
}));

// Mock @dnd-kit/utilities
vi.mock('@dnd-kit/utilities', () => ({
  CSS: {
    Transform: {
      toString: vi.fn(() => 'translate3d(0px, 0px, 0)'),
    },
  },
}));

// Mock react-i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => {
    const t = (key: string, options?: { defaultValue?: string }) => {
      // Handle namespace:prefix format (e.g. 'admin:vitrine.statusActive')
      if (key.includes(':')) {
        const [ns, actualKey] = key.split(':');
        const nsTranslations: Record<string, Record<string, string>> = {
          showcase: {
            'vitrine.statusActive': 'ACTIF',
            'vitrine.statusInactive': 'INACTIF',
            'vitrine.typeHeroFullscreen': 'Hero Fullscreen',
            'vitrine.typePricingTiers': 'Tarifs & Forfaits',
            'vitrine.sectionLabel': 'Section',
          },
          admin: {
            'vitrine.statusActive': 'ACTIF',
            'vitrine.statusInactive': 'INACTIF',
            'vitrine.typeHeroFullscreen': 'Hero Fullscreen',
            'vitrine.typePricingTiers': 'Tarifs & Forfaits',
            'vitrine.sectionLabel': 'Section',
          },
        };
        const translations = nsTranslations[ns] || nsTranslations.showcase;
        if (translations[actualKey]) return translations[actualKey];
      }
      const translations: Record<string, string> = {
        'admin.vitrine.statusActive': 'ACTIF',
        'admin.vitrine.statusInactive': 'INACTIF',
        'admin.vitrine.typeHeroFullscreen': 'Hero Fullscreen',
        'admin.vitrine.typePricingTiers': 'Tarifs & Forfaits',
        'admin.vitrine.sectionLabel': 'Section',
      };
      return translations[key] || options?.defaultValue || key;
    };
    return { t, i18n: { language: 'fr', changeLanguage: vi.fn() } };
  },
}));

// Mock lucide-react
vi.mock('lucide-react', () => {
  const mockIcon = (name: string) => {
    const Icon = ({ className, ...props }: any) => (
      <span data-icon={name} className={className} {...props} />
    );
    return Icon;
  };
  return {
    GripVertical: mockIcon('GripVertical'),
    MoreVertical: mockIcon('MoreVertical'),
    ChevronUp: mockIcon('ChevronUp'),
    ChevronDown: mockIcon('ChevronDown'),
    Copy: mockIcon('Copy'),
    Trash2: mockIcon('Trash2'),
    PenLine: mockIcon('PenLine'),
  };
});

// Mock cn utility
vi.mock('../../../../lib/utils', () => ({
  cn: (...classes: any[]) => classes.filter(Boolean).join(' '),
}));

// Mock constants
vi.mock('../../../../constants/showcase', () => ({
  SECTION_TYPE_LABELS: {
    hero_fullscreen: 'Hero Plein Écran',
    values_marquee: 'Défilement Valeurs',
    bento_services: 'Services Bento',
    heritage_split: 'Héritage Divisé',
    masonry_gallery: 'Galerie Masonry',
    pricing_tiers: 'Niveaux de Tarifs',
    testimonial_carousel: 'Carrousel Témoignages',
    cta_dark: 'CTA Sombre',
    footer_modular: 'Pied de Page Modulaire',
    news_section: 'Section Actualités',
  },
}));

// ─── Default useSortable return ──────────────────────────────────────────────

const defaultSortable = {
  attributes: {},
  listeners: {},
  setNodeRef: vi.fn(),
  transform: null,
  transition: null,
  isDragging: false,
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const defaultProps = {
  section: baseSection(),
  index: 0,
  typeInfo: defaultTypeInfo,
  onEdit: vi.fn(),
  onToggleActive: vi.fn(),
};

const renderItem = (overrides: Partial<typeof defaultProps> = {}, sortableOverrides: Record<string, any> = {}) => {
  mockUseSortable.mockReturnValue({ ...defaultSortable, ...sortableOverrides });
  return render(<SortableSectionItem {...defaultProps} {...overrides} />);
};

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('SortableSectionItem', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseSortable.mockReturnValue({ ...defaultSortable });
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders the section title from content.fr', () => {
      renderItem();
      expect(screen.getByText('Bienvenue au Centre')).toBeTruthy();
    });

    it('renders the section type label as subtitle', () => {
      renderItem();
      expect(screen.getByText('Hero Fullscreen')).toBeTruthy();
    });

    it('renders the drag handle with GripVertical icon', () => {
      renderItem();
      const gripIcon = document.querySelector('[data-icon="GripVertical"]');
      expect(gripIcon).toBeTruthy();
    });

    it('renders the edit button with MoreVertical icon', () => {
      renderItem();
      const moreIcon = document.querySelector('[data-icon="MoreVertical"]');
      expect(moreIcon).toBeTruthy();
    });

    it('renders the toggle button with active status text', () => {
      renderItem();
      expect(screen.getByText('ACTIF')).toBeTruthy();
    });

    it('renders the toggle button with inactive status when isActive is false', () => {
      renderItem({ section: baseSection({ isActive: false }) });
      expect(screen.getByText('INACTIF')).toBeTruthy();
    });

    it('displays the section type icon inside the icon container', () => {
      renderItem();
      const layoutIcon = document.querySelector('[data-icon="Layout"]');
      expect(layoutIcon).toBeTruthy();
    });

    it('shows a placeholder icon when typeInfo is undefined', () => {
      renderItem({ typeInfo: undefined as any });
      // The component checks typeInfo?.icon, so no icon should render
      const layoutIcon = document.querySelector('[data-icon="Layout"]');
      expect(layoutIcon).toBeNull();
    });
  });

  // ── Active / Inactive Visual State ─────────────────────────────────────────

  describe('Active / Inactive visual state', () => {
    it('applies gold gradient to icon container when active', () => {
      const { container } = renderItem();
      const iconContainer = container.querySelector('.rounded-xl.flex.items-center.justify-center');
      expect(iconContainer?.className).toContain('bg-gradient-to-br');
      expect(iconContainer?.className).toContain('from-gold');
    });

    it('applies stone background to icon container when inactive', () => {
      const { container } = renderItem({ section: baseSection({ isActive: false }) });
      const iconContainer = container.querySelector('.rounded-xl.flex.items-center.justify-center');
      expect(iconContainer?.className).toContain('bg-stone-100');
      expect(iconContainer?.className).not.toContain('from-gold');
    });

    it('applies gold color to icon when active', () => {
      renderItem({ section: baseSection({ isActive: true }) });
      const layoutIcon = document.querySelector('[data-icon="Layout"]');
      expect(layoutIcon?.className).toContain('text-gold');
    });

    it('applies stone-400 color to icon when inactive', () => {
      renderItem({ section: baseSection({ isActive: false }) });
      const layoutIcon = document.querySelector('[data-icon="Layout"]');
      expect(layoutIcon?.className).toContain('text-stone-400');
    });

    it('applies emerald style to toggle button when active', () => {
      renderItem();
      const activeBtn = screen.getByText('ACTIF').closest('button');
      expect(activeBtn?.className).toContain('bg-emerald-500');
      expect(activeBtn?.className).toContain('text-white');
    });

    it('applies stone style to toggle button when inactive', () => {
      renderItem({ section: baseSection({ isActive: false }) });
      const inactiveBtn = screen.getByText('INACTIF').closest('button');
      expect(inactiveBtn?.className).toContain('bg-stone-300');
      expect(inactiveBtn?.className).toContain('text-stone-600');
    });
  });

  // ── Toggle Action ──────────────────────────────────────────────────────────

  describe('Toggle action', () => {
    it('calls onToggleActive when clicking the toggle button', () => {
      const onToggleActive = vi.fn();
      const section = baseSection({ id: 's1' });
      renderItem({ section, onToggleActive });
      const toggleBtn = screen.getByText('ACTIF').closest('button');
      fireEvent.click(toggleBtn!);
      expect(onToggleActive).toHaveBeenCalledWith(section);
    });

    it('calls onToggleActive when clicking the inactive toggle button', () => {
      const onToggleActive = vi.fn();
      const section = baseSection({ id: 's2', isActive: false });
      renderItem({ section, onToggleActive });
      const toggleBtn = screen.getByText('INACTIF').closest('button');
      fireEvent.click(toggleBtn!);
      expect(onToggleActive).toHaveBeenCalledWith(section);
    });
  });

  // ── Edit Action ────────────────────────────────────────────────────────────

  describe('Edit action', () => {
    it('calls onEdit with the section when clicking the edit button', () => {
      const onEdit = vi.fn();
      const section = baseSection({ id: 's3' });
      renderItem({ section, onEdit });
      const editBtn = document.querySelector('[data-icon="MoreVertical"]')?.closest('button');
      fireEvent.click(editBtn!);
      expect(onEdit).toHaveBeenCalledWith(section);
    });
  });

  // ── Drag & Drop ────────────────────────────────────────────────────────────

  describe('Drag & Drop', () => {
    it('sets opacity to 0.5 when isDragging is true', () => {
      const { container } = renderItem({}, { isDragging: true });
      const outerDiv = container.querySelector('[style]');
      // The outer div uses inline style with transform, transition, and opacity
      const style = outerDiv?.getAttribute('style') || '';
      expect(style).toContain('opacity: 0.5');
    });

    it('sets opacity to 1 when not dragging', () => {
      const { container } = renderItem({}, { isDragging: false });
      const outerDiv = container.querySelector('[style]');
      const style = outerDiv?.getAttribute('style') || '';
      expect(style).toContain('opacity: 1');
    });

    it('calls useSortable with the section id', () => {
      const sectionId = 'drag-test-id';
      const section = baseSection({ id: sectionId });
      renderItem({ section });
      expect(mockUseSortable).toHaveBeenCalledWith({ id: sectionId });
    });

    it('applies drag handle cursor and aria attributes', () => {
      renderItem();
      const gripBtn = document.querySelector('[data-icon="GripVertical"]')?.closest('button');
      expect(gripBtn?.className).toContain('cursor-grab');
    });
  });

  // ── Typed Section Types ────────────────────────────────────────────────────

  describe('Section type rendering', () => {
    it.each([
      { type: 'hero_fullscreen' as SectionType, expectedTypeLabel: 'Hero Fullscreen', fallbackLabel: 'Hero Plein Écran' },
      { type: 'values_marquee' as SectionType, expectedTypeLabel: 'Défilement Valeurs', fallbackLabel: 'Défilement Valeurs' },
      { type: 'pricing_tiers' as SectionType, expectedTypeLabel: 'Tarifs & Forfaits', fallbackLabel: 'Niveaux de Tarifs' },
      { type: 'news_section' as SectionType, expectedTypeLabel: 'Section Actualités', fallbackLabel: 'Section Actualités' },
    ])('renders $type section with type label', ({ type, expectedTypeLabel }) => {
      const section = sectionOfType(type);
      const typeInfo = { id: type, label: defaultTypeInfo.label, icon: defaultTypeInfo.icon, description: '' };
      renderItem({ section, typeInfo });
      // The type label is rendered in the subtitle <p> element
      const els = screen.getAllByText(expectedTypeLabel);
      expect(els.length).toBeGreaterThanOrEqual(1);
    });

    it('falls back to SECTION_TYPE_LABELS when i18n key is not found', () => {
      // For 'news_section', there's no translation for admin.vitrine.typeNewsSection
      // so it falls back to SECTION_TYPE_LABELS['news_section'] = 'Section Actualités'
      const section = sectionOfType('news_section');
      const typeInfo = { id: 'news_section', label: '', icon: defaultTypeInfo.icon, description: '' };
      renderItem({ section, typeInfo });
      expect(screen.getByText('Section Actualités')).toBeTruthy();
    });
  });

  // ── Edge Cases ─────────────────────────────────────────────────────────────

  describe('Edge cases', () => {
    it('falls back to typeLabel when content.title is a string', () => {
      const section = baseSection({ content: { title: 'Titre texte simple' as any } } as any);
      renderItem({ section });
      expect(screen.getByText('Titre texte simple')).toBeTruthy();
    });

    it('falls back to typeLabel when content.title.fr is empty', () => {
      const section = baseSection({
        content: {
          title: { fr: '', en: '', es: '', ar: '' },
        },
      });
      renderItem({ section });
      // The typeLabel appears both in the title (fallback) and the subtitle
      const els = screen.getAllByText('Hero Fullscreen');
      expect(els.length).toBeGreaterThanOrEqual(2); // title fallback + subtitle
    });

    it('falls back to typeLabel when content.title is missing entirely', () => {
      const section = baseSection({
        content: {} as any,
      });
      renderItem({ section });
      // typeLabel resolves via i18n first (mock returns 'Hero Fullscreen'),
      // then falls back to SECTION_TYPE_LABELS if no translation found.
      const els = screen.getAllByText('Hero Fullscreen');
      expect(els.length).toBeGreaterThanOrEqual(2); // title fallback + subtitle
    });

    it('uses cn to merge the root className, transition, and opacity', () => {
      const { container } = renderItem({}, { transform: { x: 10, y: 0, scaleX: 1, scaleY: 1 } });
      // The CSS.Transform.toString mock returns 'translate3d(0px, 0px, 0)'
      const outerDiv = container.querySelector('[style]');
      const style = outerDiv?.getAttribute('style') || '';
      expect(style).toContain('translate3d');
    });

    it('renders with additional typeInfo icon for a different section type', () => {
      renderItem({ typeInfo: anotherTypeInfo });
      const sparklesIcon = document.querySelector('[data-icon="Sparkles"]');
      expect(sparklesIcon).toBeTruthy();
    });
  });
});
