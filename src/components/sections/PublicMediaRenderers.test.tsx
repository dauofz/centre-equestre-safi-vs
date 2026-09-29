import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { render } from '@testing-library/react';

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

import HeroFullscreen from './HeroFullscreen';
import MasonryGallery from './MasonryGallery';

describe('Public Media Renderers Tests (Requirement 4 - Read-only without modifying renderers)', () => {

  // ── 1. Hero Image ──────────────────────────────────────────────────────────
  it('1. Hero image : renders user image when media.type="image" and media.url is present', () => {
    const section: any = {
      heading: 'Centre Équestre de Safi',
      layout: { bgType: 'dark', alignment: 'center', containerWidth: 'standard' },
      effects: {},
      media: {
        type: 'image',
        url: 'https://images.unsplash.com/photo-horse-hero.jpg',
      },
    };

    const { container } = render(<HeroFullscreen section={section} isPreview />);
    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    expect(img?.src).toContain('photo-horse-hero.jpg');
    // Ensure no video is rendered
    expect(container.querySelector('video')).toBeNull();
  });

  // ── 2. Hero Vidéo ──────────────────────────────────────────────────────────
  it('2. Hero vidéo : renders video element when media.type="video" and media.url is present', () => {
    const section: any = {
      heading: 'Immersion Équestre',
      layout: { bgType: 'dark', alignment: 'center', containerWidth: 'standard' },
      effects: {},
      media: {
        type: 'video',
        url: 'https://assets.mixkit.co/videos/preview/mixkit-horse-running.mp4',
      },
    };

    const { container } = render(<HeroFullscreen section={section} isPreview />);
    const video = container.querySelector('video');
    expect(video).not.toBeNull();
    expect(video?.src).toContain('mixkit-horse-running.mp4');
  });

  // ── 3. Hero Carrousel ──────────────────────────────────────────────────────
  it('3. Hero carrousel : renders carousel slides based on media.urls', () => {
    const carouselUrls = [
      'https://images.unsplash.com/slide-1.jpg',
      'https://images.unsplash.com/slide-2.jpg',
      'https://images.unsplash.com/slide-3.jpg',
      'https://images.unsplash.com/slide-4.jpg',
      'https://images.unsplash.com/slide-5.jpg',
    ];

    const section: any = {
      heading: 'Nos Équidés',
      layout: { bgType: 'dark', alignment: 'center', containerWidth: 'standard' },
      effects: {},
      media: {
        type: 'carousel',
        urls: carouselUrls,
        autoPlay: true,
      },
    };

    const { container } = render(<HeroFullscreen section={section} isPreview />);
    // Glide carousel track exists
    const track = container.querySelector('[data-glide-el="track"]');
    expect(track).not.toBeNull();

    // The slides in the carousel must contain user's uploaded images
    const images = Array.from(container.querySelectorAll('img')).map(el => el.src);
    expect(images.some(src => src.includes('slide-1.jpg'))).toBe(true);
    expect(images.some(src => src.includes('slide-2.jpg'))).toBe(true);
  });

  // ── 4. Fallback sans média ────────────────────────────────────────────────
  it('4. Fallback sans média : does not leak broken images or default placeholders when media is empty', () => {
    const section: any = {
      heading: 'Section Épurée',
      layout: { bgType: 'dark', alignment: 'center', containerWidth: 'standard' },
      effects: {},
      media: {
        type: 'image',
        url: '',
      },
    };

    const { container } = render(<HeroFullscreen section={section} isPreview />);
    // No img or video element should exist for hero when url is empty
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('video')).toBeNull();
  });

  it('4b. Hero carrousel legacy fallback : gracefully falls back to media.url if urls is absent', () => {
    const section: any = {
      heading: 'Carrousel Ancien Format',
      layout: { bgType: 'dark', alignment: 'center', containerWidth: 'standard' },
      effects: {},
      media: {
        type: 'carousel',
        url: 'https://images.unsplash.com/photo-single-legacy.jpg',
        // urls is absent
      },
    };

    const { container } = render(<HeroFullscreen section={section} isPreview />);
    const images = Array.from(container.querySelectorAll('img')).map(el => el.src);
    expect(images.some(src => src.includes('photo-single-legacy.jpg'))).toBe(true);
  });

  // ── 5. Ordre réel de masonry_gallery ──────────────────────────────────────
  it('5. Ordre réel de masonry_gallery : renders items in the exact order of content.items', () => {
    const section: any = {
      type: 'masonry_gallery',
      layout: { bgType: 'light', containerWidth: 'standard' },
      effects: {},
      content: {
        title: 'Galerie du Haras',
        items: [
          { imageUrl: 'https://example.com/gallery-01.jpg', order: 10, type: 'image' },
          { imageUrl: 'https://example.com/gallery-02.jpg', order: 20, type: 'image' },
          { imageUrl: 'https://example.com/gallery-03.jpg', order: 30, type: 'image' },
        ],
      },
    };

    const { container } = render(<MasonryGallery section={section} isPreview />);
    const imgs = Array.from(container.querySelectorAll('img')).map(img => img.src);
    
    expect(imgs.length).toBe(3);
    expect(imgs[0]).toContain('gallery-01.jpg');
    expect(imgs[1]).toContain('gallery-02.jpg');
    expect(imgs[2]).toContain('gallery-03.jpg');
  });

  // ── 6. Suppression réellement absente du rendu ────────────────────────────
  it('6. Suppression : deleted item is strictly absent from the public DOM', () => {
    // 3 initial items
    const initialSection: any = {
      type: 'masonry_gallery',
      layout: { bgType: 'light' },
      effects: {},
      content: {
        items: [
          { imageUrl: 'https://example.com/photo-keep-1.jpg', type: 'image' },
          { imageUrl: 'https://example.com/photo-to-delete.jpg', type: 'image' },
          { imageUrl: 'https://example.com/photo-keep-2.jpg', type: 'image' },
        ],
      },
    };

    const { rerender, container } = render(<MasonryGallery section={initialSection} isPreview />);
    expect(container.querySelectorAll('img').length).toBe(3);

    // After deletion of photo-to-delete.jpg
    const updatedSection: any = {
      ...initialSection,
      content: {
        items: [
          { imageUrl: 'https://example.com/photo-keep-1.jpg', type: 'image' },
          { imageUrl: 'https://example.com/photo-keep-2.jpg', type: 'image' },
        ],
      },
    };

    rerender(<MasonryGallery section={updatedSection} isPreview />);
    const remainingImgs = Array.from(container.querySelectorAll('img')).map(img => img.src);
    expect(remainingImgs.length).toBe(2);
    expect(remainingImgs.some(src => src.includes('photo-to-delete.jpg'))).toBe(false);
  });
});
