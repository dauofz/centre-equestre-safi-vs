import { vitrineLangCodes } from '../config/vitrineLanguages';

export const DEFAULT_SUPPORTED_LANGS = ['fr', 'en', 'es', 'ar'] as const;
export const ALL_SUPPORTED_LANGS = ['fr', 'en', 'es', 'ar', 'de', 'it'];

/**
 * Initialise UN CHAMP multilingual field (single).
 * @param data Optional object containing language values (e.g., {fr: 'Bonjour'})
 * @returns Object with all languages, empty strings for missing values.
 */
export function initMultilingual<T extends Record<string, string>>(
  data?: Record<string, string>
): T {
  const base = {} as Record<string, string>;
  DEFAULT_SUPPORTED_LANGS.forEach(code => (base[code] = ''));
  if (data && typeof data === 'object') {
    Object.keys(data).forEach(key => {
      base[key] = (data as any)[key] ?? '';
    });
    DEFAULT_SUPPORTED_LANGS.forEach(code => {
      base[code] = (data as any)[code] ?? base[code] ?? '';
    });
  }
  return base as T;
}

/**
 * Initialise un objet contenant SEULEMENT les champs multilingues listés.
 * @param fields Liste stricte de noms de champs à traiter (ex. ex: mlFields)
 * @param data? Facultatif objet source ; seules les propriétés dont la clé appartient à `fields`
 *              et dont la valeur est un objet sont utilisées comme entrée pour `initMultilingual`.
 * @returns Objet possédant exactement les mêmes clés que `fields` ;
 *          chaque valeur est du type {fr,en,es,ar}. Aucune autre clé n’est présente.
 */
export function initMultilingualContent<
  K extends string
>(
  fields: readonly K[],
  data?: Partial<Record<K, any>> | Record<string, any>
): Record<K, Record<string, string>> {
  const result = {} as Record<K, Record<string, string>>;
  fields.forEach(field => {
    const fieldData =
      data && data[field] && typeof data[field] === 'object'
        ? (data[field] as Record<string, string>)
        : undefined;
    (result as any)[field] = initMultilingual(fieldData);
  });
  return result;
}

/**
 * Supprime toutes les clés qui ne sont pas des codes de langue valides.
 * Ne garde que les langues supportées par la plateforme (fr, en, es, ar, etc.).
 */
export function stripInactiveLanguages(obj: any): any {
  if (!obj || typeof obj !== 'object') return obj;
  const result: any = {};
  for (const key of Object.keys(obj)) {
    if (ALL_SUPPORTED_LANGS.includes(key) || vitrineLangCodes.includes(key)) {
      result[key] = obj[key];
    }
  }
  return result;
}