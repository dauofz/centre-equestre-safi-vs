import { vitrineLangCodes } from '../config/vitrineLanguages';

export const DEFAULT_SUPPORTED_LANGS = ['fr', 'en', 'es', 'ar'] as const;
export const ALL_SUPPORTED_LANGS = ['fr', 'en', 'es', 'ar', 'de', 'it'];

export type DefaultLanguageCode = (typeof DEFAULT_SUPPORTED_LANGS)[number];
export type VitrineLanguageCode = (typeof vitrineLangCodes)[number];

/**
 * Multilingual text record with guaranteed keys for all default supported languages,
 * and extensible to any dynamic vitrine language codes.
 */
export type MultilingualText = Record<DefaultLanguageCode, string> & Record<string, string>;

/**
 * Initialise UN CHAMP multilingual field (single).
 * @param data Optional object containing language values (e.g., {fr: 'Bonjour'})
 * @returns Object with all default languages initialized, empty strings for missing values.
 */
export function initMultilingual<T extends MultilingualText = MultilingualText>(
  data?: Record<string, unknown> | null
): T {
  const base: Record<string, string> = {
    fr: '',
    en: '',
    es: '',
    ar: '',
  };

  if (data && typeof data === 'object' && !Array.isArray(data)) {
    for (const key of Object.keys(data)) {
      const val = data[key];
      base[key] = typeof val === 'string' ? val : (val != null ? String(val) : '');
    }
    DEFAULT_SUPPORTED_LANGS.forEach(code => {
      const val = data[code];
      base[code] = typeof val === 'string' ? val : (base[code] ?? '');
    });
  }

  return base as T;
}

/**
 * Initialise un objet contenant SEULEMENT les champs multilingues listés.
 * @param fields Liste stricte de noms de champs à traiter (ex: getSectionMlFields(type))
 * @param data Facultatif objet source ; seules les propriétés dont la clé appartient à `fields`
 *             et dont la valeur est un objet non-nul sont utilisées comme entrée pour `initMultilingual`.
 * @returns Objet possédant exactement les mêmes clés que `fields` ;
 *          chaque valeur est de type MultilingualText. Aucune autre clé n’est présente.
 */
export function initMultilingualContent<K extends string>(
  fields: readonly K[],
  data?: Record<string, unknown> | null
): Record<K, MultilingualText> {
  const result = {} as Record<K, MultilingualText>;
  const isDataObj = data !== null && typeof data === 'object' && !Array.isArray(data);

  fields.forEach(field => {
    const rawVal = isDataObj ? data[field] : undefined;
    const fieldData =
      rawVal !== null && typeof rawVal === 'object' && !Array.isArray(rawVal)
        ? (rawVal as Record<string, unknown>)
        : undefined;

    result[field] = initMultilingual(fieldData);
  });

  return result;
}

/**
 * Supprime toutes les clés qui ne sont pas des codes de langue valides.
 * Ne garde que les langues supportées par la plateforme (fr, en, es, ar, etc.).
 */
export function stripInactiveLanguages<T extends Record<string, unknown>>(obj: T): Partial<T> {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return obj;
  const result: Record<string, unknown> = {};
  for (const key of Object.keys(obj)) {
    if (ALL_SUPPORTED_LANGS.includes(key) || vitrineLangCodes.includes(key)) {
      result[key] = obj[key];
    }
  }
  return result as Partial<T>;
}