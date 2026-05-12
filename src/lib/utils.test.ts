import { describe, it, expect } from 'vitest';
import { cn, parseDate } from './utils';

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
});
