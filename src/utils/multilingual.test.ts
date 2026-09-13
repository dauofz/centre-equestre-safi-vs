import { describe, it, expect } from 'vitest';
import {
  initMultilingual,
  initMultilingualContent,
  stripInactiveLanguages,
} from './multilingual';
import { vitrineLangCodes } from '../config/vitrineLanguages';

describe('multilingual utils', () => {
  const emptyField = { fr: '', en: '', es: '', ar: '' };

  describe('initMultilingual (champ simple)', () => {
    it('initialise un champ vide avec toutes les langues', () => {
      expect(initMultilingual()).toEqual(emptyField);
    });
    it('présente les valeurs fournies lorsqu’elles existent', () => {
      const input = { fr: 'Bonjour', en: 'Hello' };
      expect(initMultilingual(input)).toEqual({
        fr: 'Bonjour',
        en: 'Hello',
        es: '',
        ar: '',
      });
    });
  });

  describe('initMultilingualContent (strict mapping)', () => {
    const mlFields = ['title', 'subtitle']; // même jeu que dans l’app

    const expectedEmpty = {
      title: emptyField,
      subtitle: emptyField,
    };

    it('crée un objet avec UNIQUEMENT les champs listés, tous vides', () => {
      expect(initMultilingualContent(mlFields)).toEqual(expectedEmpty);
    });

    it('présente les valeurs fournies pour chaque champ listé', () => {
      const input = {
        title: { fr: 'Titre', en: 'Title' },
        subtitle: { fr: 'Sous‑titre', en: 'Subtitle' },
      };
      const expected = {
        title: { fr: 'Titre', en: 'Title', es: '', ar: '' },
        subtitle: { fr: 'Sous‑titre', en: 'Subtitle', es: '', ar: '' },
      };
      expect(initMultilingualContent(mlFields, input)).toEqual(expected);
    });

    it('ignore complètement les champs non listés dans mlFields', () => {
      const input = {
        title: { fr: 'Titre' },
        subtitle: { fr: 'Sous' },
        extra: { foo: 'bar' }, // ne fait PAS partie de mlFields
        another: 42,            // également étranger
      };
      const out = initMultilingualContent(mlFields, input);
      // seuls title et subtitle doivent apparaître
      expect(Object.keys(out)).toEqual(mlFields);
      expect(out.title).toEqual({ fr: 'Titre', en: '', es: '', ar: '' });
      expect(out.subtitle).toEqual({ fr: 'Sous', en: '', es: '', ar: '' });
      // aucune trace de extra ou another
      expect('extra' in out).toBe(false);
      expect('another' in out).toBe(false);
    });

    it('renvoie un objet vide lorsqu’on passe undefined ou un objet sans champs pertinents', () => {
      expect(initMultilingualContent(mlFields, undefined)).toEqual(expectedEmpty);
      expect(initMultilingualContent(mlFields, { unrelated: 1 })).toEqual(
        expectedEmpty
      );
    });
  });

  describe('stripInactiveLanguages', () => {
    it('supprime les clés qui ne sont pas des langues autorisées', () => {
      const dirty = { fr: 'fr', en: 'en', es: 'es', ar: 'ar', extra: 'x', foo: 1 };
      const cleaned = stripInactiveLanguages(dirty);
      expect(Object.keys(cleaned)).toEqual(['fr', 'en', 'es', 'ar']);
      expect(cleaned).toEqual({ fr: 'fr', en: 'en', es: 'es', ar: 'ar' });
    });
  });
});