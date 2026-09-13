/**
 * Adaptateur de compatibilité ascendante.
 * Convertit une ancienne ShowcaseSection (Firestore) en HeroSection (nouveau format).
 * Permet de lire les données existantes sans plantage pendant la migration.
 */

import type { ShowcaseSection } from '../types/showcase';
import type { HeroSection } from '../types/hero';

export function adaptOldHero(old: ShowcaseSection): HeroSection {
  const c = old.content || {};
  const m = old.media;
  const l = old.layout || {} as any;
  const e = old.effects;

  return {
    id: old.id,
    type: 'hero_fullscreen',
    order: old.order,
    isActive: old.isActive,
    visibility: old.visibility || 'all',

    // Contenu
    heading: c.title as any,
    subheading: c.subtitle as any,
    body: c.body as any,
    badge: c.badge as any,
    primaryCta: c.ctaLabel
      ? {
          label: c.ctaLabel as any,
          link: c.ctaLink || { fr: '', en: '', es: '', ar: '' },
        }
      : undefined,
    secondaryCta: c.cta2Label
      ? {
          label: c.cta2Label as any,
          link: c.cta2Link || { fr: '', en: '', es: '', ar: '' },
        }
      : undefined,

    // Media
    media: m
      ? {
          type: m.type || 'image',
          url: m.url,
          urls: m.urls,
          alt: m.alt,
          credit: m.credit,
          overlay: m.overlay,
          overlayOpacity: m.overlayOpacity,
          aspectRatio: m.aspectRatio,
          autoPlay: m.autoPlay,
          autoPlayDelay: m.autoPlayDelay,
          fit: m.fit || 'smart',
          position: m.position,
          transition: m.transition || 'fade',
        }
      : undefined,

    // Layout — préserve 'gradient' et 'transparent' pour Héro
    layout: {
      bgType: (['light', 'dark', 'gradient', 'transparent'].includes(l.bgType) ? l.bgType as HeroSection['layout']['bgType'] : 'light'),
      alignment: l.alignment || 'center',
      containerWidth: l.containerWidth || 'standard',
      spacing: l.spacing || 'standard',
      showScrollIndicator: l.showScrollIndicator,
      borderRadius: l.borderRadius,
      shadow: l.shadow,
      imagePosition: l.imagePosition,
      mobileImageFirst: l.mobileImageFirst,
    },

    // Effets
    effects: {
      scrollAnimation: e?.scrollAnimation,
      hoverEffect: e?.hoverEffect,
      parallaxSpeed: e?.parallaxSpeed,
      staggerDelay: e?.staggerDelay,
      duration: e?.duration,
      easing: e?.easing,
      fallbackReducedMotion: e?.fallbackReducedMotion,
      pulse: e?.pulse,
    },
  };
}
