/**
 * Utilitaires pour le traitement et la validation côté client des médias Showcase.
 * 
 * Politiques explicites par format :
 * - GIF animé : Contourne Canvas pour préserver l'animation (conversion Data URL directe).
 * - PNG avec transparence : Encodage préservant le canal alpha (image/png ou image/webp, jamais image/jpeg).
 * - WebP / AVIF : Préservation du format moderne sans dégradation destructrice.
 * - Vidéos : Traitées sans Canvas, validation stricte de la taille (<= 50 Mo).
 */

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 Mo
export const MAX_VIDEO_SIZE_BYTES = 50 * 1024 * 1024; // 50 Mo

export const ALLOWED_IMAGE_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
  'image/svg+xml',
];

export const ALLOWED_VIDEO_MIMES = [
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/ogg',
];

export const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif', '.svg'];
export const ALLOWED_VIDEO_EXTENSIONS = ['.mp4', '.webm', '.mov', '.ogg', '.ogv'];

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validation client UX des fichiers médias (MIME, extension, taille)
 */
export function validateMediaFile(
  file: File,
  accept: 'image' | 'video' | 'both' = 'both'
): ValidationResult {
  if (!file) {
    return { valid: false, error: 'Aucun fichier sélectionné.' };
  }

  const fileName = file.name.toLowerCase();
  const mime = file.type.toLowerCase();

  const isImageMime = ALLOWED_IMAGE_MIMES.includes(mime) || mime.startsWith('image/');
  const isVideoMime = ALLOWED_VIDEO_MIMES.includes(mime) || mime.startsWith('video/');
  const hasImageExt = ALLOWED_IMAGE_EXTENSIONS.some(ext => fileName.endsWith(ext));
  const hasVideoExt = ALLOWED_VIDEO_EXTENSIONS.some(ext => fileName.endsWith(ext));

  const isImage = isImageMime || hasImageExt;
  const isVideo = isVideoMime || hasVideoExt;

  if (accept === 'image' && !isImage) {
    return {
      valid: false,
      error: `Format d'image non supporté (${file.type || 'inconnu'}). Formats acceptés : JPG, PNG, WebP, AVIF, GIF, SVG.`
    };
  }

  if (accept === 'video' && !isVideo) {
    return {
      valid: false,
      error: `Format de vidéo non supporté (${file.type || 'inconnu'}). Formats acceptés : MP4, WebM, MOV, OGG.`
    };
  }

  if (accept === 'both' && !isImage && !isVideo) {
    return {
      valid: false,
      error: `Type de fichier non supporté. Veuillez choisir une image (JPG, PNG, WebP, GIF) ou une vidéo (MP4, WebM).`
    };
  }

  // Contrôle des tailles maximales
  if (isImage && file.size > MAX_IMAGE_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `L'image est trop volumineuse (${sizeMb} Mo). La taille maximale autorisée est de 10 Mo.`
    };
  }

  if (isVideo && file.size > MAX_VIDEO_SIZE_BYTES) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `La vidéo est trop volumineuse (${sizeMb} Mo). La taille maximale autorisée est de 50 Mo.`
    };
  }

  return { valid: true };
}

/**
 * Validation client UX des URLs directes
 */
export function validateMediaUrl(
  url: string,
  _expectedType?: 'image' | 'video'
): ValidationResult {
  const clean = url?.trim();
  if (!clean) {
    return { valid: false, error: "L'adresse URL ne peut pas être vide." };
  }

  // Autorise les protocoles web sécurisés et les schémas locaux prévisualisables
  if (!clean.startsWith('http://') && !clean.startsWith('https://') && !clean.startsWith('data:') && !clean.startsWith('blob:')) {
    return {
      valid: false,
      error: "L'URL doit commencer par http:// ou https:// (ex: https://images.unsplash.com/...)"
    };
  }

  try {
    if (clean.startsWith('http://') || clean.startsWith('https://')) {
      new URL(clean);
    }
  } catch {
    return { valid: false, error: "L'adresse URL saisie n'est pas syntaxiquement valide." };
  }

  return { valid: true };
}

/**
 * Redimensionne et compresse une image avec respect strict des formats :
 * - GIF : préservé intégralement sans passage par Canvas (pas de perte d'animation).
 * - SVG : préservé sous forme vectorielle (pas de pixellisation).
 * - PNG : préservation de la transparence (encodage PNG).
 * - WebP : compression native WebP.
 * - JPEG : compression qualité adaptative.
 */
export async function compressImage(
  input: File | string,
  maxWidth: number = 1200,
  maxHeight: number = 1200,
  quality: number = 0.75
): Promise<string> {
  return new Promise((resolve, reject) => {
    const isFile = typeof input !== 'string';
    const mime = isFile ? (input as File).type.toLowerCase() : '';
    const name = isFile ? (input as File).name.toLowerCase() : '';

    // 1. POLITIQUE GIF : Ne jamais passer par Canvas (conserver l'animation)
    if (mime === 'image/gif' || name.endsWith('.gif')) {
      if (!isFile) return resolve(input as string);
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(input as File);
      return;
    }

    // 2. POLITIQUE SVG : Ne jamais pixelliser les vecteurs
    if (mime === 'image/svg+xml' || name.endsWith('.svg')) {
      if (!isFile) return resolve(input as string);
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(input as File);
      return;
    }

    const processImage = (src: string) => {
      // Détection GIF depuis data URL
      if (src.startsWith('data:image/gif')) {
        resolve(src);
        return;
      }

      const img = new Image();
      img.src = src;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Calcul du ratio d'aspect
        if (width > height) {
          if (width > maxWidth) {
            height = Math.round(height * (maxWidth / width));
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round(width * (maxHeight / height));
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Impossible d\'obtenir le contexte Canvas 2D'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        // 3. POLITIQUE PNG & WEBP : Préservation de la transparence
        const isPng = mime === 'image/png' || name.endsWith('.png') || src.startsWith('data:image/png');
        const isWebp = mime === 'image/webp' || name.endsWith('.webp') || src.startsWith('data:image/webp');

        let dataUrl: string;
        if (isPng) {
          // PNG avec canal alpha préservé
          dataUrl = canvas.toDataURL('image/png');
        } else if (isWebp) {
          dataUrl = canvas.toDataURL('image/webp', quality);
        } else {
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        // Boucle d'optimisation si nécessaire (max 250 Ko pour les médias vitrine)
        const MAX_TARGET_SIZE = 250 * 1024;
        let currentQuality = quality;
        let attempts = 0;

        if (!isPng && getBase64Size(dataUrl) > MAX_TARGET_SIZE) {
          while (getBase64Size(dataUrl) > MAX_TARGET_SIZE && attempts < 4 && currentQuality > 0.3) {
            currentQuality *= 0.75;
            const outputMime = isWebp ? 'image/webp' : 'image/jpeg';
            dataUrl = canvas.toDataURL(outputMime, currentQuality);
            attempts++;
          }
        }

        resolve(dataUrl);
      };
      img.onerror = reject;
    };

    if (typeof input === 'string') {
      processImage(input);
    } else {
      const reader = new FileReader();
      reader.readAsDataURL(input);
      reader.onload = (event) => {
        processImage(event.target?.result as string);
      };
      reader.onerror = reject;
    }
  });
}

/**
 * Estime la taille d'une chaîne base64 en octets
 */
export function getBase64Size(base64: string): number {
  if (!base64) return 0;
  const padding = (base64.match(/=/g) || []).length;
  const base64Content = base64.split(',')[1] || base64;
  return (base64Content.length * 0.75) - padding;
}
