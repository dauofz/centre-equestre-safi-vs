/**
 * Showcase section constants
 * Shared animation easings and default media for the dynamic showcase engine.
 */

/** Valid easing names accepted by motion/react */
export const MOTION_EASINGS: string[] = [
  'linear',
  'easeIn',
  'easeOut',
  'easeInOut',
  'circIn',
  'circOut',
  'circInOut',
  'backIn',
  'backOut',
  'backInOut',
];

/** Fallback media values when a section has no media configured */
export const DEFAULT_MEDIA = {
  heroPlaceholder: '/images/hero-placeholder.webp',
  galleryPlaceholder: '/images/gallery-placeholder.webp',
  fallbackAlt: 'Centre Équestre de Safi',
};

/**
 * User-facing labels for section types (French/métier, no technical slugs).
 * These match the i18n keys in public/locales/fr/showcase.json → admin.vitrine.typeXxx
 */
export const SECTION_TYPE_LABELS: Record<string, string> = {
  hero_fullscreen: "Carte d'en-tête (Hero Plein Écran)",
  values_marquee: 'Défilement Valeurs',
  bento_services: 'Services Bento',
  heritage_split: 'Héritage Divisé',
  masonry_gallery: 'Galerie Masonry',
  pricing_tiers: 'Niveaux de Tarifs',
  testimonial_carousel: 'Carrousel Témoignages',
  cta_dark: 'CTA Sombre',
  footer_modular: 'Pied de Page Modulaire',
  news_section: 'Section Actualités',
};

/**
 * User-facing labels for container widths (French/métier).
 */
export const WIDTH_PRESETS: Array<{ key: string; label: string }> = [
  { key: 'narrow', label: 'Étroit' },
  { key: 'standard', label: 'Standard' },
  { key: 'wide', label: 'Large' },
  { key: 'full', label: 'Pleine largeur' },
];

/**
 * Database Collection Names
 * Centralized to prevent hardcoded collection name leaks throughout the app
 */
export const COLLECTIONS = {
  SITE_SECTIONS: 'site_sections',
} as const;

/**
 * List of fields in the showcase section `content` that are multilingual.
 * Used for initialization and cleaning of language objects.
 */
export const mlFields = [
  'title',
  'subtitle',
  'body',
  'badge',
  'ctaLabel',
  'ctaLink',
  'cta2Label',
  'cta2Link',
  'brandSlogan',
  'copyright',
] as const;