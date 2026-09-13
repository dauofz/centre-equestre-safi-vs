import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';

// Mock i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'fr' },
  }),
}));

// Mock motion/react with Proxy using vi.hoisted
const { motionMock } = vi.hoisted(() => {
  const mock = new Proxy({}, {
    get: (_, prop: string) => {
      return ({ children, ...props }: any) => {
        return React.createElement(prop, props, children);
      };
    }
  });
  return { motionMock: mock };
});

vi.mock('motion/react', () => ({
  default: { motion: motionMock },
  motion: motionMock,
  AnimatePresence: ({ children }: any) => <>{children}</>,
  useScroll: () => ({ scrollYProgress: { get: () => 0 } }),
  useTransform: () => 0,
  useReducedMotion: () => false,
}));

// Mock DataContext for NewsSection
vi.mock('../../context/DataContext', () => ({
  useData: () => ({
    news: [],
  }),
}));

vi.mock('../ui/MotionLazy', () => ({
  MotionLazy: ({ component, children, ...props }: any) => {
    const Tag = component?.replace('motion.', '') || 'div';
    return React.createElement(Tag, props, children);
  },
}));

vi.mock('../ui/Button', () => ({
  Button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
}));

vi.mock('../../lib/utils', async (importOriginal) => {
  const actual: any = await importOriginal();
  return {
    ...actual,
    cn: (...args: any[]) => args.filter(Boolean).join(' '),
    scrollToId: vi.fn(),
  };
});

// Components under test
import HeroFullscreen from './HeroFullscreen';
import BentoServices from './BentoServices';
import HeritageSplit from './HeritageSplit';
import MasonryGallery from './MasonryGallery';
import CTADark from './CTADark';
import TestimonialCarousel from './TestimonialCarousel';
import NewsSection from './NewsSection';
import FooterModular from './FooterModular';

describe('Showcase Cards Media Support (Photos, Videos & No Default Leaks)', () => {

  // ── 1. HeroFullscreen ──────────────────────────────────────────────────────
  describe('HeroFullscreen', () => {
    it('renders user uploaded image when type is image', () => {
      const section: any = {
        heading: 'Bienvenue',
        layout: { bgType: 'dark' },
        effects: {},
        media: {
          type: 'image',
          url: 'https://res.cloudinary.com/dzr6lpztb/image/upload/user-hero.jpg',
        },
      };

      const { container } = render(<HeroFullscreen section={section} isPreview />);
      const img = container.querySelector('img');
      expect(img).not.toBeNull();
      expect(img?.src).toContain('user-hero.jpg');
    });

    it('renders user uploaded video when type is video', () => {
      const section: any = {
        heading: 'Bienvenue',
        layout: { bgType: 'dark' },
        effects: {},
        media: {
          type: 'video',
          url: 'https://res.cloudinary.com/dzr6lpztb/video/upload/user-video.mp4',
        },
      };

      const { container } = render(<HeroFullscreen section={section} isPreview />);
      const video = container.querySelector('video');
      expect(video).not.toBeNull();
      expect(video?.src).toContain('user-video.mp4');
    });

    it('renders multiple slides in carousel mode', () => {
      const section: any = {
        heading: 'Bienvenue',
        layout: { bgType: 'dark' },
        effects: {},
        media: {
          type: 'carousel',
          urls: [
            'https://res.cloudinary.com/dzr6lpztb/image/upload/slide1.jpg',
            'https://res.cloudinary.com/dzr6lpztb/image/upload/slide2.jpg',
          ],
        },
      };

      const { container } = render(<HeroFullscreen section={section} isPreview />);
      const imgs = container.querySelectorAll('img');
      expect(imgs.length).toBe(2);
      expect(imgs[0].src).toContain('slide1.jpg');
      expect(imgs[1].src).toContain('slide2.jpg');
    });

    it('renders video elements when slides contain video URLs in carousel mode', () => {
      const section: any = {
        heading: 'Hero Mixte',
        layout: { bgType: 'dark' },
        effects: {},
        media: {
          type: 'carousel',
          urls: [
            'https://example.com/slide1.jpg',
            'https://example.com/video1.mp4',
          ],
        },
      };

      const { container } = render(<HeroFullscreen section={section} isPreview />);
      const vids = container.querySelectorAll('video');
      expect(vids.length).toBeGreaterThan(0);
      const mainVid = Array.from(vids).find(v => v.src.includes('video1.mp4'));
      expect(mainVid).toBeDefined();

      const imgs = container.querySelectorAll('img');
      expect(imgs.length).toBe(1);
      expect(imgs[0].src).toContain('slide1.jpg');
    });

    it('does NOT render default hero placeholder image when media URL is empty', () => {
      const section: any = {
        heading: 'Sans Image',
        layout: { bgType: 'dark' },
        effects: {},
        media: {
          type: 'image',
          url: '',
        },
      };

      const { container } = render(<HeroFullscreen section={section} isPreview />);
      const img = container.querySelector('img');
      expect(img).toBeNull();
    });

    it('supports fit="smart" with ambient blur backdrop and uncropped object-contain foreground', () => {
      const section: any = {
        heading: 'Cavalier',
        layout: { bgType: 'dark' },
        effects: {},
        media: {
          type: 'carousel',
          fit: 'smart',
          urls: [
            'https://res.cloudinary.com/dzr6lpztb/image/upload/jumping.jpg',
          ],
        },
      };

      const { container } = render(<HeroFullscreen section={section} isPreview />);
      const backdrop = container.querySelector('div[aria-hidden="true"]');
      expect(backdrop).not.toBeNull();
      expect(backdrop?.className).toContain('blur-');
      const foregroundImg = container.querySelector('img');
      expect(foregroundImg).not.toBeNull();
      expect(foregroundImg?.className).toContain('object-contain');
      expect(foregroundImg?.src).toContain('jumping.jpg');
    });

    it('supports fit="contain" without cropping the photo', () => {
      const section: any = {
        heading: 'Saut d’obstacle',
        layout: { bgType: 'dark' },
        effects: {},
        media: {
          type: 'image',
          fit: 'contain',
          url: 'https://res.cloudinary.com/dzr6lpztb/image/upload/horse.jpg',
        },
      };

      const { container } = render(<HeroFullscreen section={section} isPreview />);
      const img = container.querySelector('img');
      expect(img).not.toBeNull();
      expect(img?.className).toContain('object-contain');
    });

    it('supports position="top" to prevent cutting off heads in cover mode', () => {
      const section: any = {
        heading: 'Cavalier tête haute',
        layout: { bgType: 'dark' },
        effects: {},
        media: {
          type: 'image',
          fit: 'cover',
          position: 'top',
          url: 'https://res.cloudinary.com/dzr6lpztb/image/upload/rider.jpg',
        },
      };

      const { container } = render(<HeroFullscreen section={section} isPreview />);
      const img = container.querySelector('img');
      expect(img).not.toBeNull();
      expect(img?.className).toContain('object-cover');
      expect(img?.className).toContain('object-top');
    });

    it('renders Prev and Next interactive navigation buttons in carousel mode', () => {
      const section: any = {
        heading: 'Carrousel Hero',
        layout: { bgType: 'dark' },
        effects: {},
        media: {
          type: 'carousel',
          urls: [
            'https://res.cloudinary.com/dzr6lpztb/image/upload/slideA.jpg',
            'https://res.cloudinary.com/dzr6lpztb/image/upload/slideB.jpg',
          ],
        },
      };

      const { container } = render(<HeroFullscreen section={section} isPreview />);
      const prevBtn = container.querySelector('button[aria-label="Diapositive précédente"]');
      const nextBtn = container.querySelector('button[aria-label="Diapositive suivante"]');
      expect(prevBtn).not.toBeNull();
      expect(nextBtn).not.toBeNull();

      // Check initial slide
      const imgs = container.querySelectorAll('img');
      expect(imgs[0].className).toContain('opacity-100');
      expect(imgs[1].className).toContain('opacity-0');

      // Click Next
      fireEvent.click(nextBtn!);
      expect(imgs[0].className).toContain('opacity-0');
      expect(imgs[1].className).toContain('opacity-100');

      // Click Prev
      fireEvent.click(prevBtn!);
      expect(imgs[0].className).toContain('opacity-100');
      expect(imgs[1].className).toContain('opacity-0');
    });

    it('supports multiple transition effects (slide, zoom, blur, vertical, flip)', () => {
      const transitions = ['slide', 'zoom', 'blur', 'vertical', 'flip'] as const;
      for (const trans of transitions) {
        const section: any = {
          heading: `Carrousel ${trans}`,
          layout: { bgType: 'dark' },
          effects: {},
          media: {
            type: 'carousel',
            transition: trans,
            urls: [
              'https://res.cloudinary.com/dzr6lpztb/image/upload/slideA.jpg',
              'https://res.cloudinary.com/dzr6lpztb/image/upload/slideB.jpg',
            ],
          },
        };

        const { container } = render(<HeroFullscreen section={section} isPreview />);
        const imgs = container.querySelectorAll('img');
        expect(imgs.length).toBe(2);
        expect(imgs[0].className).toContain('opacity-100');
        expect(imgs[1].className).toContain('opacity-0');

        if (trans === 'slide') {
          expect(imgs[0].className).toContain('translate-x-0');
        } else if (trans === 'vertical') {
          expect(imgs[0].className).toContain('translate-y-0');
        } else if (trans === 'blur') {
          expect(imgs[0].className).toContain('blur-0');
        }
      }
    });
  });

  // ── 2. BentoServices ────────────────────────────────────────────────────────
  describe('BentoServices', () => {
    it('renders card with user uploaded photo with visible opacity (opacity-80)', () => {
      const section: any = {
        layout: { bgType: 'light', containerWidth: 'standard', spacing: 'standard' },
        effects: {},
        content: {
          title: 'Nos Services',
          items: [
            {
              id: 'item-1',
              title: 'Dressage',
              imageUrl: 'https://res.cloudinary.com/dzr6lpztb/image/upload/dressage.jpg',
              type: 'image',
            },
          ],
        },
      };

      const { container } = render(<BentoServices section={section} isPreview />);
      const img = container.querySelector('img');
      expect(img).not.toBeNull();
      expect(img?.src).toContain('dressage.jpg');
      expect(img?.className).toContain('opacity-80');
    });

    it('renders card with user uploaded video with visible opacity (opacity-80)', () => {
      const section: any = {
        layout: { bgType: 'light', containerWidth: 'standard', spacing: 'standard' },
        effects: {},
        content: {
          title: 'Nos Services',
          items: [
            {
              id: 'item-video',
              title: 'Saut Obstacle',
              imageUrl: 'https://res.cloudinary.com/dzr6lpztb/video/upload/cso.mp4',
              type: 'video',
            },
          ],
        },
      };

      const { container } = render(<BentoServices section={section} isPreview />);
      const video = container.querySelector('video');
      expect(video).not.toBeNull();
      expect(video?.src).toContain('cso.mp4');
      expect(video?.className).toContain('opacity-80');
    });

    it('renders card without image/video cleanly when no media is provided', () => {
      const section: any = {
        layout: { bgType: 'light', containerWidth: 'standard', spacing: 'standard' },
        effects: {},
        content: {
          title: 'Nos Services',
          items: [
            {
              id: 'item-clean',
              title: 'Pension Équestre',
            },
          ],
        },
      };

      const { container } = render(<BentoServices section={section} isPreview />);
      expect(container.querySelector('img')).toBeNull();
      expect(container.querySelector('video')).toBeNull();
      expect(screen.getByText('Pension Équestre')).toBeDefined();
    });
  });

  // ── 3. HeritageSplit ────────────────────────────────────────────────────────
  describe('HeritageSplit', () => {
    it('renders user uploaded photo', () => {
      const section: any = {
        layout: { bgType: 'light', containerWidth: 'standard' },
        effects: {},
        content: { title: 'Notre Histoire' },
        media: {
          type: 'image',
          url: 'https://res.cloudinary.com/dzr6lpztb/image/upload/heritage.jpg',
        },
      };

      const { container } = render(<HeritageSplit section={section} isPreview />);
      const imgs = container.querySelectorAll('img');
      expect(imgs.length).toBeGreaterThanOrEqual(1);
      const mainImg = Array.from(imgs).find(i => i.src.includes('heritage.jpg'));
      expect(mainImg).toBeDefined();
      // Verifies the photo adapts to the allocated container surface with object-cover by default
      expect(mainImg?.className).toContain('object-cover');
      expect(mainImg?.className).toContain('w-full');
      expect(mainImg?.className).toContain('h-full');
    });

    it('adapts photo fit mode when fit is contain or smart', () => {
      const sectionContain: any = {
        layout: { bgType: 'light', containerWidth: 'standard' },
        effects: {},
        content: { title: 'Notre Histoire' },
        media: {
          type: 'image',
          url: 'https://res.cloudinary.com/dzr6lpztb/image/upload/heritage.jpg',
          fit: 'contain',
          position: 'top',
        },
      };

      const { container } = render(<HeritageSplit section={sectionContain} isPreview />);
      const imgs = container.querySelectorAll('img');
      const mainImg = Array.from(imgs).find(i => i.src.includes('heritage.jpg') && !i.className.includes('blur-2xl'));
      expect(mainImg).toBeDefined();
      expect(mainImg?.className).toContain('object-contain');
      expect(mainImg?.className).toContain('object-top');
    });

    it('renders user uploaded video with proper surface adaptation', () => {
      const section: any = {
        layout: { bgType: 'light', containerWidth: 'standard' },
        effects: {},
        content: { title: 'Notre Histoire' },
        media: {
          type: 'video',
          url: 'https://res.cloudinary.com/dzr6lpztb/video/upload/heritage.mp4',
        },
      };

      const { container } = render(<HeritageSplit section={section} isPreview />);
      const video = container.querySelector('video');
      expect(video).not.toBeNull();
      expect(video?.src).toContain('heritage.mp4');
      expect(video?.className).toContain('object-cover');
    });

    it('does NOT render default hero placeholder photo when media URL is empty', () => {
      const section: any = {
        layout: { bgType: 'light', containerWidth: 'standard' },
        effects: {},
        content: { title: 'Notre Histoire' },
        media: {
          type: 'image',
          url: '',
        },
      };

      const { container } = render(<HeritageSplit section={section} isPreview />);
      const img = container.querySelector('img');
      expect(img).toBeNull();
      expect(screen.getByText('Aucun média')).toBeDefined();
    });
  });

  // ── 4. MasonryGallery ───────────────────────────────────────────────────────
  describe('MasonryGallery', () => {
    it('renders user photos and videos in masonry grid', () => {
      const section: any = {
        layout: { bgType: 'light', containerWidth: 'wide', columns: 3 },
        effects: {},
        content: {
          title: 'Galerie',
          items: [
            { caption: 'Photo 1', imageUrl: 'https://res.cloudinary.com/dzr6lpztb/image/upload/p1.jpg', type: 'image' },
            { caption: 'Vidéo 1', imageUrl: 'https://res.cloudinary.com/dzr6lpztb/video/upload/v1.mp4', type: 'video' },
          ],
        },
      };

      const { container } = render(<MasonryGallery section={section} isPreview />);
      const img = container.querySelector('img');
      const video = container.querySelector('video');
      expect(img).not.toBeNull();
      expect(img?.src).toContain('p1.jpg');
      // Photos adapt to the masonry column surface with object-cover and natural fluid height
      expect(img?.className).toContain('object-cover');
      expect(img?.className).toContain('w-full');
      expect(img?.className).toContain('h-auto');
      expect(video).not.toBeNull();
      expect(video?.src).toContain('v1.mp4');
      expect(video?.className).toContain('object-cover');
      expect(video?.className).toContain('w-full');
      expect(video?.className).toContain('h-auto');
    });

    it('shows empty gallery placeholder message when no items exist, without loading external photos', () => {
      const section: any = {
        layout: { bgType: 'light', containerWidth: 'wide', columns: 3 },
        effects: {},
        content: {
          title: 'Galerie',
          items: [],
        },
      };

      const { container } = render(<MasonryGallery section={section} isPreview />);
      expect(container.querySelector('img')).toBeNull();
      expect(screen.getByText('Aucune image disponible dans cette galerie')).toBeDefined();
    });
  });

  // ── 5. CTADark ──────────────────────────────────────────────────────────────
  describe('CTADark', () => {
    it('renders user background photo when media.url is provided', () => {
      const section: any = {
        layout: { bgType: 'dark', containerWidth: 'standard' },
        effects: {},
        content: { title: 'Rejoignez-nous' },
        media: {
          type: 'image',
          url: 'https://res.cloudinary.com/dzr6lpztb/image/upload/cta-bg.jpg',
        },
      };

      const { container } = render(<CTADark section={section} isPreview />);
      const img = container.querySelector('img');
      expect(img).not.toBeNull();
      expect(img?.src).toContain('cta-bg.jpg');
    });

    it('renders user background video when media.url is provided and type is video', () => {
      const section: any = {
        layout: { bgType: 'dark', containerWidth: 'standard' },
        effects: {},
        content: { title: 'Rejoignez-nous' },
        media: {
          type: 'video',
          url: 'https://res.cloudinary.com/dzr6lpztb/video/upload/cta-video.mp4',
        },
      };

      const { container } = render(<CTADark section={section} isPreview />);
      const video = container.querySelector('video');
      expect(video).not.toBeNull();
      expect(video?.src).toContain('cta-video.mp4');
    });

    it('does not render background media if media.url is not provided', () => {
      const section: any = {
        layout: { bgType: 'dark', containerWidth: 'standard' },
        effects: {},
        content: { title: 'Rejoignez-nous' },
        media: {},
      };

      const { container } = render(<CTADark section={section} isPreview />);
      expect(container.querySelector('img')).toBeNull();
      expect(container.querySelector('video')).toBeNull();
    });
  });

  // ── 6. TestimonialCarousel ──────────────────────────────────────────────────
  describe('TestimonialCarousel', () => {
    it('renders user avatar photo when avatarUrl is provided', () => {
      const section: any = {
        layout: { bgType: 'light', containerWidth: 'standard', columns: 1 },
        effects: {},
        content: {
          title: 'Témoignages',
          items: [
            {
              authorName: 'Sarah Dupont',
              quote: 'Super expérience!',
              avatarUrl: 'https://res.cloudinary.com/dzr6lpztb/image/upload/sarah.jpg',
            },
          ],
        },
      };

      const { container } = render(<TestimonialCarousel section={section} isPreview />);
      const img = container.querySelector('img');
      expect(img).not.toBeNull();
      expect(img?.src).toContain('sarah.jpg');
    });

    it('renders author initials when no avatar photo is provided (no unwanted default image)', () => {
      const section: any = {
        layout: { bgType: 'light', containerWidth: 'standard', columns: 1 },
        effects: {},
        content: {
          title: 'Témoignages',
          items: [
            {
              authorName: 'Karim Mansouri',
              quote: 'Un club formidable',
            },
          ],
        },
      };

      const { container } = render(<TestimonialCarousel section={section} isPreview />);
      expect(container.querySelector('img')).toBeNull();
      expect(screen.getByText('K')).toBeDefined();
    });
  });

  // ── 7. NewsSection ──────────────────────────────────────────────────────────
  describe('NewsSection', () => {
    it('renders user configured news items with photo', () => {
      const section: any = {
        layout: { bgType: 'light', containerWidth: 'standard' },
        effects: {},
        content: {
          title: 'Actualités',
          items: [
            {
              id: 'news-user-1',
              title: 'Concours de Printemps',
              description: 'Inscriptions ouvertes',
              imageUrl: 'https://res.cloudinary.com/dzr6lpztb/image/upload/concours.jpg',
            },
          ],
        },
      };

      const { container } = render(<NewsSection section={section} isPreview />);
      const img = container.querySelector('img');
      expect(img).not.toBeNull();
      expect(img?.src).toContain('concours.jpg');
      expect(screen.getByText('Concours de Printemps')).toBeDefined();
    });

    it('does not display Unsplash photos in default news when no user items exist', () => {
      const section: any = {
        layout: { bgType: 'light', containerWidth: 'standard' },
        effects: {},
        content: {
          title: 'Actualités',
        },
      };

      const { container } = render(<NewsSection section={section} isPreview />);
      const imgs = container.querySelectorAll('img');
      imgs.forEach(img => {
        expect(img.src).not.toContain('images.unsplash.com');
      });
    });
  });

  // ── 8. FooterModular ────────────────────────────────────────────────────────
  describe('FooterModular', () => {
    it('renders logo image when media.url is provided', () => {
      const section: any = {
        layout: { bgType: 'dark', containerWidth: 'wide' },
        effects: {},
        content: { title: 'Centre Équestre' },
        media: {
          type: 'image',
          url: 'https://res.cloudinary.com/dzr6lpztb/image/upload/logo.png',
        },
      };

      const { container } = render(<FooterModular section={section} isPreview />);
      const img = container.querySelector('img');
      expect(img).not.toBeNull();
      expect(img?.src).toContain('logo.png');
    });

    it('does not render logo img tag when media is not provided', () => {
      const section: any = {
        layout: { bgType: 'dark', containerWidth: 'wide' },
        effects: {},
        content: { title: 'Centre Équestre' },
      };

      const { container } = render(<FooterModular section={section} isPreview />);
      expect(container.querySelector('img')).toBeNull();
    });
  });

});
