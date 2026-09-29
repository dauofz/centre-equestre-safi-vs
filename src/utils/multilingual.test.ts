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

    it('gère gracieusement la valeur null (racine et champ individuel)', () => {
      expect(initMultilingual(null)).toEqual(emptyField);
      expect(initMultilingualContent(mlFields, null)).toEqual(expectedEmpty);
      expect(initMultilingualContent(['title'], { title: null })).toEqual({
        title: emptyField,
      });
    });

    it('gère gracieusement les valeurs scalaires non objet (racine et champs individuels)', () => {
      // Donnée source entière scalaire
      expect(initMultilingualContent(mlFields, 'chaine_scalaire' as any)).toEqual(expectedEmpty);
      expect(initMultilingualContent(mlFields, 12345 as any)).toEqual(expectedEmpty);
      expect(initMultilingualContent(mlFields, true as any)).toEqual(expectedEmpty);

      // Champs individuels scalaires (non-objets) ignorés au profit d'une structure multilingue vide
      const scalarFieldsInput = {
        title: 'Titre brut scalaire',
        subtitle: 42,
      };
      expect(initMultilingualContent(mlFields, scalarFieldsInput as any)).toEqual(expectedEmpty);
    });

    it('permet un merge explicite conservant ctaLink et items sans altération', () => {
      const rawSource = {
        ctaLink: '#contact',
        cta2Link: '#tarifs',
        items: [
          { id: '1', name: 'Item 1' },
          { id: '2', name: 'Item 2' },
        ],
        title: { fr: 'Mon titre', en: 'My title' },
        subtitle: { fr: 'Sous-titre' },
      };
      const fields = ['title', 'subtitle'] as const;
      const mlResult = initMultilingualContent(fields, rawSource);

      // Seuls les champs listés sont présents dans le résultat multilingue
      expect(Object.keys(mlResult)).toEqual(['title', 'subtitle']);
      expect('ctaLink' in mlResult).toBe(false);
      expect('items' in mlResult).toBe(false);

      // Merge explicite garantissant la préservation structurelle
      const mergedContent = {
        ctaLink: rawSource.ctaLink,
        cta2Link: rawSource.cta2Link,
        items: rawSource.items,
        ...mlResult,
      };

      expect(mergedContent.ctaLink).toBe('#contact');
      expect(mergedContent.cta2Link).toBe('#tarifs');
      expect(mergedContent.items).toHaveLength(2);
      expect(mergedContent.items[0]).toEqual({ id: '1', name: 'Item 1' });
      expect(mergedContent.title).toEqual({ fr: 'Mon titre', en: 'My title', es: '', ar: '' });
      expect(mergedContent.subtitle).toEqual({ fr: 'Sous-titre', en: '', es: '', ar: '' });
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