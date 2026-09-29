import { describe, it, expect, vi } from 'vitest';
import { cn, parseDate, scrollToId, handlePhoneCall } from './utils';

describe('utils.ts', () => {
  describe('cn', () => {
    it('should merge tailwind classes', () => {
      expect(cn('bg-red-500', 'p-4')).toBe('bg-red-500 p-4');
      expect(cn('p-4', 'p-2')).toBe('p-2'); // Tailwind merge logic
    });
  });

  describe('parseDate', () => {
    it('should parse standard date strings', () => {
      const date = '2026-05-12T10:00:00.000Z';
      const result = parseDate(date);
      expect(result).toBeInstanceOf(Date);
      expect(result?.toISOString()).toBe(date);
    });

    it('should handle Firestore-like timestamps', () => {
      const timestamp = { seconds: 1778580000, nanoseconds: 0 };
      const result = parseDate(timestamp);
      expect(result).toBeInstanceOf(Date);
      expect(result?.getFullYear()).toBe(2026);
    });

    it('should return null for invalid dates', () => {
      expect(parseDate('invalid')).toBeNull();
      expect(parseDate(null)).toBeNull();
    });
  });

  describe('scrollToId', () => {
    it('should smoothly scroll when element is found by id', () => {
      const scrollSpy = vi.fn();
      window.scrollTo = scrollSpy;

      const el = document.createElement('div');
      el.id = 'services';
      el.getBoundingClientRect = () => ({ top: 300, bottom: 400, left: 0, right: 0, width: 100, height: 100 } as any);
      document.body.appendChild(el);

      scrollToId('#services');
      expect(scrollSpy).toHaveBeenCalledWith(
        expect.objectContaining({ behavior: 'smooth' })
      );

      document.body.removeChild(el);
    });

    it('should find element by section type or alias if id is missing', () => {
      const scrollSpy = vi.fn();
      window.scrollTo = scrollSpy;

      const el = document.createElement('div');
      el.setAttribute('data-section-type', 'pricing_tiers');
      el.getBoundingClientRect = () => ({ top: 500, bottom: 600, left: 0, right: 0, width: 100, height: 100 } as any);
      document.body.appendChild(el);

      scrollToId('tarifs');
      expect(scrollSpy).toHaveBeenCalled();

      document.body.removeChild(el);
    });
  });

  describe('handlePhoneCall', () => {
    it('should copy phone to clipboard and return clean phone number', async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.assign(navigator, {
        clipboard: { writeText: writeTextMock }
      });

      const res = await handlePhoneCall('tel:+212524621020');
      expect(res.phone).toBe('+212524621020');
      expect(writeTextMock).toHaveBeenCalledWith('+212524621020');
    });
  });
});

