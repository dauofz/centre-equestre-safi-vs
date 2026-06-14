import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { LivePreview } from './LivePreview';
import type { ShowcaseSection, SectionType } from '../../../types/showcase';

// ─── Section Data ───────────────────────────────────────────────────────────

const baseSection = (overrides: Partial<ShowcaseSection> = {}): Partial<ShowcaseSection> => ({
  id: 'test-section',
  order: 10,
  isActive: true,
  visibility: 'all' as const,
  content: {
    title: { fr: 'Titre FR', en: 'Title EN', es: 'Título ES', ar: 'عنوان AR' },
    subtitle: { fr: 'Sous-titre FR', en: 'Subtitle EN', es: '', ar: '' },
    body: { fr: 'Corps FR', en: 'Body EN', es: '', ar: '' },
    badge: { fr: 'Badge FR', en: 'Badge EN', es: '', ar: '' },
    ctaLabel: { fr: 'Clic FR', en: 'Click EN', es: '', ar: '' },
    ctaLink: { fr: '/fr/lien', en: '/en/link', es: '', ar: '' },
    cta2Label: { fr: 'Second FR', en: 'Second EN', es: '', ar: '' },
    cta2Link: { fr: '/fr/second', en: '/en/second', es: '', ar: '' },
    brandSlogan: { fr: 'Slogan FR', en: 'Slogan EN', es: '', ar: '' },
    copyright: { fr: '© 2024 FR', en: '© 2024 EN', es: '', ar: '' },
    contact: { address: '123 Rue', phone: '+212', email: 'test@test.com' },
    socials: { instagram: 'https://instagram.com', facebook: 'https://facebook.com' },
    newsletter: {
      enabled: true,
      placeholder: { fr: 'email FR', en: 'email EN', es: '', ar: '' },
    },
    items: [
      {
        title: { fr: 'Item 1 FR', en: 'Item 1 EN', es: '', ar: '' },
        description: { fr: 'Desc 1 FR', en: 'Desc 1 EN', es: '', ar: '' },
        imageUrl: '/img1.jpg',
        type: 'image' as const,
        price: '100',
        currency: { fr: 'MAD', en: 'USD', es: '', ar: '' },
        period: { fr: '/mois', en: '/month', es: '', ar: '' },
        features: [
          { fr: 'Feature 1 FR', en: 'Feature 1 EN', es: '', ar: '' },
          { fr: 'Feature 2 FR', en: 'Feature 2 EN', es: '', ar: '' },
        ],
        quote: { fr: 'Citation FR', en: 'Quote EN', es: '', ar: '' },
        caption: { fr: 'Légende FR', en: 'Caption EN', es: '', ar: '' },
      },
    ],
  },
  layout: {
    bgType: 'dark' as const,
    alignment: 'center' as const,
    containerWidth: 'full' as const,
    spacing: 'large' as const,
    columns: 4,
    imagePosition: 'right' as const,
    showScrollIndicator: true,
  },
  effects: {
    scrollAnimation: 'fade' as const,
    hoverEffect: 'lift' as const,
    duration: 1200,
    parallaxSpeed: 0.5,
    staggerDelay: 200,
    pulse: true,
  },
  media: {
    type: 'image' as const,
    url: '/hero.jpg',
    alt: { fr: 'Alt FR', en: 'Alt EN', es: '', ar: '' },
    credit: { fr: 'Credit FR', en: 'Credit EN', es: '', ar: '' },
    overlay: true,
    overlayOpacity: 0.5,
  },
  metadata: {
    createdAt: { seconds: 1000, nanoseconds: 0 } as any,
    updatedAt: { seconds: 2000, nanoseconds: 0 } as any,
  },
  ...overrides,
});

// Helper to create a section of a specific type with optional overrides
const sectionOfType = (type: SectionType, overrides: Partial<ShowcaseSection> = {}): Partial<ShowcaseSection> =>
  baseSection({ type, ...overrides });

const sectionsByType: { type: SectionType; label: string }[] = [
  { type: 'hero_fullscreen', label: 'HeroFullscreen' },
  { type: 'heritage_split', label: 'HeritageSplit' },
  { type: 'bento_services', label: 'BentoServices' },
  { type: 'values_marquee', label: 'Marquee' },
  { type: 'masonry_gallery', label: 'MasonryGallery' },
  { type: 'pricing_tiers', label: 'PricingTiers' },
  { type: 'testimonial_carousel', label: 'TestimonialCarousel' },
  { type: 'cta_dark', label: 'CTADark' },
  { type: 'footer_modular', label: 'FooterModular' },
  { type: 'news_section', label: 'NewsSection' },
];

// ─── Mocks ───────────────────────────────────────────────────────────────────

// Mock react-i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      // Handle namespace:prefix format (e.g. 'admin:vitrine.previewLive')
      if (key.includes(':')) {
        const [ns, actualKey] = key.split(':');
        const nsTranslations: Record<string, Record<string, string>> = {
          showcase: {
            'vitrine.previewLive': 'LIVE',
            'vitrine.previewSync': 'SYNC',
            'vitrine.previewNote': 'PREVIEW NOTE',
          },
          admin: {
            'vitrine.previewLive': 'LIVE',
            'vitrine.previewSync': 'SYNC',
            'vitrine.previewNote': 'PREVIEW NOTE',
          },
        };
        const translations = nsTranslations[ns] || nsTranslations.showcase;
        if (translations[actualKey]) return translations[actualKey];
      }
      const translations: Record<string, string> = {
        'admin.vitrine.previewLive': 'LIVE',
        'admin.vitrine.previewSync': 'SYNC',
        'admin.vitrine.previewNote': 'PREVIEW NOTE',
      };
      return translations[key] || key;
    },
    i18n: { language: 'fr', changeLanguage: vi.fn() },
  }),
}));

// Mock motion
vi.mock('motion/react', () => ({
  motion: {
    div: ({ children, ...props }: any) => {
      const { initial, animate, exit, variants, whileInView, viewport, ...clean } = props;
      return <div {...clean}>{children}</div>;
    },
  },
}));

// Mock lucide-react icons as simple spans
vi.mock('lucide-react', () => {
  const mockIcon = (name: string) => {
    const Icon = ({ className, ...props }: any) => <span data-icon={name} className={className} {...props} />;
    return Icon;
  };
  return {
    AlertCircle: mockIcon('AlertCircle'),
    Smartphone: mockIcon('Smartphone'),
    Monitor: mockIcon('Monitor'),
    RefreshCw: mockIcon('RefreshCw'),
  };
});

// Mock cn utility
vi.mock('../../../lib/utils', () => ({
  cn: (...classes: any[]) => classes.filter(Boolean).join(' '),
}));

// Mock all child section components to simplify testing
vi.mock('../../sections/HeroFullscreen', () => ({
  default: ({ section }: any) => (
    <div data-testid="preview-section" data-type="hero_fullscreen">
      <span data-testid="section-title-resolved">{section.content.title}</span>
      <span data-testid="section-subtitle-resolved">{section.content.subtitle}</span>
    </div>
  ),
}));

vi.mock('../../sections/HeritageSplit', () => ({
  default: ({ section }: any) => (
    <div data-testid="preview-section" data-type="heritage_split">
      <span>{section.content.title}</span>
    </div>
  ),
}));

vi.mock('../../sections/BentoServices', () => ({
  default: ({ section }: any) => (
    <div data-testid="preview-section" data-type="bento_services">
      <span>{section.content.title}</span>
    </div>
  ),
}));

vi.mock('../../sections/Marquee', () => ({
  Marquee: ({ section }: any) => (
    <div data-testid="preview-section" data-type="values_marquee">
      <span>{section.content.title}</span>
    </div>
  ),
}));

vi.mock('../../sections/MasonryGallery', () => ({
  default: ({ section }: any) => (
    <div data-testid="preview-section" data-type="masonry_gallery">
      <span>{section.content.title}</span>
    </div>
  ),
}));

vi.mock('../../sections/PricingTiers', () => ({
  default: ({ section }: any) => (
    <div data-testid="preview-section" data-type="pricing_tiers">
      <span>{section.content.title}</span>
    </div>
  ),
}));

vi.mock('../../sections/TestimonialCarousel', () => ({
  default: ({ section }: any) => (
    <div data-testid="preview-section" data-type="testimonial_carousel">
      <span>{section.content.title}</span>
    </div>
  ),
}));

vi.mock('../../sections/CTADark', () => ({
  default: ({ section }: any) => (
    <div data-testid="preview-section" data-type="cta_dark">
      <span>{section.content.title}</span>
    </div>
  ),
}));

vi.mock('../../sections/FooterModular', () => ({
  default: ({ section }: any) => (
    <div data-testid="preview-section" data-type="footer_modular">
      <span>{section.content.title}</span>
    </div>
  ),
}));

vi.mock('../../sections/NewsSection', () => ({
  default: ({ section }: any) => (
    <div data-testid="preview-section" data-type="news_section">
      <span>{section.content.title}</span>
    </div>
  ),
}));

// ─── Helpers ─────────────────────────────────────────────────────────────────

const renderLivePreview = (section: Partial<ShowcaseSection>, activeLang: 'fr' | 'en' | 'es' | 'ar' = 'fr') =>
  render(<LivePreview section={section} activeLang={activeLang} />);

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('LivePreview', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── All 10 section types ──────────────────────────────────────────────────

  describe('Section type rendering', () => {
    it.each(sectionsByType)('renders $type section', ({ type }) => {
      const section = sectionOfType(type);
      renderLivePreview(section);

      const previewEl = screen.getByTestId('preview-section');
      expect(previewEl).toBeTruthy();
      expect(previewEl.getAttribute('data-type')).toBe(type);
    });

    it('renders hero_fullscreen with title and subtitle', () => {
      renderLivePreview(sectionOfType('hero_fullscreen'));
      expect(screen.getByTestId('section-title-resolved').textContent).toBe('Titre FR');
      expect(screen.getByTestId('section-subtitle-resolved').textContent).toBe('Sous-titre FR');
    });

    it('renders heritage_split section', () => {
      renderLivePreview(sectionOfType('heritage_split'));
      expect(screen.getByTestId('preview-section').getAttribute('data-type')).toBe('heritage_split');
    });

    it('renders bento_services section', () => {
      renderLivePreview(sectionOfType('bento_services'));
      expect(screen.getByTestId('preview-section').getAttribute('data-type')).toBe('bento_services');
    });

    it('renders values_marquee section', () => {
      renderLivePreview(sectionOfType('values_marquee'));
      expect(screen.getByTestId('preview-section').getAttribute('data-type')).toBe('values_marquee');
    });

    it('renders masonry_gallery section', () => {
      renderLivePreview(sectionOfType('masonry_gallery'));
      expect(screen.getByTestId('preview-section').getAttribute('data-type')).toBe('masonry_gallery');
    });

    it('renders pricing_tiers section', () => {
      renderLivePreview(sectionOfType('pricing_tiers'));
      expect(screen.getByTestId('preview-section').getAttribute('data-type')).toBe('pricing_tiers');
    });

    it('renders testimonial_carousel section', () => {
      renderLivePreview(sectionOfType('testimonial_carousel'));
      expect(screen.getByTestId('preview-section').getAttribute('data-type')).toBe('testimonial_carousel');
    });

    it('renders cta_dark section', () => {
      renderLivePreview(sectionOfType('cta_dark'));
      expect(screen.getByTestId('preview-section').getAttribute('data-type')).toBe('cta_dark');
    });

    it('renders footer_modular section', () => {
      renderLivePreview(sectionOfType('footer_modular'));
      expect(screen.getByTestId('preview-section').getAttribute('data-type')).toBe('footer_modular');
    });

    it('renders news_section section', () => {
      renderLivePreview(sectionOfType('news_section'));
      expect(screen.getByTestId('preview-section').getAttribute('data-type')).toBe('news_section');
    });
  });

  // ── Unknown / edge case types ──────────────────────────────────────────────

  describe('Edge cases', () => {
    it('returns null for an unknown section type', () => {
      const unknownSection = baseSection({ type: 'unknown_type' as any });
      const { container } = renderLivePreview(unknownSection);
      // The component renders the shell (header + stage), but renderContent returns null
      // so there should be no data-testid="preview-section"
      expect(screen.queryByTestId('preview-section')).toBeNull();
      // But the shell UI should still be visible
      expect(screen.getByText('LIVE')).toBeTruthy();
    });

    it('handles missing content gracefully', () => {
      const section = baseSection({
        type: 'hero_fullscreen',
        content: undefined as any,
      });
      renderLivePreview(section);
      // Should render without crashing, title resolves to empty string
      expect(screen.getByTestId('preview-section')).toBeTruthy();
      expect(screen.getByTestId('section-title-resolved').textContent).toBe('');
    });

    it('handles missing items gracefully', () => {
      const section = baseSection({
        type: 'pricing_tiers',
        content: {
          ...baseSection().content,
          items: undefined as any,
        },
      });
      renderLivePreview(section);
      expect(screen.getByTestId('preview-section')).toBeTruthy();
    });

    it('handles missing media gracefully', () => {
      const section = baseSection({
        type: 'hero_fullscreen',
        media: undefined as any,
      });
      renderLivePreview(section);
      expect(screen.getByTestId('preview-section')).toBeTruthy();
    });
  });

  // ── View mode toggle ──────────────────────────────────────────────────────

  describe('View mode toggle', () => {
    it('starts in desktop view by default', () => {
      const { container } = renderLivePreview(sectionOfType('hero_fullscreen'));
      // Desktop button should be active (has 'bg-white shadow-sm text-gold' class)
      const desktopBtn = container.querySelector('[data-icon="Monitor"]')?.parentElement;
      expect(desktopBtn?.className).toContain('bg-white');
    });

    it('switches to mobile view when clicking the smartphone button', () => {
      const { container } = renderLivePreview(sectionOfType('hero_fullscreen'));
      const mobileBtn = container.querySelector('[data-icon="Smartphone"]')?.parentElement;
      fireEvent.click(mobileBtn!);
      expect(mobileBtn?.className).toContain('bg-white');
    });

    it('switches back to desktop view after mobile', () => {
      const { container } = renderLivePreview(sectionOfType('hero_fullscreen'));
      const mobileBtn = container.querySelector('[data-icon="Smartphone"]')?.parentElement;
      const desktopBtn = container.querySelector('[data-icon="Monitor"]')?.parentElement;

      // Switch to mobile
      fireEvent.click(mobileBtn!);
      expect(mobileBtn?.className).toContain('bg-white');

      // Switch back to desktop
      fireEvent.click(desktopBtn!);
      expect(desktopBtn?.className).toContain('bg-white');
    });

    it('adds mobile device classes when in mobile mode', () => {
      const { container } = renderLivePreview(sectionOfType('hero_fullscreen'));
      const mobileBtn = container.querySelector('[data-icon="Smartphone"]')?.parentElement;

      fireEvent.click(mobileBtn!);

      // The device wrapper should have w-[375px] h-[667px] rounded-[40px] classes for mobile
      const deviceWrapper = container.querySelector('.transition-all.duration-700');
      expect(deviceWrapper?.className).toContain('w-[375px]');
      expect(deviceWrapper?.className).toContain('rounded-[40px]');
    });
  });

  // ── Language resolution ───────────────────────────────────────────────────

  describe('Language resolution', () => {
    it('resolves content in French by default', () => {
      renderLivePreview(sectionOfType('hero_fullscreen'));
      expect(screen.getByTestId('section-title-resolved').textContent).toBe('Titre FR');
      expect(screen.getByTestId('section-subtitle-resolved').textContent).toBe('Sous-titre FR');
    });

    it('resolves content in English when activeLang is en', () => {
      renderLivePreview(sectionOfType('hero_fullscreen'), 'en');
      expect(screen.getByTestId('section-title-resolved').textContent).toBe('Title EN');
      expect(screen.getByTestId('section-subtitle-resolved').textContent).toBe('Subtitle EN');
    });

    it('resolves content in Spanish when activeLang is es', () => {
      renderLivePreview(sectionOfType('hero_fullscreen'), 'es');
      expect(screen.getByTestId('section-title-resolved').textContent).toBe('Título ES');
    });

    it('resolves content in Arabic when activeLang is ar', () => {
      renderLivePreview(sectionOfType('hero_fullscreen'), 'ar');
      expect(screen.getByTestId('section-title-resolved').textContent).toBe('عنوان AR');
    });

    it('falls back to French when a language is not available', () => {
      const section = baseSection({
        type: 'hero_fullscreen',
        content: {
          title: { fr: 'Uniquement FR', en: '', es: '', ar: '' },
          subtitle: { fr: 'Sous-titre FR', en: '', es: '', ar: '' },
        },
      });
      renderLivePreview(section, 'es');
      expect(screen.getByTestId('section-title-resolved').textContent).toBe('Uniquement FR');
    });
  });

  // ── UI Elements ────────────────────────────────────────────────────────────

  describe('UI elements', () => {
    it('shows the preview header with LIVE indicator', () => {
      renderLivePreview(sectionOfType('hero_fullscreen'));
      expect(screen.getByText('LIVE')).toBeTruthy();
    });

    it('shows the SYNC indicator', () => {
      renderLivePreview(sectionOfType('hero_fullscreen'));
      expect(screen.getByText('SYNC')).toBeTruthy();
    });

    it('shows the preview note at the bottom', () => {
      renderLivePreview(sectionOfType('hero_fullscreen'));
      expect(screen.getByText('PREVIEW NOTE')).toBeTruthy();
    });

    it('shows desktop and mobile toggle buttons', () => {
      const { container } = renderLivePreview(sectionOfType('hero_fullscreen'));
      expect(container.querySelector('[data-icon="Monitor"]')).toBeTruthy();
      expect(container.querySelector('[data-icon="Smartphone"]')).toBeTruthy();
    });

    it('shows the refresh icon in the header', () => {
      const { container } = renderLivePreview(sectionOfType('hero_fullscreen'));
      expect(container.querySelector('[data-icon="RefreshCw"]')).toBeTruthy();
    });
  });
});
