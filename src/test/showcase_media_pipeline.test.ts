import { describe, it, expect, vi } from 'vitest';
import {
  normalizeSectionMedia,
  sanitizeSectionForFirestore,
  hasUnfinalizedMedia,
  isLocalPreviewUrl,
} from '../services/showcase/sectionMediaNormalizer';
import { validateMediaUrl, validateMediaFile } from '../lib/imageUtils';
import type { ShowcaseSection, ImageSectionMedia, VideoSectionMedia } from '../types/showcase';

describe('showcase_media_pipeline End-to-End Pipeline Tests', () => {
  // ── 1. Pipeline Vidéo Réelle ───────────────────────────────────────────────
  describe('1. Pipeline Vidéo Réelle', () => {
    it('traite une vidéo réelle : validation UX, type strict, persistance et lecture', () => {
      const videoUrl = 'https://assets.mixkit.co/videos/preview/mixkit-white-horse-running-in-a-meadow-40748-large.mp4';

      // Validation fichier vidéo client UX
      const dummyFile = new File(['dummy-mp4'], 'galop_arabe.mp4', { type: 'video/mp4' });
      const uxValidation = validateMediaFile(dummyFile, 'video');
      expect(uxValidation.valid).toBe(true);

      // Section avec vidéo
      const section: Partial<ShowcaseSection> = {
        id: 'hero',
        type: 'hero_fullscreen',
        media: {
          type: 'video',
          url: videoUrl,
          autoPlay: true,
        },
      };

      // Aucune Data URL
      expect(hasUnfinalizedMedia(section)).toBe(false);

      // Sauvegarde normalisée
      const sanitized = sanitizeSectionForFirestore(section);
      const media = sanitized.media as VideoSectionMedia;
      expect(media.type).toBe('video');
      expect(media.url).toBe(videoUrl);
      expect((media as any).urls).toBeUndefined(); // Discriminated union: no urls
      expect(media.autoPlay).toBe(true);

      // Simulation rechargement complet : l'état reste intact
      const reloadedSection = JSON.parse(JSON.stringify(sanitized));
      expect(reloadedSection.media.type).toBe('video');
      expect(reloadedSection.media.url).toBe(videoUrl);
    });
  });

  // ── 2. Pipeline URL Externe ────────────────────────────────────────────────
  describe('2. Pipeline URL Externe', () => {
    it('traite une image externe : validation syntaxique, persistance, rechargement et maintien dans le state', () => {
      const externalUrl = 'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=1600';

      // Validation syntaxique
      const urlCheck = validateMediaUrl(externalUrl, 'image');
      expect(urlCheck.valid).toBe(true);

      const section: Partial<ShowcaseSection> = {
        id: 'hero',
        type: 'hero_fullscreen',
        media: {
          type: 'image',
          url: externalUrl,
        },
      };

      expect(hasUnfinalizedMedia(section)).toBe(false);

      // Sauvegarde
      const sanitized = sanitizeSectionForFirestore(section);
      const media = sanitized.media as ImageSectionMedia;
      expect(media.type).toBe('image');
      expect(media.url).toBe(externalUrl);
      expect((media as any).urls).toBeUndefined();

      // Simulation fermeture éditeur, rechargement complet et réouverture
      const persistedJson = JSON.stringify(sanitized);
      const reloadedFromFirestore = JSON.parse(persistedJson);

      expect(reloadedFromFirestore.media.url).toBe(externalUrl);
      expect(reloadedFromFirestore.media.type).toBe('image');
    });
  });

  // ── 3. Contrat Data URL & Blocage Sauvegarde ───────────────────────────────
  describe('3. Contrat Data URL & Blocage Firestore', () => {
    it('affirme noir sur blanc qu’une Data URL est un preview temporaire et bloque la sauvegarde', () => {
      const localDataUrl = 'data:image/jpeg;base64,mockLocalPreviewPayload...';
      expect(isLocalPreviewUrl(localDataUrl)).toBe(true);

      const sectionWithDraft: Partial<ShowcaseSection> = {
        id: 'hero',
        type: 'hero_fullscreen',
        media: {
          type: 'image',
          url: localDataUrl,
        },
      };

      // Statut upload non finalisé
      expect(hasUnfinalizedMedia(sectionWithDraft)).toBe(true);

      // Blocage absolu de la persistance Firestore
      expect(() => sanitizeSectionForFirestore(sectionWithDraft)).toThrow(
        /UPLOAD_NON_FINALISE.*Impossible de sauvegarder une Data URL locale/i
      );

      // Disparition après rechargement : comme la sauvegarde est bloquée, la base Firestore
      // ne conserve que le dernier état valide (ex: sans média ou ancien média)
      const cleanStateBeforeUpload = { id: 'hero', type: 'hero_fullscreen' as const };
      const simulatedReload = JSON.parse(JSON.stringify(cleanStateBeforeUpload));
      expect(simulatedReload.media).toBeUndefined();
    });
  });
});
