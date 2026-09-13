/**
 * Vitrine — Base types partagés entre toutes les sections modulaires.
 *
 * Convention de champs (héritée par chaque section) :
 *   heading    → ancien title
 *   subheading → ancien subtitle
 *   body       → inchangé
 *   badge      → inchangé
 *   primaryCta   → ancien ctaLabel + ctaLink (fusionnés)
 *   secondaryCta → ancien cta2Label + cta2Link (fusionnés)
 */

export type Language = 'fr' | 'en' | 'es' | 'ar';

/** Chaîne multilingue : une valeur par langue active */
export type MLString = Record<Language, string>;

/** SectionType — discriminant principal de rendu */
export type SectionType =
  | 'hero_fullscreen'
  | 'values_marquee'
  | 'bento_services'
  | 'heritage_split'
  | 'masonry_gallery'
  | 'pricing_tiers'
  | 'testimonial_carousel'
  | 'cta_dark'
  | 'footer_modular'
  | 'news_section';

/** Base commune à toutes les sections vitrine */
export interface SectionBase {
  id: string;
  type: SectionType;
  order: number;
  isActive: boolean;
  visibility: 'all' | 'desktop_only' | 'mobile_only';
}

/** Résolveur multilingue — transforme MLString | string en string (langue active) */
export function resolveML(obj: unknown, lang: string): string {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  if (typeof obj === 'object') {
    const record = obj as Record<string, string>;
    return record[lang] || record['fr'] || '';
  }
  return '';
}
