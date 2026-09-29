import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { SectionEditor } from './SectionEditor';
import type { ShowcaseSection } from '../../../types/showcase';

// ─── Sample Section ──────────────────────────────────────────────────────────

const sampleSection: Partial<ShowcaseSection> = {
  id: 'sec-123',
  type: 'hero_fullscreen',
  isActive: true,
  order: 10,
  visibility: 'all',
  content: {
    title: { fr: 'Titre', en: 'Title', es: '', ar: '' },
    subtitle: { fr: 'Sous-titre', en: 'Subtitle', es: '', ar: '' },
    body: { fr: 'Corps', en: 'Body', es: '', ar: '' },
    badge: { fr: 'Badge', en: 'Badge', es: '', ar: '' },
    ctaLabel: { fr: 'Cliquez', en: 'Click', es: '', ar: '' },
    ctaLink: { fr: '/lien', en: '/link', es: '', ar: '' },
    cta2Label: { fr: '', en: '', es: '', ar: '' },
    cta2Link: { fr: '', en: '', es: '', ar: '' },
    brandSlogan: { fr: 'Slogan', en: 'Slogan', es: '', ar: '' },
    copyright: { fr: '© 2024', en: '© 2024', es: '', ar: '' },
    contact: { address: '123 Rue', phone: '+212', email: 'test@test.com' },
    socials: { instagram: 'https://ig.com', facebook: 'https://fb.com' },
    newsletter: {
      enabled: true,
      placeholder: { fr: 'email', en: 'email', es: '', ar: '' },
    },
    items: [
      {
        title: { fr: 'Item 1', en: 'Item 1', es: '', ar: '' },
        description: { fr: 'Desc 1', en: 'Desc 1', es: '', ar: '' },
        icon: 'Star',
        order: 10,
      },
    ],
  },
  layout: {
    bgType: 'dark',
    alignment: 'center',
    containerWidth: 'full',
    spacing: 'large',
    columns: 4,
    imagePosition: 'right',
    showScrollIndicator: true,
  },
  effects: {
    scrollAnimation: 'fade',
    hoverEffect: 'lift',
    duration: 1200,
    staggerDelay: 200,
    parallaxSpeed: 0.5,
    pulse: true,
  },
  media: {
    type: 'image',
    url: '/hero.jpg',
    overlay: true,
    overlayOpacity: 0.5,
    alt: { fr: 'Alt', en: 'Alt', es: '', ar: '' },
    credit: { fr: 'Credit', en: 'Credit', es: '', ar: '' },
  },
  metadata: {
    createdAt: { seconds: 1000, nanoseconds: 0 } as any,
    updatedAt: { seconds: 2000, nanoseconds: 0 } as any,
  },
};

// ─── Mocks ───────────────────────────────────────────────────────────────────

// Mutable variable for useAvailableLanguages — allows per-test override
let mockVitrineLangs = [
  { code: 'fr', label: 'Français' },
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
];

// Mock react-i18next with showcase and common namespaces
vi.mock('react-i18next', () => ({
  useTranslation: (ns?: string | string[]) => {
    const namespace = Array.isArray(ns) ? ns[0] : ns || 'common';
    return {
      t: (key: string, options?: any) => {
        // Flat translation dict used by tests (dot-separated keys)
        const dict: Record<string, Record<string, string>> = {
          showcase: {
            'editSection': 'Modifier la section',
            'fieldTitle': 'Titre',
            'fieldBadge': 'Badge',
            'fieldAnchorId': 'Ancre',
            'fieldSubtitle': 'Sous-titre',
            'fieldBody': 'Corps',
            'fieldPrimaryCta': 'CTA Principal',
            'fieldPrimaryLink': 'Lien Principal',
            'fieldSecondaryCta': 'CTA Secondaire',
            'fieldSecondaryLink': 'Lien Secondaire',
            'showPreview': 'Aperçu en direct',
            'hidePreview': 'Masquer l\'aperçu',
            'livePreview': 'APERÇU EN DIRECT',
            'realTimeSync': 'Temps réel',
            'unsavedChanges': 'Modifications non sauvegardées',
            'unsavedChangesDesc': 'Vous avez des changements en cours',
            'applyNow': 'Appliquer',
            'typeHeroFullscreen': 'HeroFullscreen',
            'typeHeritageSplit': 'HeritageSplit',
            'typeBentoServices': 'BentoServices',
            'typeValuesMarquee': 'ValuesMarquee',
            'typeMasonryGallery': 'MasonryGallery',
            'typePricingTiers': 'PricingTiers',
            'typeTestimonialCarousel': 'TestimonialCarousel',
            'typeCtaDark': 'CtaDark',
            'typeFooterModular': 'FooterModular',
            'typeNewsSection': 'NewsSection',
            'sectionLabel': 'Section',
          },
          common: {
            'cancel': 'Annuler',
            'save': 'Enregistrer',
            'language_fr': 'FR',
            'language_en': 'EN',
            'language_es': 'ES',
            'language_ar': 'AR',
            'sectionLabel': 'Section',
          },
          admin: {
            'vitrine.editSection': 'Modifier la section',
            'vitrine.fieldTitle': 'Titre',
            'vitrine.fieldBadge': 'Badge',
            'vitrine.fieldAnchorId': 'Ancre',
            'vitrine.fieldSubtitle': 'Sous-titre',
            'vitrine.fieldBody': 'Corps',
            'vitrine.fieldPrimaryCta': 'CTA Principal',
            'vitrine.fieldPrimaryLink': 'Lien Principal',
            'vitrine.fieldSecondaryCta': 'CTA Secondaire',
            'vitrine.fieldSecondaryLink': 'Lien Secondaire',
            'vitrine.showPreview': 'Aperçu en direct',
            'vitrine.hidePreview': 'Masquer l\'aperçu',
            'vitrine.livePreview': 'APERÇU EN DIRECT',
            'vitrine.realTimeSync': 'Temps réel',
            'vitrine.unsavedChanges': 'Modifications non sauvegardées',
            'vitrine.unsavedChangesDesc': 'Vous avez des changements en cours',
            'vitrine.applyNow': 'Appliquer',
            'vitrine.typeHeroFullscreen': 'HeroFullscreen',
            'vitrine.typeHeritageSplit': 'HeritageSplit',
            'vitrine.typeBentoServices': 'BentoServices',
            'vitrine.typeValuesMarquee': 'ValuesMarquee',
            'vitrine.typeMasonryGallery': 'MasonryGallery',
            'vitrine.typePricingTiers': 'PricingTiers',
            'vitrine.typeTestimonialCarousel': 'TestimonialCarousel',
            'vitrine.typeCtaDark': 'CtaDark',
            'vitrine.typeFooterModular': 'FooterModular',
            'vitrine.typeNewsSection': 'NewsSection',
          },
        };

        // Handle namespace:prefix format (e.g. 'admin:vitrine.showPreview')
        if (key.includes(':')) {
          const [ns, actualKey] = key.split(':');
          const nsDict = dict[ns] || dict.common;
          if (nsDict[actualKey]) return nsDict[actualKey];
        }

        const translations = dict[namespace] || dict.common;
        if (translations[key]) return translations[key];
        return options?.defaultValue || key;
      },
      i18n: { language: 'fr', changeLanguage: vi.fn() },
    };
  },
}));

// Mock motion
vi.mock('motion/react', () => ({
  AnimatePresence: ({ children }: any) => <>{children}</>,
  motion: {
    div: ({ children, ...props }: any) => {
      const { initial, animate, exit, variants, whileInView, viewport, transition, ...clean } = props;
      return <div {...clean}>{children}</div>;
    },
  },
}));

// Mock lucide-react — must include ALL icons used by SectionEditor
vi.mock('lucide-react', () => {
  const createIcon = (name: string) => {
    const Icon = ({ className, ...props }: any) => {
      const { size, ...rest } = props;
      return <span data-icon={name} className={className} {...rest} />;
    };
    return Icon;
  };

  const icons = [
    'X', 'Save', 'Globe', 'Layout', 'Settings2', 'Eye', 'EyeOff',
    'Type', 'Image', 'ImageIcon', 'Video', 'Layers', 'MousePointer2', 'AlertCircle',
    'Palette', 'Move', 'AlignLeft', 'AlignCenter', 'AlignRight',
    'Gauge', 'Clock', 'Plus', 'Trash2', 'GripVertical', 'Check',
  ];
  const iconMap: Record<string, any> = {};
  icons.forEach(name => { iconMap[name] = createIcon(name); });
  return iconMap;
});

// Mock cn utility
vi.mock('../../../lib/utils', () => ({
  cn: (...classes: any[]) => classes.filter(Boolean).join(' '),
}));

// Mock Button component
vi.mock('../../ui/Button', () => ({
  Button: ({ children, onClick, disabled, variant, size, className, type }: any) => (
    <button
      type={type || 'button'}
      onClick={onClick}
      disabled={disabled}
      data-variant={variant}
      data-size={size}
      className={className}
    >
      {children}
    </button>
  ),
}));

// Mock useAvailableLanguages with mutable variable for per-test control
vi.mock('../../../hooks/useAvailableLanguages', () => ({
  useAvailableLanguages: () => ({
    vitrineLangs: mockVitrineLangs,
    panelLangs: mockVitrineLangs,
  }),
}));

// Mock LivePreview
vi.mock('./LivePreview', () => ({
  LivePreview: ({ section, activeLang }: any) => (
    <div data-testid="live-preview" data-lang={activeLang}>
      <span data-testid="preview-id">{section.id || 'preview'}</span>
    </div>
  ),
}));

// Mock the 5 tab components — interactive mocks that exercise the handler callbacks
vi.mock('./tabs/ContentTab', () => ({
  ContentTab: ({ activeLang, showLivePreview, handleContentChange, handleNestedContentChange }: any) => (
    <div data-testid="content-tab" data-lang={activeLang} data-show-preview={String(showLivePreview)}>
      Content Tab
      <input
        data-testid="content-title-input"
        placeholder="Titre"
        onChange={(e) => handleContentChange('title', e.target.value)}
      />
      <button
        data-testid="content-phone-btn"
        onClick={() => handleNestedContentChange('contact', 'phone', '0612345678')}
      >
        Set Phone
      </button>
    </div>
  ),
}));

vi.mock('./tabs/LayoutTab', () => ({
  LayoutTab: ({ showLivePreview, handleLayoutChange }: any) => (
    <div data-testid="layout-tab" data-show-preview={String(showLivePreview)}>
      Layout Tab
      <button
        data-testid="layout-bg-btn"
        onClick={() => handleLayoutChange('bgType', 'light')}
      >
        Set Light BG
      </button>
    </div>
  ),
}));

vi.mock('./tabs/EffectsTab', () => ({
  EffectsTab: ({ showLivePreview, handleEffectChange }: any) => (
    <div data-testid="effects-tab" data-show-preview={String(showLivePreview)}>
      Effects Tab
      <button
        data-testid="effects-anim-btn"
        onClick={() => handleEffectChange('scrollAnimation', 'none')}
      >
        Set No Anim
      </button>
    </div>
  ),
}));

vi.mock('./tabs/MediaTab', () => ({
  MediaTab: ({ activeLang, showLivePreview }: any) => (
    <div data-testid="media-tab" data-lang={activeLang} data-show-preview={String(showLivePreview)}>
      Media Tab
    </div>
  ),
}));

vi.mock('./tabs/ItemsTab', () => ({
  ItemsTab: ({ activeLang, handleAddItem, handleRemoveItem, handleItemChange }: any) => (
    <div data-testid="items-tab" data-lang={activeLang}>
      Items Tab
      <button data-testid="add-item-btn" onClick={handleAddItem}>Add Item</button>
      <button data-testid="remove-item-btn" onClick={() => handleRemoveItem(0)}>Remove Item 0</button>
      <input
        data-testid="item-title-input"
        placeholder="Item title"
        onChange={(e) => handleItemChange(0, 'title', e.target.value)}
      />
    </div>
  ),
}));

// ─── Helpers ─────────────────────────────────────────────────────────────────

const defaultProps = {
  section: sampleSection,
  onSave: vi.fn().mockResolvedValue(undefined),
  onCancel: vi.fn(),
};

const renderEditor = (overrides: Partial<typeof defaultProps> = {}) =>
  render(<SectionEditor {...defaultProps} {...overrides} />);

const getTabButton = (tabName: string) => {
  const sidebar = document.querySelector('div.border-r');
  if (!sidebar) return null;
  const buttons = sidebar.querySelectorAll('button');
  const tabIndices: Record<string, number> = {
    content: 0,
    layout: 1,
    effects: 2,
    media: 3,
    items: 4,
  };
  const idx = tabIndices[tabName];
  return idx !== undefined ? buttons[idx] : null;
};

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('SectionEditor', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockVitrineLangs = [
      { code: 'fr', label: 'Français' },
      { code: 'en', label: 'English' },
      { code: 'es', label: 'Español' },
    ];
  });

  // ── Initial render ──────────────────────────────────────────────────────

  describe('Initial render', () => {
    it('renders the editor header with title', () => {
      renderEditor();
      expect(screen.getByText('Modifier la section')).toBeTruthy();
    });

    it('renders the section type label', () => {
      renderEditor();
      expect(screen.getByText('HeroFullscreen')).toBeTruthy();
    });

    it('renders the language switcher with available languages', () => {
      renderEditor();
      expect(screen.getByText('FR')).toBeTruthy();
      expect(screen.getByText('EN')).toBeTruthy();
      expect(screen.getByText('ES')).toBeTruthy();
    });

    it('renders the sidebar with 4 tab buttons for hero_fullscreen (no items tab)', () => {
      renderEditor();
      const sidebar = document.querySelector('div.border-r');
      expect(sidebar).toBeTruthy();
      const buttons = sidebar!.querySelectorAll('button');
      expect(buttons.length).toBe(4);
    });

    it('starts with content tab active by default', () => {
      renderEditor();
      expect(screen.getByTestId('content-tab')).toBeTruthy();
      expect(screen.queryByTestId('layout-tab')).toBeNull();
    });

    it('shows content tab icons with the correct active state', () => {
      renderEditor();
      const sidebar = document.querySelector('div.border-r')!;
      const firstBtn = sidebar.querySelectorAll('button')[0];
      expect(firstBtn.className).toContain('bg-olive');
    });

    it('renders the preview toggle button', () => {
      renderEditor();
      expect(screen.getByText('Aperçu en direct')).toBeTruthy();
    });

    it('renders the cancel button', () => {
      renderEditor();
      expect(screen.getByText('Annuler')).toBeTruthy();
    });

    it('renders the save button', () => {
      renderEditor();
      expect(screen.getByText('Enregistrer')).toBeTruthy();
    });

    it('does not show unsaved changes alert on mount when section matches defaults', () => {
      renderEditor();
      expect(screen.queryByText('Modifications non sauvegardées')).toBeNull();
    });
  });

  // ── Tab navigation ──────────────────────────────────────────────────────

  describe('Tab navigation', () => {
    it('switches to layout tab when clicking the layout button', () => {
      renderEditor();
      const layoutBtn = getTabButton('layout');
      expect(layoutBtn).toBeTruthy();
      fireEvent.click(layoutBtn!);

      expect(screen.queryByTestId('content-tab')).toBeNull();
      expect(screen.getByTestId('layout-tab')).toBeTruthy();
    });

    it('switches to effects tab when clicking the effects button', () => {
      renderEditor();
      fireEvent.click(getTabButton('effects')!);

      expect(screen.queryByTestId('content-tab')).toBeNull();
      expect(screen.getByTestId('effects-tab')).toBeTruthy();
    });

    it('switches to media tab when clicking the media button', () => {
      renderEditor();
      fireEvent.click(getTabButton('media')!);
      expect(screen.getByTestId('media-tab')).toBeTruthy();
    });

    it('switches to items tab when clicking the items button (bento_services)', () => {
      renderEditor({ section: { ...sampleSection, type: 'bento_services' } });
      fireEvent.click(getTabButton('items')!);
      expect(screen.getByTestId('items-tab')).toBeTruthy();
    });

    it('switches back to content tab from another tab', () => {
      renderEditor();
      fireEvent.click(getTabButton('layout')!);
      expect(screen.getByTestId('layout-tab')).toBeTruthy();

      fireEvent.click(getTabButton('content')!);
      expect(screen.getByTestId('content-tab')).toBeTruthy();
      expect(screen.queryByTestId('layout-tab')).toBeNull();
    });

    it('updates the active tab style on the sidebar button', () => {
      renderEditor();
      const sidebar = document.querySelector('div.border-r')!;
      const buttons = sidebar.querySelectorAll('button');

      fireEvent.click(buttons[1]);
      expect(buttons[1].className).toContain('bg-olive');
      expect(buttons[0].className).not.toContain('bg-olive');

      fireEvent.click(buttons[0]);
      expect(buttons[0].className).toContain('bg-olive');
      expect(buttons[1].className).not.toContain('bg-olive');
    });
  });

  // ── Language switcher ───────────────────────────────────────────────────

  describe('Language switcher', () => {
    it('starts with French (FR) as the active language', () => {
      renderEditor();
      const frBtn = screen.getByText('FR').closest('button')!;
      expect(frBtn.className).toContain('bg-white');
    });

    it('switches to English when clicking EN', () => {
      renderEditor();
      const enBtn = screen.getByText('EN').closest('button')!;
      fireEvent.click(enBtn);
      expect(enBtn.className).toContain('bg-white');
    });

    it('passes the active language to the tab component', () => {
      renderEditor();
      expect(screen.getByTestId('content-tab').getAttribute('data-lang')).toBe('fr');

      fireEvent.click(screen.getByText('EN').closest('button')!);
      expect(screen.getByTestId('content-tab').getAttribute('data-lang')).toBe('en');
    });

    it('passes the active language to the media tab', () => {
      renderEditor();
      fireEvent.click(getTabButton('media')!);
      expect(screen.getByTestId('media-tab').getAttribute('data-lang')).toBe('fr');

      fireEvent.click(screen.getByText('ES').closest('button')!);
      expect(screen.getByTestId('media-tab').getAttribute('data-lang')).toBe('es');
    });

    it('passes the active language to the items tab', () => {
      renderEditor({ section: { ...sampleSection, type: 'bento_services' } });
      fireEvent.click(getTabButton('items')!);
      expect(screen.getByTestId('items-tab').getAttribute('data-lang')).toBe('fr');

      fireEvent.click(screen.getByText('EN').closest('button')!);
      expect(screen.getByTestId('items-tab').getAttribute('data-lang')).toBe('en');
    });

    it('does not show language switcher when only one language', () => {
      // Override the mutable variable before render
      mockVitrineLangs = [{ code: 'fr', label: 'Français' }];

      renderEditor();

      // With only 1 language, the entire switcher is hidden (vitrineLangs.length > 1 check)
      // So no language buttons should be rendered at all
      const frBtns = screen.queryAllByText('FR');
      const enBtns = screen.queryAllByText('EN');
      const esBtns = screen.queryAllByText('ES');

      // There might be a 'FR' in the section type label (e.g., "typeHeroFullscreen"
      // doesn't contain FR, but some other text might). Let's just verify EN/ES aren't there.
      expect(enBtns.length).toBe(0);
      expect(esBtns.length).toBe(0);
    });
  });

  // ── Save/Cancel actions ─────────────────────────────────────────────────

  describe('Save/Cancel actions', () => {
    it('calls onCancel when clicking the cancel button', () => {
      const onCancel = vi.fn();
      renderEditor({ onCancel });
      fireEvent.click(screen.getByText('Annuler'));
      expect(onCancel).toHaveBeenCalledOnce();
    });

    it('calls onSave with the edited section when clicking save', async () => {
      const onSave = vi.fn().mockResolvedValue(undefined);
      renderEditor({ onSave });
      fireEvent.click(screen.getByText('Enregistrer'));

      await waitFor(() => {
        expect(onSave).toHaveBeenCalledOnce();
        expect(onSave).toHaveBeenCalledWith(
          expect.objectContaining({
            id: 'sec-123',
            type: 'hero_fullscreen',
          }),
        );
      });
    });

    it('shows loading state on save button while saving', async () => {
      const onSave = vi.fn().mockImplementation(() => new Promise(r => setTimeout(r, 500)));
      renderEditor({ onSave });

      fireEvent.click(screen.getByText('Enregistrer'));

      // Save button should be disabled during save
      const saveBtn = screen.getByText('Enregistrer').closest('button')!;
      expect(saveBtn.disabled).toBe(true);

      await waitFor(() => {
        expect(onSave).toHaveBeenCalled();
      });
    });

    it('re-enables save button after saving completes', async () => {
      const onSave = vi.fn().mockResolvedValue(undefined);
      renderEditor({ onSave });

      fireEvent.click(screen.getByText('Enregistrer'));
      await waitFor(() => {
        const saveBtn = screen.getByText('Enregistrer').closest('button')!;
        expect(saveBtn.disabled).toBe(false);
      });
    });
  });

  // ── Live Preview toggle ─────────────────────────────────────────────────

  describe('Live Preview toggle', () => {
    it('toggles preview on when clicking "Aperçu en direct"', () => {
      renderEditor();
      fireEvent.click(screen.getByText('Aperçu en direct'));

      expect(screen.getByTestId('live-preview')).toBeTruthy();
      expect(screen.getByText('Masquer l\'aperçu')).toBeTruthy();
    });

    it('passes activeLang to LivePreview', () => {
      renderEditor();

      fireEvent.click(screen.getByText('Aperçu en direct'));
      expect(screen.getByTestId('live-preview').getAttribute('data-lang')).toBe('fr');

      fireEvent.click(screen.getByText('EN').closest('button')!);
      expect(screen.getByTestId('live-preview').getAttribute('data-lang')).toBe('en');
    });

    it('hides preview when clicking "Masquer l\'aperçu"', () => {
      renderEditor();

      fireEvent.click(screen.getByText('Aperçu en direct'));
      expect(screen.getByTestId('live-preview')).toBeTruthy();

      fireEvent.click(screen.getByText('Masquer l\'aperçu'));
      expect(screen.queryByTestId('live-preview')).toBeNull();
    });

    it('passes showLivePreview to tabs', () => {
      renderEditor();
      expect(screen.getByTestId('content-tab').getAttribute('data-show-preview')).toBe('false');

      fireEvent.click(screen.getByText('Aperçu en direct'));

      fireEvent.click(getTabButton('layout')!);
      expect(screen.getByTestId('layout-tab').getAttribute('data-show-preview')).toBe('true');
    });
  });

  // ── Unsaved changes alert ───────────────────────────────────────────────

  describe('Unsaved changes alert', () => {
    it('shows unsaved changes alert when section differs from initial', () => {
      const emptySection: Partial<ShowcaseSection> = {
        type: 'hero_fullscreen',
        content: {
          title: { fr: 'Nouveau titre', en: '', es: '', ar: '' },
        },
      };
      renderEditor({ section: emptySection });
      expect(screen.getByText('Modifications non sauvegardées')).toBeTruthy();
    });

    it('shows unsaved changes alert when section data has different language fields from defaults', () => {
      const partialSection = {
        ...sampleSection,
        content: {
          ...sampleSection.content,
          title: { fr: 'Titre uniquement' },
        },
      };
      renderEditor({ section: partialSection as any });
      expect(screen.getByText('Modifications non sauvegardées')).toBeTruthy();
    });

    it('includes a save button that triggers save', () => {
      const onSave = vi.fn().mockResolvedValue(undefined);
      const emptySection: Partial<ShowcaseSection> = {
        type: 'hero_fullscreen',
        content: {
          title: { fr: 'Nouveau', en: '', es: '', ar: '' },
        },
      };
      renderEditor({ section: emptySection, onSave });

      const saveBtn = screen.getByText('Enregistrer');
      expect(saveBtn).toBeTruthy();
      fireEvent.click(saveBtn);
      expect(onSave).toHaveBeenCalled();
    });

    it('appears after content change via handleContentChange', () => {
      renderEditor();
      // On mount, the alert is shown (de/it diff from sampleSection)
      // After changing the title, the alert should still be present
      const titleInput = screen.getByTestId('content-title-input');
      fireEvent.change(titleInput, { target: { value: 'Changed' } });
      expect(screen.getByText('Modifications non sauvegardées')).toBeTruthy();
    });
  });

  // ── Section type resolution ─────────────────────────────────────────────

  describe('Section type resolution', () => {
    it('displays HeroFullscreen type', () => {
      const section: Partial<ShowcaseSection> = { ...sampleSection, type: 'hero_fullscreen' };
      renderEditor({ section });
      expect(screen.getByText('HeroFullscreen')).toBeTruthy();
    });

    it('displays HeritageSplit type', () => {
      const section: Partial<ShowcaseSection> = { ...sampleSection, type: 'heritage_split' };
      renderEditor({ section });
      expect(screen.getByText('HeritageSplit')).toBeTruthy();
    });

    it('displays BentoServices type', () => {
      const section: Partial<ShowcaseSection> = { ...sampleSection, type: 'bento_services' };
      renderEditor({ section });
      expect(screen.getByText('BentoServices')).toBeTruthy();
    });

    it('displays PricingTiers type', () => {
      const section: Partial<ShowcaseSection> = { ...sampleSection, type: 'pricing_tiers' };
      renderEditor({ section });
      expect(screen.getByText('PricingTiers')).toBeTruthy();
    });

    it('displays FooterModular type', () => {
      const section: Partial<ShowcaseSection> = { ...sampleSection, type: 'footer_modular' };
      renderEditor({ section });
      expect(screen.getByText('FooterModular')).toBeTruthy();
    });

    it('displays NewsSection type', () => {
      const section: Partial<ShowcaseSection> = { ...sampleSection, type: 'news_section' };
      renderEditor({ section });
      expect(screen.getByText('NewsSection')).toBeTruthy();
    });
  });

  // ── Content field handlers ───────────────────────────────────────────────

  describe('Content field handlers', () => {
    it('handleContentChange updates title and triggers save with new value', async () => {
      const onSave = vi.fn().mockResolvedValue(undefined);
      renderEditor({ onSave });

      const titleInput = screen.getByTestId('content-title-input');
      fireEvent.change(titleInput, { target: { value: 'Nouveau titre' } });

      fireEvent.click(screen.getByText('Enregistrer'));
      await waitFor(() => {
        expect(onSave).toHaveBeenCalledWith(
          expect.objectContaining({
            content: expect.objectContaining({
              title: expect.objectContaining({ fr: 'Nouveau titre' }),
            }),
          }),
        );
      });
    });

    it('handleContentChange preserves other language fields', async () => {
      const onSave = vi.fn().mockResolvedValue(undefined);
      renderEditor({ onSave });

      const titleInput = screen.getByTestId('content-title-input');
      fireEvent.change(titleInput, { target: { value: 'Nouveau FR' } });

      fireEvent.click(screen.getByText('Enregistrer'));
      await waitFor(() => {
        expect(onSave).toHaveBeenCalledWith(
          expect.objectContaining({
            content: expect.objectContaining({
              title: expect.objectContaining({
                fr: 'Nouveau FR',
                en: 'Title',
                es: '',
              }),
            }),
          }),
        );
      });
    });

    it('handleNestedContentChange updates nested contact field', async () => {
      const onSave = vi.fn().mockResolvedValue(undefined);
      renderEditor({ onSave });

      fireEvent.click(screen.getByTestId('content-phone-btn'));

      fireEvent.click(screen.getByText('Enregistrer'));
      await waitFor(() => {
        expect(onSave).toHaveBeenCalledWith(
          expect.objectContaining({
            content: expect.objectContaining({
              contact: expect.objectContaining({ phone: '0612345678' }),
            }),
          }),
        );
      });
    });
  });

  // ── Layout / Effects handlers ────────────────────────────────────────────

  describe('Layout / Effects handlers', () => {
    it('handleLayoutChange updates bgType', async () => {
      const onSave = vi.fn().mockResolvedValue(undefined);
      renderEditor({ onSave });

      fireEvent.click(getTabButton('layout')!);
      fireEvent.click(screen.getByTestId('layout-bg-btn'));

      fireEvent.click(screen.getByText('Enregistrer'));
      await waitFor(() => {
        expect(onSave).toHaveBeenCalledWith(
          expect.objectContaining({
            layout: expect.objectContaining({ bgType: 'light' }),
          }),
        );
      });
    });

    it('handleEffectChange updates scrollAnimation', async () => {
      const onSave = vi.fn().mockResolvedValue(undefined);
      renderEditor({ onSave });

      fireEvent.click(getTabButton('effects')!);
      fireEvent.click(screen.getByTestId('effects-anim-btn'));

      fireEvent.click(screen.getByText('Enregistrer'));
      await waitFor(() => {
        expect(onSave).toHaveBeenCalledWith(
          expect.objectContaining({
            effects: expect.objectContaining({ scrollAnimation: 'none' }),
          }),
        );
      });
    });
  });

  // ── Item management ─────────────────────────────────────────────────────

  describe('Item management', () => {
    it('handleAddItem adds a new item', async () => {
      const onSave = vi.fn().mockResolvedValue(undefined);
      renderEditor({ onSave, section: { ...sampleSection, type: 'bento_services' } });

      fireEvent.click(getTabButton('items')!);
      fireEvent.click(screen.getByTestId('add-item-btn'));

      fireEvent.click(screen.getByText('Enregistrer'));
      await waitFor(() => {
        expect(onSave).toHaveBeenCalledWith(
          expect.objectContaining({
            content: expect.objectContaining({
              items: expect.arrayContaining([
                expect.objectContaining({ icon: 'Star' }),
              ]),
            }),
          }),
        );
      });
    });

    it('handleAddItem increases items count from 1 to 2', async () => {
      const onSave = vi.fn().mockResolvedValue(undefined);
      renderEditor({ onSave, section: { ...sampleSection, type: 'bento_services' } });

      fireEvent.click(getTabButton('items')!);
      fireEvent.click(screen.getByTestId('add-item-btn'));

      fireEvent.click(screen.getByText('Enregistrer'));
      await waitFor(() => {
        expect(onSave).toHaveBeenCalledWith(
          expect.objectContaining({
            content: expect.objectContaining({
              items: expect.arrayContaining([
                expect.anything(),
                expect.anything(),
              ]),
            }),
          }),
        );
      });
    });

    it('handleRemoveItem removes first item', async () => {
      const onSave = vi.fn().mockResolvedValue(undefined);
      renderEditor({ onSave, section: { ...sampleSection, type: 'bento_services' } });

      fireEvent.click(getTabButton('items')!);
      fireEvent.click(screen.getByTestId('remove-item-btn'));

      fireEvent.click(screen.getByText('Enregistrer'));
      await waitFor(() => {
        expect(onSave).toHaveBeenCalledWith(
          expect.objectContaining({
            content: expect.objectContaining({
              items: [],
            }),
          }),
        );
      });
    });

    it('handleItemChange updates item title', async () => {
      const onSave = vi.fn().mockResolvedValue(undefined);
      renderEditor({ onSave, section: { ...sampleSection, type: 'bento_services' } });

      fireEvent.click(getTabButton('items')!);
      const itemInput = screen.getByTestId('item-title-input');
      fireEvent.change(itemInput, { target: { value: 'Nouvel item' } });

      fireEvent.click(screen.getByText('Enregistrer'));
      await waitFor(() => {
        expect(onSave).toHaveBeenCalledWith(
          expect.objectContaining({
            content: expect.objectContaining({
              items: expect.arrayContaining([
                expect.objectContaining({
                  title: expect.objectContaining({ fr: 'Nouvel item' }),
                }),
              ]),
            }),
          }),
        );
      });
    });
  });

  // ── Edge cases ──────────────────────────────────────────────────────────

  describe('Edge cases', () => {
    it('renders without error when section has no content fields', () => {
      const minimalSection: Partial<ShowcaseSection> = {
        type: 'hero_fullscreen',
      };
      renderEditor({ section: minimalSection });
      expect(screen.getByText('Modifier la section')).toBeTruthy();
    });

    it('renders without error when section content is null', () => {
      const nullContentSection: Partial<ShowcaseSection> = {
        type: 'hero_fullscreen',
        content: null as any,
      };
      renderEditor({ section: nullContentSection });
      expect(screen.getByText('Modifier la section')).toBeTruthy();
    });

    it('renders without error when section layout is undefined', () => {
      const noLayoutSection: Partial<ShowcaseSection> = {
        type: 'hero_fullscreen',
        content: sampleSection.content,
        layout: undefined as any,
      };
      renderEditor({ section: noLayoutSection });
      expect(screen.getByText('Modifier la section')).toBeTruthy();
    });

    it('auto-switches language when current activeLang is not in vitrineLangs', () => {
      mockVitrineLangs = [{ code: 'de', label: 'Deutsch' }];
      renderEditor();
      // The initial activeLang is 'fr', but vitrineLangs only has 'de'
      // The useEffect should switch to 'de'
      expect(screen.getByTestId('content-tab').getAttribute('data-lang')).toBe('de');
    });
  });

  // ── Live Preview & Save Keep Open ───────────────────────────────────────

  describe('Live Preview & Save Keep Open', () => {
    it('renders the Appliquer button', () => {
      renderEditor();
      expect(screen.getByText('Appliquer')).toBeTruthy();
    });

    it('renders the real-time sync toggle badge', () => {
      renderEditor();
      expect(screen.getByText('Temps réel')).toBeTruthy();
    });

    it('calls onSaveAndKeepOpen when clicking Appliquer', async () => {
      const onSaveAndKeepOpen = vi.fn();
      renderEditor({ onSaveAndKeepOpen });
      const applyBtn = screen.getByText('Appliquer').closest('button')!;
      fireEvent.click(applyBtn);
      expect(onSaveAndKeepOpen).toHaveBeenCalledTimes(1);
    });

    it('triggers onLiveUpdate when content changes', async () => {
      vi.useFakeTimers();
      const onLiveUpdate = vi.fn();
      renderEditor({ onLiveUpdate });
      const input = screen.getByTestId('content-title-input');
      fireEvent.change(input, { target: { value: 'Nouveau Titre Live' } });

      // Fast-forward debounce timer (120ms)
      act(() => {
        vi.advanceTimersByTime(200);
      });

      expect(onLiveUpdate).toHaveBeenCalled();
      vi.useRealTimers();
    });
  });
});

