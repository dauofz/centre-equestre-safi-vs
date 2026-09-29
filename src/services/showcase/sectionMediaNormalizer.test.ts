import { describe, it, expect } from 'vitest';
import {
  isLocalPreviewUrl,
  hasUnfinalizedMedia,
  normalizeSectionMedia,
  sanitizeSectionForFirestore,
} from './sectionMediaNormalizer';
import type { RawSectionMedia, ShowcaseSection } from '../../types/showcase';

describe('sectionMediaNormalizer Unit Tests (Requirements 1 & 2)', () => {
  // ── 1. isLocalPreviewUrl ────────────────────────────────────────────────────
  describe('isLocalPreviewUrl', () => {
    it('detects Data URLs and Blob URLs correctly', () => {
      expect(isLocalPreviewUrl('data:image/png;base64,iVBORw0KGgo=')).toBe(true);
      expect(isLocalPreviewUrl('data:video/mp4;base64,AAAAIGZ0eXA=')).toBe(true);
      expect(isLocalPreviewUrl('blob:http://localhost:3000/123-abc')).toBe(true);
    });

    it('returns false for remote and standard URLs', () => {
      expect(isLocalPreviewUrl('https://res.cloudinary.com/demo/image/upload/horse.jpg')).toBe(false);
      expect(isLocalPreviewUrl('http://example.com/video.mp4')).toBe(false);
      expect(isLocalPreviewUrl('')).toBe(false);
      expect(isLocalPreviewUrl(null)).toBe(false);
      expect(isLocalPreviewUrl(undefined)).toBe(false);
    });
  });

  // ── 2. Discriminated Union & Unidirectional Contract ────────────────────────
  describe('normalizeSectionMedia - Strict Discriminated Union', () => {
    it('normalizes Image mode: url only, urls is strictly undefined/omitted', () => {
      const raw: RawSectionMedia = {
        type: 'image',
        url: 'https://example.com/pure-blood.jpg',
        urls: ['https://example.com/stray-urls-array.jpg'],
        aspectRatio: '16/9',
      };

      const normalized = normalizeSectionMedia(raw, { allowLocalPreview: false });
      expect(normalized).toBeDefined();
      expect(normalized?.type).toBe('image');
      expect(normalized?.url).toBe('https://example.com/pure-blood.jpg');
      expect((normalized as any).urls).toBeUndefined();
      expect((normalized as any).transition).toBeUndefined();
      expect(normalized?.aspectRatio).toBe('16/9');
    });

    it('normalizes Video mode: url only, urls is strictly undefined/omitted', () => {
      const raw: RawSectionMedia = {
        type: 'video',
        url: 'https://example.com/gallop.mp4',
        urls: ['https://example.com/stray-urls.mp4'],
        autoPlay: true,
        aspectRatio: '16/9',
      };

      const normalized = normalizeSectionMedia(raw, { allowLocalPreview: false });
      expect(normalized).toBeDefined();
      expect(normalized?.type).toBe('video');
      expect(normalized?.url).toBe('https://example.com/gallop.mp4');
      expect((normalized as any).urls).toBeUndefined();
      expect((normalized as any).transition).toBeUndefined();
      expect(normalized?.autoPlay).toBe(true);
    });

    it('normalizes Carousel mode: urls only, url is strictly undefined/omitted', () => {
      const raw: RawSectionMedia = {
        type: 'carousel',
        urls: ['https://example.com/slide1.jpg', 'https://example.com/slide2.jpg'],
        url: 'https://example.com/stray-url.jpg',
        autoPlay: true,
        autoPlayDelay: 4000,
        transition: 'slide',
      };

      const normalized = normalizeSectionMedia(raw, { allowLocalPreview: false });
      expect(normalized).toBeDefined();
      expect(normalized?.type).toBe('carousel');
      expect(normalized?.urls).toEqual(['https://example.com/slide1.jpg', 'https://example.com/slide2.jpg']);
      expect((normalized as any).url).toBeUndefined();
      expect(normalized?.autoPlay).toBe(true);
      expect(normalized?.autoPlayDelay).toBe(4000);
      expect(normalized?.transition).toBe('slide');
    });

    it('handles legacy Carousel fallback: extracts raw.url if urls is absent or empty', () => {
      const rawLegacy: RawSectionMedia = {
        type: 'carousel',
        url: 'https://example.com/legacy-single-url.jpg',
      };

      const normalized = normalizeSectionMedia(rawLegacy, { allowLocalPreview: false });
      expect(normalized?.type).toBe('carousel');
      expect(normalized?.urls).toEqual(['https://example.com/legacy-single-url.jpg']);
      expect((normalized as any).url).toBeUndefined();
    });

    it('strictly validates aspectRatio: preserves square, 4/5, 3/4, 16/9 and strips arbitrary strings', () => {
      const validRatios = ['square', '4/5', '3/4', '16/9'] as const;
      for (const ratio of validRatios) {
        const norm = normalizeSectionMedia({ type: 'image', url: 'https://ex.com/img.jpg', aspectRatio: ratio });
        expect(norm?.aspectRatio).toBe(ratio);
      }

      // Arbitrary or invalid string must not bypass strict typing
      const invalid = normalizeSectionMedia({
        type: 'image',
        url: 'https://ex.com/img.jpg',
        aspectRatio: 'custom-ratio-99/1' as any,
      });
      expect(invalid?.aspectRatio).toBeUndefined();
    });
  });

  // ── 3. Data URL Rejection vs Local Preview ──────────────────────────────────
  describe('Data URL handling (Requirement 1 - Non-persistance)', () => {
    it('strips Data URLs when allowLocalPreview is false (save mode)', () => {
      const rawImage: RawSectionMedia = {
        type: 'image',
        url: 'data:image/jpeg;base64,/9j/4AAQSkZJRg...',
      };

      const normalized = normalizeSectionMedia(rawImage, { allowLocalPreview: false });
      expect(normalized?.type).toBe('image');
      expect(normalized?.url).toBe(''); // Stripped!
    });

    it('preserves Data URLs when allowLocalPreview is true (preview mode)', () => {
      const rawImage: RawSectionMedia = {
        type: 'image',
        url: 'data:image/jpeg;base64,/9j/4AAQSkZJRg...',
      };

      const normalized = normalizeSectionMedia(rawImage, { allowLocalPreview: true });
      expect(normalized?.type).toBe('image');
      expect(normalized?.url).toBe('data:image/jpeg;base64,/9j/4AAQSkZJRg...');
    });

    it('filters Data URLs out of carousel urls in save mode', () => {
      const rawCarousel: RawSectionMedia = {
        type: 'carousel',
        urls: [
          'https://res.cloudinary.com/demo/image/upload/slide1.jpg',
          'data:image/png;base64,iVBORw0KGgo...',
          'https://res.cloudinary.com/demo/image/upload/slide2.jpg',
        ],
      };

      const normalized = normalizeSectionMedia(rawCarousel, { allowLocalPreview: false });
      expect(normalized?.urls).toEqual([
        'https://res.cloudinary.com/demo/image/upload/slide1.jpg',
        'https://res.cloudinary.com/demo/image/upload/slide2.jpg',
      ]);
    });
  });

  // ── 4. hasUnfinalizedMedia & sanitizeSectionForFirestore ─────────────────────
  describe('hasUnfinalizedMedia & sanitizeSectionForFirestore', () => {
    it('detects unfinalized Data URL in section.media.url', () => {
      const section: Partial<ShowcaseSection> = {
        id: 'hero',
        type: 'hero_fullscreen',
        media: {
          type: 'image',
          url: 'data:image/jpeg;base64,abc123',
        },
      };
      expect(hasUnfinalizedMedia(section)).toBe(true);
    });

    it('detects unfinalized Data URL in section.media.urls', () => {
      const section: Partial<ShowcaseSection> = {
        id: 'hero',
        type: 'hero_fullscreen',
        media: {
          type: 'carousel',
          urls: ['https://example.com/photo.jpg', 'data:image/png;base64,xyz'],
        },
      };
      expect(hasUnfinalizedMedia(section)).toBe(true);
    });

    it('detects unfinalized Data URL in content.items', () => {
      const section: Partial<ShowcaseSection> = {
        id: 'gallery',
        type: 'masonry_gallery',
        content: {
          items: [
            { imageUrl: 'https://example.com/ok.jpg', title: { fr: 'Photo 1', en: 'Photo 1' } as any },
            { imageUrl: 'data:image/jpeg;base64,item_draft', title: { fr: 'Draft', en: 'Draft' } as any },
          ],
        },
      };
      expect(hasUnfinalizedMedia(section)).toBe(true);
    });

    it('returns false when all URLs are standard HTTP/HTTPS', () => {
      const section: Partial<ShowcaseSection> = {
        id: 'hero',
        type: 'hero_fullscreen',
        media: {
          type: 'image',
          url: 'https://res.cloudinary.com/demo/image/upload/v1/hero.jpg',
        },
      };
      expect(hasUnfinalizedMedia(section)).toBe(false);
    });

    it('sanitizeSectionForFirestore throws explicit error when Data URLs are present', () => {
      const sectionWithDataUrl: Partial<ShowcaseSection> = {
        id: 'hero',
        type: 'hero_fullscreen',
        media: {
          type: 'image',
          url: 'data:image/jpeg;base64,do_not_persist_me',
        },
      };

      expect(() => sanitizeSectionForFirestore(sectionWithDataUrl)).toThrow(
        /UPLOAD_NON_FINALISE.*Impossible de sauvegarder une Data URL locale/i
      );
    });

    it('sanitizeSectionForFirestore succeeds and normalizes clean sections', () => {
      const cleanSection: Partial<ShowcaseSection> = {
        id: 'hero',
        type: 'hero_fullscreen',
        media: {
          type: 'image',
          url: 'https://res.cloudinary.com/demo/image/upload/v1/hero.jpg',
          urls: ['https://example.com/should-be-omitted.jpg'], // Stray property
        } as any,
      };

      const sanitized = sanitizeSectionForFirestore(cleanSection);
      expect(sanitized.media?.type).toBe('image');
      expect(sanitized.media?.url).toBe('https://res.cloudinary.com/demo/image/upload/v1/hero.jpg');
      expect((sanitized.media as any).urls).toBeUndefined();
    });
  });
});
