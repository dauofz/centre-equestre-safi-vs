import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock i18n
vi.mock('../lib/i18n', () => ({
  default: {
    t: (key: string) => key,
  },
}));

// Mock fetch
const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

import { translateConfig, summarizeHorseHealth, getSmartClubFallback } from './geminiService';

describe('geminiService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('translateConfig', () => {
    it('should return unchanged config when no translatable keys exist', async () => {
      const config = { heroImage: 'test.jpg' };
      const result = await translateConfig(config);
      expect(result).toEqual(config);
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('should call proxy and apply translations', async () => {
      const config = { heroTitle: 'Bienvenue' };
      const translationResponse = {
        heroTitle_en: 'Welcome',
        heroTitle_es: 'Bienvenido',
        heroTitle_ar: 'أهلا وسهلا',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ text: JSON.stringify(translationResponse) }),
      });

      const result = await translateConfig(config);

      expect(mockFetch).toHaveBeenCalledWith('/api/gemini', expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      }));

      expect(result.heroTitle_en).toBe('Welcome');
      expect(result.heroTitle_es).toBe('Bienvenido');
      expect(result.heroTitle_ar).toBe('أهلا وسهلا');
    });

    it('should handle fetch errors gracefully', async () => {
      const config = { heroTitle: 'Bienvenue' };

      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'API key invalid' }),
      });

      const result = await translateConfig(config);
      expect(result.heroTitle).toBe('Bienvenue');
    });

    it('should handle pricing translations', async () => {
      const config = {
        pricing: [
          { title: 'Pension Complete' },
          { title: 'Lecon Particuliere' },
        ],
      };

      const translationResponse = {
        pricing_0_title_en: 'Full Board',
        pricing_1_title_en: 'Private Lesson',
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ text: JSON.stringify(translationResponse) }),
      });

      const result = await translateConfig(config);

      expect(result.pricing[0].translations.en).toBe('Full Board');
      expect(result.pricing[1].translations.en).toBe('Private Lesson');
    });
  });

  describe('summarizeHorseHealth', () => {
    it('should return no records message when records are empty', async () => {
      const result = await summarizeHorseHealth('Thunder', []);
      expect(result).toBe('gemini.noRecentRecords');
      expect(mockFetch).not.toHaveBeenCalled();
    });

    it('should call proxy with health data and return summary', async () => {
      const records = [
        { type: 'vaccine', date: '2024-01-15', title: 'Grippe' },
        { type: 'vet', date: '2024-02-10', title: 'Controle annuel' },
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ text: 'Thunder est en bonne sante generale. Vaccination a jour.' }),
      });

      const result = await summarizeHorseHealth('Thunder', records);

      expect(mockFetch).toHaveBeenCalledWith('/api/gemini', expect.objectContaining({
        method: 'POST',
      }));
      expect(result).toContain('Thunder');
    });

    it('should handle API errors gracefully', async () => {
      const records = [{ type: 'vaccine', title: 'Test' }];

      mockFetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Rate limited' }),
      });

      const result = await summarizeHorseHealth('Thunder', records);
      expect(result).toBe('gemini.summaryError');
    });
  });

  describe('getSmartClubFallback', () => {
    it('should return pricing details for pricing queries', () => {
      const result = getSmartClubFallback('Quels sont vos tarifs ?');
      expect(result).toBeTruthy();
      expect(result).toContain('300 MAD');
      expect(result).toContain('1 200 MAD');
      expect(result).toContain('3 500 MAD');
    });

    it('should return opening hours for schedule queries', () => {
      const result = getSmartClubFallback('Quels sont vos horaires ?');
      expect(result).toBeTruthy();
      expect(result).toContain('08h30 à 18h30');
      expect(result).toContain('Lundi');
    });

    it('should return horses info for cavalerie queries', () => {
      const result = getSmartClubFallback('Parlez-moi des chevaux');
      expect(result).toBeTruthy();
      expect(result).toContain('Pur-sang Arabes');
      expect(result).toContain('Barbes');
    });

    it('should return null for unrelated queries', () => {
      const result = getSmartClubFallback('Quelle est la météo à Tokyo ?');
      expect(result).toBeNull();
    });
  });
});

