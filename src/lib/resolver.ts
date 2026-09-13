/**
 * Résolveur partagé — utilisé par :
 * - l'éditeur (SectionEditor → LivePreview)
 * - la vitrine publique (DynamicSectionRenderer)
 *
 * Transforme les champs MLString en strings pour la langue active.
 * Les champs imbriqués (CTA, media) sont résolus par les résolveurs spécifiques.
 */

import { resolveML } from '../types/vitrine';
import type { HeroSection, ResolvedHeroSection } from '../types/hero';

// ─── Résolveur Hero ─────────────────────────────────────────────────────────
// Ne résout QUE les champs MLString explicites. Les objets imbriqués (CTA,
// media.alt, media.credit) sont résolus manuellement.

export function resolveHero(raw: HeroSection, lang: string): ResolvedHeroSection {
  return {
    ...raw,
    heading: resolveML(raw.heading, lang),
    subheading: resolveML(raw.subheading, lang),
    body: resolveML(raw.body, lang),
    badge: resolveML(raw.badge, lang),
    primaryCta: raw.primaryCta
      ? {
          label: resolveML(raw.primaryCta.label, lang),
          link: resolveML(raw.primaryCta.link, lang),
        }
      : undefined,
    secondaryCta: raw.secondaryCta
      ? {
          label: resolveML(raw.secondaryCta.label, lang),
          link: resolveML(raw.secondaryCta.link, lang),
        }
      : undefined,
    media: raw.media
      ? {
          ...raw.media,
          alt: resolveML(raw.media.alt, lang),
          credit: resolveML(raw.media.credit, lang),
        }
      : undefined,
  };
}
