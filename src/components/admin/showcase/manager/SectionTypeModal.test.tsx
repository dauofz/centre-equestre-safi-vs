import { describe, it, expect, vi, beforeAll, afterAll, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SectionTypeModal } from './SectionTypeModal';

// ─── Mock Section Types ──────────────────────────────────────────────────────

const mockSectionTypes = [
  {
    id: 'hero_fullscreen',
    label: 'Hero Fullscreen',
    description: 'Section hero en plein écran avec image de fond',
    icon: () => <span data-icon="Layout" />,
  },
  {
    id: 'values_marquee',
    label: 'Valeurs & Marquee',
    description: 'Ruban défilant avec les valeurs du centre',
    icon: () => <span data-icon="ListOrdered" />,
  },
  {
    id: 'bento_services',
    label: 'Services en grille Bento',
    description: 'Présentation des services en grille moderne',
    icon: () => <span data-icon="Grid" />,
  },
  {
    id: 'heritage_split',
    label: 'Héritage & Histoire',
    description: 'Section divisée présentant l\'histoire du centre',
    icon: () => <span data-icon="Layers" />,
  },
  {
    id: 'masonry_gallery',
    label: 'Galerie Masonry',
    description: 'Galerie d\'images en disposition Masonry',
    icon: () => <span data-icon="Image" />,
  },
  {
    id: 'pricing_tiers',
    label: 'Tarifs & Forfaits',
    description: 'Grille tarifaire avec plusieurs paliers',
    icon: () => <span data-icon="Sparkles" />,
  },
  {
    id: 'testimonial_carousel',
    label: 'Témoignages',
    description: 'Carousel de témoignages clients',
    icon: () => <span data-icon="MessageCircle" />,
  },
  {
    id: 'cta_dark',
    label: 'Appel à l\'action',
    description: 'Bannière sombre avec appel à l\'action',
    icon: () => <span data-icon="MousePointer" />,
  },
  {
    id: 'footer_modular',
    label: 'Pied de page modulaire',
    description: 'Footer complet avec contacts et réseaux sociaux',
    icon: () => <span data-icon="LayoutList" />,
  },
  {
    id: 'news_section',
    label: 'Actualités',
    description: 'Section affichant les actualités du centre',
    icon: () => <span data-icon="Newspaper" />,
  },
];

// ─── Mocks ───────────────────────────────────────────────────────────────────

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: { defaultValue?: string }) => {
      // Handle namespace:prefix format (e.g. 'admin:vitrine.selectType')
      if (key.includes(':')) {
        const [ns, actualKey] = key.split(':');
        const nsTranslations: Record<string, Record<string, string>> = {
          showcase: {
            'vitrine.selectType': 'Choisir un type de section',
            'vitrine.searchType': 'Rechercher un type…',
            'vitrine.noSearchResults': 'Aucun type ne correspond à votre recherche',
          },
          admin: {
            'vitrine.selectType': 'Choisir un type de section',
            'vitrine.searchType': 'Rechercher un type…',
            'vitrine.noSearchResults': 'Aucun type ne correspond à votre recherche',
          },
        };
        const translations = nsTranslations[ns] || nsTranslations.showcase;
        if (translations[actualKey]) return translations[actualKey];
      }
      const translations: Record<string, string> = {
        'admin.vitrine.selectType': 'Choisir un type de section',
        'admin.vitrine.searchType': 'Rechercher un type…',
        'admin.vitrine.noSearchResults': 'Aucun type ne correspond à votre recherche',
      };
      return translations[key] || options?.defaultValue || key;
    },
    i18n: { language: 'fr', changeLanguage: vi.fn() },
  }),
}));

vi.mock('motion/react', () => {
  const motion = {
    div: ({ children, ...props }: any) => {
      // Strip motion-specific props that aren't valid HTML attributes
      const { initial, animate, exit, variants, whileInView, viewport, ...clean } = props;
      return <div {...clean}>{children}</div>;
    },
  };
  const AnimatePresence = ({ children }: any) => <>{children}</>;
  return { motion, AnimatePresence };
});

vi.mock('lucide-react', () => {
  const mockIcon = (name: string) => {
    const Icon = ({ className, ...props }: any) => (
      <span data-icon={name} className={className} {...props} />
    );
    return Icon;
  };
  return {
    X: mockIcon('X'),
    Search: mockIcon('Search'),
  };
});

vi.mock('../../../../lib/utils', () => ({
  cn: (...classes: any[]) => classes.filter(Boolean).join(' '),
}));

// ─── Helpers ─────────────────────────────────────────────────────────────────

const defaultProps = {
  isOpen: true,
  onClose: vi.fn(),
  onSelect: vi.fn(),
  sectionTypes: mockSectionTypes,
};

const renderModal = (overrides: Partial<typeof defaultProps> = {}) =>
  render(<SectionTypeModal {...defaultProps} {...overrides} />);

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('SectionTypeModal', () => {
  beforeAll(() => {
    // JSDOM does not implement scrollIntoView; mock it for keyboard nav tests.
    // Define it first (as no-op), then spy on it.
    if (!Element.prototype.scrollIntoView) {
      (Element.prototype as any).scrollIntoView = () => {};
    }
    vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(vi.fn());
  });

  afterAll(() => {
    vi.restoreAllMocks();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────

  describe('Rendering', () => {
    it('renders nothing when isOpen is false', () => {
      renderModal({ isOpen: false });
      expect(screen.queryByText('Choisir un type de section')).toBeNull();
    });

    it('renders the modal when isOpen is true', () => {
      renderModal();
      expect(screen.getByText('Choisir un type de section')).toBeTruthy();
    });

    it('renders the title heading', () => {
      renderModal();
      const title = screen.getByText('Choisir un type de section');
      expect(title.tagName).toBe('H3');
    });

    it('renders the close button with X icon', () => {
      renderModal();
      const closeBtn = screen.getByRole('button', { name: '' });
      // The X icon button is the first button before the options
      const xIcon = closeBtn.querySelector('[data-icon="X"]');
      expect(xIcon).toBeTruthy();
    });

    it('renders the search input', () => {
      renderModal();
      const input = screen.getByPlaceholderText('Rechercher un type…');
      expect(input).toBeTruthy();
      expect(input.getAttribute('type')).toBe('text');
    });

    it('renders all section types from props', () => {
      renderModal();
      const buttons = screen.getAllByRole('option');
      expect(buttons).toHaveLength(10);
    });

    it('renders each type label and description', () => {
      renderModal();
      expect(screen.getByText('Hero Fullscreen')).toBeTruthy();
      expect(screen.getByText('Tarifs & Forfaits')).toBeTruthy();
      expect(screen.getByText('Section hero en plein écran avec image de fond')).toBeTruthy();
      expect(screen.getByText('Grille tarifaire avec plusieurs paliers')).toBeTruthy();
    });

    it('renders an icon for each type', () => {
      renderModal();
      const dataIcons = document.querySelectorAll('[data-icon]');
      // Each type option button renders an icon (10 types → 10 icon spans in the grid + 1 Search icon + 1 X icon)
      // The type icons are inside the option buttons
      expect(dataIcons.length).toBeGreaterThanOrEqual(10);
    });

    it('sets role="listbox" on the grid container', () => {
      renderModal();
      const listbox = screen.getByRole('listbox');
      expect(listbox).toBeTruthy();
    });

    it('has aria-selected on each option button', () => {
      renderModal();
      const buttons = screen.getAllByRole('option');
      buttons.forEach((btn) => {
        expect(btn.getAttribute('aria-selected')).toBe('false');
      });
    });
  });

  // ── Selection ──────────────────────────────────────────────────────────────

  describe('Selection', () => {
    it('calls onSelect with the type id when clicking a type button', () => {
      const onSelect = vi.fn();
      renderModal({ onSelect });
      const heroButton = screen.getByText('Hero Fullscreen').closest('button');
      fireEvent.click(heroButton!);
      expect(onSelect).toHaveBeenCalledWith('hero_fullscreen');
    });

    it('calls onClose when clicking the close (X) button', () => {
      const onClose = vi.fn();
      renderModal({ onClose });
      const xIcon = document.querySelector('[data-icon="X"]');
      fireEvent.click(xIcon!.closest('button')!);
      expect(onClose).toHaveBeenCalledOnce();
    });

    it('calls onClose when clicking the backdrop overlay', () => {
      const onClose = vi.fn();
      renderModal({ onClose });
      // The backdrop is the outermost fixed div with onClick={onClose}
      const backdrop = document.querySelector('.fixed.inset-0');
      fireEvent.click(backdrop!);
      expect(onClose).toHaveBeenCalledOnce();
    });

    it('does NOT call onClose when clicking inside the card', () => {
      const onClose = vi.fn();
      renderModal({ onClose });
      // The card has onClick={(e) => e.stopPropagation()}
      const cardTitle = screen.getByText('Choisir un type de section');
      fireEvent.click(cardTitle);
      expect(onClose).not.toHaveBeenCalled();
    });
  });

  // ── Filter / Search ────────────────────────────────────────────────────────

  describe('Filter / Search', () => {
    it('shows all types when search is empty', () => {
      renderModal();
      const buttons = screen.getAllByRole('option');
      expect(buttons).toHaveLength(10);
    });

    it('filters types by label (case-insensitive)', () => {
      renderModal();
      const input = screen.getByPlaceholderText('Rechercher un type…');
      fireEvent.change(input, { target: { value: 'hero' } });
      const buttons = screen.getAllByRole('option');
      expect(buttons).toHaveLength(1);
      expect(buttons[0].textContent).toContain('Hero Fullscreen');
    });

    it('filters types by description', () => {
      renderModal();
      const input = screen.getByPlaceholderText('Rechercher un type…');
      fireEvent.change(input, { target: { value: 'actualités' } });
      const buttons = screen.getAllByRole('option');
      expect(buttons).toHaveLength(1);
      expect(buttons[0].textContent).toContain('Actualités');
    });

    it('returns multiple results for a broad search', () => {
      renderModal();
      const input = screen.getByPlaceholderText('Rechercher un type…');
      // "grille" appears in "Services en grille Bento" description and "Grille tarifaire avec plusieurs paliers" description
      fireEvent.change(input, { target: { value: 'grille' } });
      const buttons = screen.getAllByRole('option');
      expect(buttons).toHaveLength(2);
    });

    it('shows empty state when no types match', () => {
      renderModal();
      const input = screen.getByPlaceholderText('Rechercher un type…');
      fireEvent.change(input, { target: { value: 'zzzzzz' } });
      expect(screen.queryAllByRole('option')).toHaveLength(0);
      expect(screen.getByText('Aucun type ne correspond à votre recherche')).toBeTruthy();
    });

    it('restores all types when search is cleared', () => {
      renderModal();
      const input = screen.getByPlaceholderText('Rechercher un type…');
      fireEvent.change(input, { target: { value: 'hero' } });
      expect(screen.getAllByRole('option')).toHaveLength(1);

      fireEvent.change(input, { target: { value: '' } });
      expect(screen.getAllByRole('option')).toHaveLength(10);
    });

    it('is case-insensitive when filtering', () => {
      renderModal();
      const input = screen.getByPlaceholderText('Rechercher un type…');
      fireEvent.change(input, { target: { value: 'ACTUALITÉS' } });
      expect(screen.getAllByRole('option')).toHaveLength(1);
      expect(screen.getByText('Actualités')).toBeTruthy();

      fireEvent.change(input, { target: { value: 'actualités' } });
      expect(screen.getAllByRole('option')).toHaveLength(1);
    });
  });

  // ── Keyboard Navigation ────────────────────────────────────────────────────

  describe('Keyboard navigation', () => {
    it('calls onClose when pressing Escape', () => {
      const onClose = vi.fn();
      renderModal({ onClose });
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onClose).toHaveBeenCalledOnce();
    });

    it('moves focus down with ArrowDown key', () => {
      renderModal();
      // Focus starts at -1 (no focus)
      fireEvent.keyDown(document, { key: 'ArrowDown' });
      // Now focusedIndex should be 0, so the first button gets aria-selected="true"
      const buttons = screen.getAllByRole('option');
      expect(buttons[0].getAttribute('aria-selected')).toBe('true');

      fireEvent.keyDown(document, { key: 'ArrowDown' });
      expect(buttons[1].getAttribute('aria-selected')).toBe('true');
    });

    it('moves focus up with ArrowUp key', () => {
      renderModal();
      const buttons = screen.getAllByRole('option');

      // Navigate to index 2 first
      fireEvent.keyDown(document, { key: 'ArrowDown' });
      fireEvent.keyDown(document, { key: 'ArrowDown' });
      fireEvent.keyDown(document, { key: 'ArrowDown' });
      expect(buttons[2].getAttribute('aria-selected')).toBe('true');

      // Move up to index 1
      fireEvent.keyDown(document, { key: 'ArrowUp' });
      expect(buttons[1].getAttribute('aria-selected')).toBe('true');
    });

    it('wraps from last to first with ArrowDown', () => {
      renderModal();
      const buttons = screen.getAllByRole('option');

      // Navigate to last item (index 9)
      for (let i = 0; i < 10; i++) {
        fireEvent.keyDown(document, { key: 'ArrowDown' });
      }
      // After 10 ArrowDown presses: -1 -> 0, 0->1, ..., 8->9, so button 9 should be focused
      // Wait: starting from -1, first press sets to 0, 10th press sets to 9
      expect(buttons[9].getAttribute('aria-selected')).toBe('true');

      // Press ArrowDown again: should wrap to 0
      fireEvent.keyDown(document, { key: 'ArrowDown' });
      expect(buttons[0].getAttribute('aria-selected')).toBe('true');
    });

    it('wraps from first to last with ArrowUp', () => {
      renderModal();
      const buttons = screen.getAllByRole('option');

      // Starting from -1, ArrowUp should wrap to last (index 9)
      fireEvent.keyDown(document, { key: 'ArrowUp' });
      expect(buttons[9].getAttribute('aria-selected')).toBe('true');
    });

    it('selects the focused type with Enter key', () => {
      const onSelect = vi.fn();
      renderModal({ onSelect });

      // Focus first item
      fireEvent.keyDown(document, { key: 'ArrowDown' });

      // Press Enter
      fireEvent.keyDown(document, { key: 'Enter' });
      expect(onSelect).toHaveBeenCalledWith('hero_fullscreen');
    });

    it('does not call onSelect with Enter when nothing is focused', () => {
      const onSelect = vi.fn();
      renderModal({ onSelect });

      // focusedIndex = -1, pressing Enter should do nothing
      fireEvent.keyDown(document, { key: 'Enter' });
      expect(onSelect).not.toHaveBeenCalled();
    });

    it('does not navigate when filtered list is empty', () => {
      renderModal();
      const input = screen.getByPlaceholderText('Rechercher un type…');
      fireEvent.change(input, { target: { value: 'zzzzzz' } });

      // ArrowDown should not cause any issues
      expect(() => {
        fireEvent.keyDown(document, { key: 'ArrowDown' });
      }).not.toThrow();
    });

    it('sets aria-selected correctly as focus moves', () => {
      renderModal();
      const buttons = screen.getAllByRole('option');

      // Initially all are aria-selected="false"
      buttons.forEach((btn) => {
        expect(btn.getAttribute('aria-selected')).toBe('false');
      });

      // Focus index 1
      fireEvent.keyDown(document, { key: 'ArrowDown' });
      fireEvent.keyDown(document, { key: 'ArrowDown' });

      // Only button 1 should be selected
      expect(buttons[1].getAttribute('aria-selected')).toBe('true');
      expect(buttons[0].getAttribute('aria-selected')).toBe('false');
      expect(buttons[2].getAttribute('aria-selected')).toBe('false');
    });

    it('resets focus when filter changes', () => {
      renderModal();
      const buttons = screen.getAllByRole('option');
      const input = screen.getByPlaceholderText('Rechercher un type…');

      // Focus index 2
      fireEvent.keyDown(document, { key: 'ArrowDown' });
      fireEvent.keyDown(document, { key: 'ArrowDown' });
      fireEvent.keyDown(document, { key: 'ArrowDown' });
      expect(buttons[2].getAttribute('aria-selected')).toBe('true');

      // Type in search to filter (this resets focusedIndex to -1)
      fireEvent.change(input, { target: { value: 'hero' } });

      // After filter, aria-selected should be reset
      const filteredButtons = screen.getAllByRole('option');
      expect(filteredButtons).toHaveLength(1);
      expect(filteredButtons[0].getAttribute('aria-selected')).toBe('false');
    });
  });

  // ── Edge Cases ─────────────────────────────────────────────────────────────

  describe('Edge cases', () => {
    it('handles empty sectionTypes array', () => {
      renderModal({ sectionTypes: [] });
      // Should show empty state
      expect(screen.getByText('Aucun type ne correspond à votre recherche')).toBeTruthy();
    });

    it('handles single section type', () => {
      const singleType = [mockSectionTypes[0]];
      const onSelect = vi.fn();
      renderModal({ sectionTypes: singleType, onSelect });
      const buttons = screen.getAllByRole('option');
      expect(buttons).toHaveLength(1);
      fireEvent.click(buttons[0]);
      expect(onSelect).toHaveBeenCalledWith('hero_fullscreen');
    });

    // JSDOM does not reflect the autoFocus attribute in the rendered DOM.
    // This is a known limitation — the attribute is present in real browsers.
    it.skip('has autofocus attribute on the search input', () => {
      renderModal();
      const input = screen.getByPlaceholderText('Rechercher un type…');
      expect(input.hasAttribute('autofocus')).toBe(true);
    });

    it('updates hover state via onMouseEnter', () => {
      renderModal();
      const buttons = screen.getAllByRole('option');

      // Hover over button 3
      fireEvent.mouseEnter(buttons[3]);
      expect(buttons[3].getAttribute('aria-selected')).toBe('true');
      expect(buttons[0].getAttribute('aria-selected')).toBe('false');
    });
  });

  // ── Recherche intelligente Carte En-tête ───────────────────────────────────

  describe('Recherche intelligente Carte En-tête', () => {
    it.each([
      ['carte'],
      ['entete'],
      ['en-tete'],
      ['en-tête'],
      ['carte entete'],
      ['carte en-tête'],
      ['banniere'],
      ['hero'],
      ['accueil'],
    ])('trouve la section Hero Fullscreen avec la recherche "%s"', (query) => {
      renderModal();
      const input = screen.getByPlaceholderText('Rechercher un type…');
      fireEvent.change(input, { target: { value: query } });

      const buttons = screen.getAllByRole('option');
      expect(buttons.length).toBeGreaterThanOrEqual(1);
      // Le premier résultat doit correspondre à hero_fullscreen
      expect(buttons.some(btn => btn.textContent?.includes('Hero') || btn.textContent?.includes('hero'))).toBe(true);
    });

    it('permet de cliquer sur une section déjà configurée pour la modifier', () => {
      const onSelect = vi.fn();
      renderModal({
        existingTypes: ['hero_fullscreen'],
        onSelect,
      });

      const buttons = screen.getAllByRole('option');
      const heroButton = buttons.find(b => b.textContent?.includes('Hero'));
      expect(heroButton).toBeDefined();

      // Cliquer sur la section déjà configurée
      fireEvent.click(heroButton!);
      expect(onSelect).toHaveBeenCalledWith('hero_fullscreen');
    });
  });
});
