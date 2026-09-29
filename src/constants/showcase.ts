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
 * Database Collection Names
 * Centralized to prevent hardcoded collection name leaks throughout the app
 */
export const COLLECTIONS = {
  SITE_SECTIONS: 'site_sections',
} as const;

/**
 * Multilingual Fields
 * Fields that require translation in multilingual content
 */
export const mlFields = [
  'title',
  'subtitle',
  'badge',
  'body',
  'ctaLabel',
  'cta2Label',
] as const;

import type { SectionType } from '../types/showcase';

/**
 * Per-section multilingual fields mapping
 * Avoids injecting empty/irrelevant multilingual keys into cards
 */
export const SECTION_ML_FIELDS: Record<SectionType, readonly string[]> = {
  hero_fullscreen: ['title', 'subtitle', 'badge', 'ctaLabel', 'cta2Label'],
  values_marquee: ['title'],
  bento_services: ['title', 'subtitle', 'badge'],
  heritage_split: ['title', 'subtitle', 'badge', 'body', 'ctaLabel'],
  masonry_gallery: ['title', 'subtitle', 'badge'],
  pricing_tiers: ['title', 'subtitle', 'badge'],
  testimonial_carousel: ['title', 'subtitle', 'badge'],
  cta_dark: ['title', 'subtitle', 'badge', 'ctaLabel', 'cta2Label'],
  footer_modular: ['title', 'subtitle', 'body'],
  news_section: ['title', 'subtitle', 'badge'],
} as const;

export function getSectionMlFields(type?: SectionType | string): readonly string[] {
  if (type && type in SECTION_ML_FIELDS) {
    return SECTION_ML_FIELDS[type as SectionType];
  }
  return mlFields;
}

/**
 * Width Presets
 * Available container width options for sections
 */
export const WIDTH_PRESETS = [
  { key: 'narrow', label: 'Étroit' },
  { key: 'standard', label: 'Standard' },
  { key: 'wide', label: 'Large' },
  { key: 'full', label: 'Plein écran' },
] as const;

/**
 * Section Type Labels
 * Display names for each section type in the admin interface
 */
export const SECTION_TYPE_LABELS = {
  hero_fullscreen: 'Hero plein écran',
  values_marquee: 'Valeurs défilantes',
  bento_services: 'Services Bento',
  heritage_split: 'Héritage dividido',
  masonry_gallery: 'Galerie en maçonnerie',
  pricing_tiers: 'Formules & Tarifs',
  testimonial_carousel: 'Témoignages défilants',
  cta_dark: 'Appel à l\'action',
  footer_modular: 'Pied de page modulaire',
  news_section: 'Actualités',
} as const;

/** Default fallback anchor IDs for each section type */
export const DEFAULT_SECTION_ANCHORS: Record<string, string> = {
  hero_fullscreen: 'hero',
  values_marquee: 'valeurs',
  bento_services: 'services',
  heritage_split: 'heritage',
  masonry_gallery: 'galerie',
  pricing_tiers: 'tarifs',
  testimonial_carousel: 'avis',
  news_section: 'actualites',
  cta_dark: 'contact',
  footer_modular: 'pied-de-page',
};


