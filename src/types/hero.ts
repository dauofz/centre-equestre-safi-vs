/**
 * Types spécifiques à la section hero_fullscreen.
 * Hérite de SectionBase et suit les conventions de champs partagés.
 */

import type { SectionBase, MLString, Language } from './vitrine';
import type { MediaFit, MediaPosition, CarouselTransition } from './showcase';

// ─── Stockage (Firestore) ───────────────────────────────────────────────────

export interface HeroSection extends SectionBase {
  type: 'hero_fullscreen';
  heading?: MLString;
  subheading?: MLString;
  body?: MLString;
  badge?: MLString;
  primaryCta?: {
    label: MLString;
    link: MLString;
  };
  secondaryCta?: {
    label: MLString;
    link: MLString;
  };
  media?: {
    type: 'image' | 'video' | 'carousel';
    url?: string;
    urls?: string[];
    alt?: MLString;
    credit?: MLString;
    aspectRatio?: string;
    overlay?: boolean;
    overlayOpacity?: number;
    autoPlay?: boolean;
    autoPlayDelay?: number;
    fit?: MediaFit;
    position?: MediaPosition;
    transition?: CarouselTransition;
  };
  layout: {
    bgType: 'light' | 'dark' | 'gradient' | 'transparent';
    alignment: 'left' | 'center' | 'right';
    containerWidth: 'narrow' | 'standard' | 'wide' | 'full';
    spacing?: 'none' | 'small' | 'standard' | 'large';
    showScrollIndicator?: boolean;
    borderRadius?: string;
    shadow?: string;
    imagePosition?: 'left' | 'right';
    mobileImageFirst?: boolean;
  };
  effects: {
    scrollAnimation?: 'fade' | 'slide' | 'zoom' | 'parallax' | 'counter' | 'none';
    hoverEffect?: 'lift' | 'scale' | 'glow' | 'underline' | 'none';
    parallaxSpeed?: number;
    staggerDelay?: number;
    duration?: number;
    easing?: string;
    fallbackReducedMotion?: boolean;
    pulse?: boolean;
  };
}

// ─── Résolu (affichage) ─────────────────────────────────────────────────────

export interface ResolvedHeroSection
  extends Omit<HeroSection, 'heading' | 'subheading' | 'body' | 'badge' | 'primaryCta' | 'secondaryCta' | 'media'> {
  heading?: string;
  subheading?: string;
  body?: string;
  badge?: string;
  primaryCta?: {
    label: string;
    link: string;
  };
  secondaryCta?: {
    label: string;
    link: string;
  };
  media?: {
    type: 'image' | 'video' | 'carousel';
    url?: string;
    urls?: string[];
    alt?: string;
    credit?: string;
    aspectRatio?: string;
    overlay?: boolean;
    overlayOpacity?: number;
    autoPlay?: boolean;
    autoPlayDelay?: number;
    fit?: MediaFit;
    position?: MediaPosition;
    transition?: CarouselTransition;
  };
}
