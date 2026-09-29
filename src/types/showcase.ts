import { Timestamp } from 'firebase/firestore';

export type MultilingualContent = {
  fr: string;
  en: string;
  es: string;
  ar: string;
};

export type ValuesMarqueeItem = {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  highlight?: boolean;
};

export type ValuesMarqueeData = {
  items: ValuesMarqueeItem[];
  speed?: number;
  direction?: 'left' | 'right';
  pauseOnHover?: boolean;
};

export type SectionItem = {
  title?: MultilingualContent | string;
  description?: MultilingualContent | string;
  icon?: string;
  price?: string | number;
  currency?: MultilingualContent | string;
  period?: MultilingualContent | string;
  features?: (MultilingualContent | string)[];
  isHighlighted?: boolean;
  imageUrl?: string;
  type?: 'image' | 'video';
  quote?: MultilingualContent | string;
  authorName?: string;
  authorRole?: string;
  avatarUrl?: string;
  rating?: number;
  caption?: MultilingualContent;
  credit?: string;
  order?: number;
  span?: { col: 1 | 2; row: 1 | 2 };
  bgOverride?: BgType;
  [key: string]: any;
};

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

export type VisibilityType = 'all' | 'desktop_only' | 'mobile_only';

export type BgType = 'light' | 'dark' | 'gradient' | 'transparent' | 'solid' | 'image' | 'video';

export type MediaFit = 'cover' | 'contain' | 'smart';
export type MediaPosition = 'center' | 'top' | 'bottom' | 'left' | 'right';
export type CarouselTransition = 'fade' | 'slide' | 'zoom' | 'blur' | 'vertical' | 'flip';

export interface BaseSectionMedia {
  alt?: MultilingualContent;
  credit?: MultilingualContent;
  /** Format d'image strictement typé (sans | string) */
  aspectRatio?: 'square' | '4/5' | '3/4' | '16/9';
  overlay?: boolean;
  overlayOpacity?: number;
  icon?: string;
  fit?: MediaFit;
  position?: MediaPosition;
}

export interface ImageSectionMedia extends BaseSectionMedia {
  type: 'image';
  /** Source de vérité unique pour le mode image */
  url: string;
  urls?: never;
  autoPlay?: never;
  autoPlayDelay?: never;
  transition?: never;
}

export interface VideoSectionMedia extends BaseSectionMedia {
  type: 'video';
  /** Source de vérité unique pour le mode vidéo */
  url: string;
  urls?: never;
  autoPlay?: boolean;
  autoPlayDelay?: never;
  transition?: never;
}

export interface CarouselSectionMedia extends BaseSectionMedia {
  type: 'carousel';
  url?: never;
  /** Source de vérité exclusive pour le mode carrousel */
  urls: string[];
  autoPlay?: boolean;
  autoPlayDelay?: number;
  transition?: CarouselTransition;
}

/**
 * Contrat média unidirectionnel avec union discriminée stricte :
 * - Mode 'image' : media.url est la source unique et exclusive de vérité (urls est interdit)
 * - Mode 'video' : media.url est la source unique et exclusive de vérité (urls est interdit)
 * - Mode 'carousel' : media.urls est la source unique et exclusive de vérité (url est interdit)
 * - Mode 'gallery' : géré de manière autonome dans content.items
 */
export type SectionMedia = ImageSectionMedia | VideoSectionMedia | CarouselSectionMedia;

/**
 * Entrée brute / non normalisée (formulaires d'édition ou données Firestore préexistantes)
 */
export interface RawSectionMedia {
  type?: 'image' | 'video' | 'carousel';
  url?: string;
  urls?: string[];
  alt?: MultilingualContent;
  credit?: MultilingualContent;
  aspectRatio?: 'square' | '4/5' | '3/4' | '16/9';
  overlay?: boolean;
  overlayOpacity?: number;
  autoPlay?: boolean;
  autoPlayDelay?: number;
  icon?: string;
  fit?: MediaFit;
  position?: MediaPosition;
  transition?: CarouselTransition;
}

export interface EffectsConfig {
  scrollAnimation: 'fade' | 'slide' | 'zoom' | 'parallax' | 'counter' | 'none';
  hoverEffect: 'lift' | 'scale' | 'glow' | 'underline' | 'none';
  transitionType?: 'fade' | 'slide' | 'none';
  parallaxSpeed?: number;
  staggerDelay?: number;
  triggerThreshold?: number;
  counterTarget?: number;
  duration?: number;
  easing?: string;
  pulse?: boolean;
  mobileOverride?: Partial<EffectsConfig>;
  fallbackReducedMotion?: boolean;
}

export interface ShowcaseSection {
  id: string;
  order: number;
  type: SectionType;
  isActive: boolean;
  visibility: VisibilityType;
  anchorId?: string;
  scrollOffset?: number;
  data?: ValuesMarqueeData;
  content: {
    title?: MultilingualContent;
    subtitle?: MultilingualContent;
    body?: MultilingualContent;
    badge?: MultilingualContent;
    ctaLabel?: MultilingualContent;
    ctaLink?: MultilingualContent;
    cta2Label?: MultilingualContent;
    cta2Link?: MultilingualContent;
    items?: SectionItem[];
    brandSlogan?: MultilingualContent;
    contact?: { address?: string; phone?: string; email?: string; hours?: string };
    socials?: { instagram?: string; facebook?: string; youtube?: string; linkedin?: string };
    newsletter?: { enabled?: boolean; placeholder?: MultilingualContent };
    copyright?: MultilingualContent;
  };
  media?: SectionMedia;
  layout: {
    columns?: number;
    alignment?: 'left' | 'center' | 'right';
    spacing?: 'none' | 'small' | 'standard' | 'large';
    bgType: BgType;
    bgConfig?: {
      color?: string;
      gradient?: string;
      overlayOpacity?: number;
      attachment?: 'scroll' | 'fixed' | 'local';
    };
    containerWidth?: 'narrow' | 'standard' | 'wide' | 'full';
    borderRadius?: string;
    shadow?: string;
    showScrollIndicator?: boolean;
    imagePosition?: 'left' | 'right';
    mobileImageFirst?: boolean;
    mobileOrder?: string[];
    loop?: boolean;
  };
  effects: EffectsConfig;
  seo?: {
    metaTitle?: MultilingualContent;
    metaDescription?: MultilingualContent;
    ogImage?: string;
    schemaType?: string;
  };
  metadata: {
    createdAt: Timestamp;
    updatedAt: Timestamp;
    author?: string;
  };
}

export type ResolvedSectionItem = {
  title?: string;
  description?: string;
  icon?: string;
  price?: string | number;
  currency?: string;
  period?: string;
  features?: string[];
  isHighlighted?: boolean;
  imageUrl?: string;
  type?: 'image' | 'video';
  quote?: string;
  authorName?: string;
  authorRole?: string;
  avatarUrl?: string;
  rating?: number;
  caption?: string;
  credit?: string;
  order?: number;
  span?: { col: 1 | 2; row: 1 | 2 };
  bgOverride?: BgType;
  [key: string]: any;
};

export type ResolvedContent = {
  title?: string;
  subtitle?: string;
  body?: string;
  badge?: string;
  ctaLabel?: string;
  ctaLink?: string;
  cta2Label?: string;
  cta2Link?: string;
  items?: ResolvedSectionItem[];
  brandSlogan?: string;
  contact?: { address?: string; phone?: string; email?: string; hours?: string };
  socials?: { instagram?: string; facebook?: string; youtube?: string; linkedin?: string };
  newsletter?: { enabled?: boolean; placeholder?: string };
  copyright?: string;
};

/**
 * Resolved section for client-side rendering with current language
 */
export type ActiveSection = Omit<ShowcaseSection, 'content'> & {
  content: ResolvedContent;
};
