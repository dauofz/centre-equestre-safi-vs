import { SectionType } from './showcase';

/**
 * Centralised Design Tokens for the Centre Équestre Safi showcase.
 *
 * These tokens reflect the current CSS custom properties defined in index.css
 * and provide a typed interface so that components can read and eventually
 * modify the visual identity from a single source of truth.
 */

/** Brand colour palette derived from the existing CSS theme. */
export interface ColorTokens {
  /** Primary brand green – #2C3E36 */
  olive: string;
  /** Lighter variant of olive */
  oliveLight: string;
  /** Accent gold – #967035 */
  gold: string;
  /** Lighter variant of gold */
  goldLight: string;
  /** Page background – #FDFCF8 */
  cream: string;
  /** Section / card background – #F5F2ED */
  sand: string;
  /** Text colour – #1A1C1B */
  ink: string;
  /** Muted borders / dividers – #E7E2D5 */
  stone: string;
}

/** Typography families used across the showcase. */
export interface TypographyTokens {
  /** Body text – Inter (var(--font-sans)) */
  sans: string;
  /** Serif headings – Cormorant Garamond (var(--font-serif)) */
  serif: string;
  /** Display / accent – Montserrat (var(--font-display)) */
  display: string;
}

/** Border-radius presets commonly used in the admin & showcase. */
export interface RadiusTokens {
  sm: string;
  md: string;
  lg: string;
  xl: string;
  '2xl': string;
  '3xl': string;
  '4xl': string;
  full: string;
}

/** Shadow presets */
export interface ShadowTokens {
  sm: string;
  md: string;
  lg: string;
  xl: string;
  '2xl': string;
}

/** Animation / transition presets */
export interface AnimationTokens {
  /** Default transition duration in ms */
  durationFast: number;
  durationNormal: number;
  durationSlow: number;
  /** Easing functions */
  easeDefault: string;
  easeIn: string;
  easeOut: string;
  easeInOut: string;
}

/**
 * Complete set of design tokens available to every component
 * through the ThemeContext.
 */
export interface DesignTokens {
  colors: ColorTokens;
  typography: TypographyTokens;
  radius: RadiusTokens;
  shadows: ShadowTokens;
  animations: AnimationTokens;
}

/**
 * Section preset – a pre-configured set of layout + effects values
 * that can be applied to a section with one click.
 */
export interface SectionPreset {
  id: string;
  label: string;
  description: string;
  previewEmoji?: string;
  layout: {
    bgType: 'light' | 'dark' | 'gradient' | 'transparent' | 'solid';
    containerWidth: 'narrow' | 'standard' | 'wide' | 'full';
    spacing: 'none' | 'small' | 'standard' | 'large';
    alignment: 'left' | 'center' | 'right';
  };
  effects: {
    scrollAnimation: 'fade' | 'slide' | 'zoom' | 'parallax' | 'none';
    hoverEffect: 'lift' | 'scale' | 'glow' | 'underline' | 'none';
    duration: number;
  };
}

/**
 * Preset collections organised by section type.
 */
export const SECTION_PRESETS: Partial<Record<SectionType, SectionPreset[]>> = {
  hero_fullscreen: [
    {
      id: 'hero-dark',
      label: 'Hero Sombre',
      description: 'Fond sombre avec titre clair et effet parallaxe',
      previewEmoji: '🌙',
      layout: { bgType: 'dark', containerWidth: 'wide', spacing: 'large', alignment: 'center' },
      effects: { scrollAnimation: 'parallax', hoverEffect: 'none', duration: 1000 },
    },
    {
      id: 'hero-split',
      label: 'Hero Split Image',
      description: 'Image à gauche, texte à droite, fond clair',
      previewEmoji: '🖼️',
      layout: { bgType: 'light', containerWidth: 'standard', spacing: 'standard', alignment: 'left' },
      effects: { scrollAnimation: 'fade', hoverEffect: 'none', duration: 800 },
    },
    {
      id: 'hero-minimal',
      label: 'Hero Minimal',
      description: 'Texte centré sur fond clair, aucune décoration',
      previewEmoji: '✨',
      layout: { bgType: 'transparent', containerWidth: 'narrow', spacing: 'standard', alignment: 'center' },
      effects: { scrollAnimation: 'fade', hoverEffect: 'none', duration: 600 },
    },
  ],
  bento_services: [
    {
      id: 'bento-grid',
      label: 'Grille 3×2',
      description: 'Affichage en grille 3 colonnes avec effets au survol',
      previewEmoji: '📐',
      layout: { bgType: 'light', containerWidth: 'wide', spacing: 'large', alignment: 'center' },
      effects: { scrollAnimation: 'fade', hoverEffect: 'lift', duration: 800 },
    },
    {
      id: 'bento-masonry',
      label: 'Masonry',
      description: 'Disposition maçonnée asymétrique pour un rendu dynamique',
      previewEmoji: '🧩',
      layout: { bgType: 'transparent', containerWidth: 'full', spacing: 'standard', alignment: 'center' },
      effects: { scrollAnimation: 'zoom', hoverEffect: 'scale', duration: 900 },
    },
  ],
  pricing_tiers: [
    {
      id: 'pricing-cards',
      label: 'Cartes Tarifs',
      description: 'Trois cartes côte à côte avec mise en avant de l\'offre premium',
      previewEmoji: '💳',
      layout: { bgType: 'light', containerWidth: 'standard', spacing: 'large', alignment: 'center' },
      effects: { scrollAnimation: 'slide', hoverEffect: 'lift', duration: 800 },
    },
  ],
};

/** Default design tokens mirroring the current CSS custom properties. */
export const DEFAULT_DESIGN_TOKENS: DesignTokens = {
  colors: {
    olive: '#2C3E36',
    oliveLight: '#3A524A',
    gold: '#967035',
    goldLight: '#B88F4F',
    cream: '#FDFCF8',
    sand: '#F5F2ED',
    ink: '#1A1C1B',
    stone: '#E7E2D5',
  },
  typography: {
    sans: 'Inter, ui-sans-serif, system-ui, sans-serif',
    serif: 'Cormorant Garamond, serif',
    display: 'Montserrat, sans-serif',
  },
  radius: {
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    '2xl': '2.5rem',
    '3xl': '3rem',
    '4xl': '4rem',
    full: '9999px',
  },
  shadows: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
    '2xl': '0 50px 100px -20px rgb(0 0 0 / 0.2)',
  },
  animations: {
    durationFast: 200,
    durationNormal: 500,
    durationSlow: 1000,
    easeDefault: 'cubic-bezier(0.4, 0, 0.2, 1)',
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
};
