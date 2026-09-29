import type { SectionMedia, RawSectionMedia, ShowcaseSection } from '../../types/showcase';

/**
 * Détecte si une URL est une Data URL locale ou Blob URL (aperçu temporaire non finalisé)
 */
export function isLocalPreviewUrl(url?: string | null): boolean {
  if (!url) return false;
  const clean = url.trim().toLowerCase();
  return clean.startsWith('data:') || clean.startsWith('blob:');
}

/**
 * Vérifie si une section contient des médias dont l'upload n'est pas encore finalisé
 * (présence de Data URL locale).
 */
export function hasUnfinalizedMedia(section?: Partial<ShowcaseSection> | null): boolean {
  if (!section) return false;

  // 1. Vérification section.media
  if (section.media) {
    if (isLocalPreviewUrl((section.media as any).url)) return true;
    if (section.media.urls && section.media.urls.some(u => isLocalPreviewUrl(u))) return true;
  }

  // 2. Vérification content.items (Masonry, Bento, etc.)
  if (section.content?.items) {
    for (const item of section.content.items) {
      if (isLocalPreviewUrl(item.imageUrl)) return true;
    }
  }

  return false;
}

export interface NormalizeOptions {
  /**
   * Si false (par défaut pour la sauvegarde Firestore), les Data URLs sont strictement interdites.
   * Si true (pour l'affichage d'un aperçu réactif en mémoire), les Data URLs sont acceptées temporairement.
   */
  allowLocalPreview?: boolean;
}

/**
 * Normaliseur unique pour SectionMedia :
 * - Garantit la discrimination stricte par mode :
 *     - image : media.url uniquement (urls supprimé)
 *     - video : media.url uniquement (urls supprimé)
 *     - carousel : media.urls uniquement (url supprimé)
 * - Règle de compatibilité legacy carrousel : lit media.url si media.urls est absent
 * - Interdit formellement la persistance des Data URLs lorsque allowLocalPreview=false
 * - Valide rigoureusement aspectRatio ('square' | '4/5' | '3/4' | '16/9')
 */
export function normalizeSectionMedia(
  raw?: RawSectionMedia | null,
  options: NormalizeOptions = {}
): SectionMedia | undefined {
  if (!raw || !raw.type) return undefined;

  const { allowLocalPreview = false } = options;

  const sanitizeUrl = (u?: string): string => {
    if (!u) return '';
    const clean = u.trim();
    if (!allowLocalPreview && isLocalPreviewUrl(clean)) {
      return '';
    }
    return clean;
  };

  const allowedRatios = ['square', '4/5', '3/4', '16/9'] as const;
  const validatedRatio = raw.aspectRatio && allowedRatios.includes(raw.aspectRatio as any)
    ? (raw.aspectRatio as 'square' | '4/5' | '3/4' | '16/9')
    : undefined;

  const base = {
    alt: raw.alt,
    credit: raw.credit,
    aspectRatio: validatedRatio,
    overlay: raw.overlay,
    overlayOpacity: raw.overlayOpacity,
    icon: raw.icon,
    fit: raw.fit,
    position: raw.position,
  };

  if (raw.type === 'carousel') {
    // Mode carrousel : media.urls est la source unique et exclusive de vérité
    let sourceUrls: string[] = [];
    if (Array.isArray(raw.urls) && raw.urls.length > 0) {
      sourceUrls = raw.urls;
    } else if (raw.url) {
      // Fallback passif de compatibilité legacy
      sourceUrls = [raw.url];
    }

    const cleanedUrls = sourceUrls.map(sanitizeUrl).filter(Boolean);

    return {
      ...base,
      type: 'carousel',
      urls: cleanedUrls,
      autoPlay: raw.autoPlay ?? true,
      autoPlayDelay: raw.autoPlayDelay ?? 5000,
      transition: raw.transition,
    };
  }

  if (raw.type === 'video') {
    const cleanUrl = sanitizeUrl(raw.url);
    return {
      ...base,
      type: 'video',
      url: cleanUrl,
      autoPlay: raw.autoPlay ?? true,
    };
  }

  // Mode image par défaut
  const cleanUrl = sanitizeUrl(raw.url || (Array.isArray(raw.urls) && raw.urls.length > 0 ? raw.urls[0] : ''));
  return {
    ...base,
    type: 'image',
    url: cleanUrl,
  };
}

/**
 * Assainit une section avant toute écriture / persistance Firestore.
 * Lance une exception bloquante si une Data URL locale est détectée.
 */
export function sanitizeSectionForFirestore<T extends Partial<ShowcaseSection>>(section: T): T {
  if (!section) return section;

  if (hasUnfinalizedMedia(section)) {
    throw new Error(
      "UPLOAD_NON_FINALISE: Impossible de sauvegarder une Data URL locale temporaire dans Firestore. Veuillez finaliser le téléversement ou renseigner une URL externe valide avant publication."
    );
  }

  const result = { ...section };

  if (result.media) {
    result.media = normalizeSectionMedia(result.media as any, { allowLocalPreview: false });
  }

  return result;
}
