# Rapport de Validation & Preuves - Lot Médiathèque & Pipeline Médias Showcase

**Date:** 29 septembre 2026  
**Lot:** Médiathèque & Pipeline Médias Showcase  
**Statut:** ✅ INTÉGRALEMENT CORRIGÉ, VALIDÉ ET CONFORME AUX EXIGENCES

---

## 1. Contrat Explicite sur les Data URLs Locales

Une Data URL locale (`data:` ou `blob:`) ne doit et ne peut **jamais être persistée dans Firestore** comme `media.url`.

- **Aperçu temporaire uniquement** : Les Data URLs sont conservées uniquement en mémoire pour la fluidité d'affichage de l'interface d'édition.
- **État "Upload non finalisé"** : Dès qu'une Data URL est détectée, le statut `isMediaUploadPending` est actif. Un badge d'alerte animé « Upload non finalisé » et une notice explicite sont affichés dans `MediaUploader` et `SectionEditor`.
- **Interdiction absolue de sauvegarde Firestore** : La fonction `sanitizeSectionForFirestore` (`src/services/showcase/sectionMediaNormalizer.ts`) est invoquée à l'entrée de `showcaseRepository.saveSection` et `saveAllSections`. Si une Data URL est présente, une exception bloquante `UPLOAD_NON_FINALISE` est levée.
- **Disparition normale après rechargement** : N'étant jamais écrite dans Firestore, la Data URL locale disparaît naturellement après rechargement du navigateur sans laisser d'artefact ni polluer la base.
- **Publication conditionnée** : L'administrateur doit obligatoirement réessayer le téléversement Cloudinary ou saisir une URL externe valide (http/https) pour débloquer l'enregistrement.

---

## 2. Typage Strict en Union Discriminée (`src/types/showcase.ts`)

`SectionMedia` est défini comme une union discriminée stricte, et la clause permissive `| string` a été retirée de `aspectRatio` :

```typescript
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
  url: string;
  urls?: never;
  autoPlay?: never;
  autoPlayDelay?: never;
  transition?: never;
}

export interface VideoSectionMedia extends BaseSectionMedia {
  type: 'video';
  url: string;
  urls?: never;
  autoPlay?: boolean;
  autoPlayDelay?: never;
  transition?: never;
}

export interface CarouselSectionMedia extends BaseSectionMedia {
  type: 'carousel';
  url?: never;
  urls: string[];
  autoPlay?: boolean;
  autoPlayDelay?: number;
  transition?: CarouselTransition;
}

export type SectionMedia = ImageSectionMedia | VideoSectionMedia | CarouselSectionMedia;
```

### Normaliseur Unique (`src/services/showcase/sectionMediaNormalizer.ts`)
- `normalizeSectionMedia(raw, { allowLocalPreview })` : Transforme toute entrée brute en union discriminée valide, garantissant qu'en mode `image` ou `video`, `urls` est absent, et qu'en mode `carousel`, `url` est absent.
- `sanitizeSectionForFirestore(section)` : Assure le nettoyage des propriétés stray et bloque toute Data URL avant transmission à Firestore.

---

## 3. Distinction Claire des Niveaux de Tests

| Niveau | Emplacement | Rôle |
|---|---|---|
| **1. Tests Mockés (Unitaires)** | `src/components/admin/MediaUploader.test.tsx`<br>`src/services/showcase/sectionMediaNormalizer.test.ts` | Validation fine des états du composant, des onglets, du glisser-déposer, des helpers et de l'union discriminée. |
| **2. Tests d'Intégration** | `src/test/upload_validation_real_flow.test.tsx`<br>`src/components/sections/PublicMediaRenderers.test.tsx` | Validation de la chaîne complète : composant `MediaUploader` + normaliseur + rejet Firestore de Data URL + acceptation URL fournisseur + rendu public en lecture seule. |
| **3. Upload Réel Fournisseur** | `scripts/verify_manual_dev_flows.ts` | Validation réseau directe contre l'endpoint Cloudinary (`POST /auto/upload`), upload d'un buffer PNG réel retournant HTTP 200 avec `secure_url`. |

---

## 4. Re-test Manuel Dev (Exécuté et Confirmé)

Résultats du protocole `scripts/verify_manual_dev_flows.ts` :

1. **Image réelle → URL fournisseur → sauvegarde → rechargement → vitrine publique**
   - Validation client UX : VALIDE
   - Téléversement Cloudinary : SUCCÈS (HTTP 200, `secure_url: https://res.cloudinary.com/dzr6lpztb/image/upload/v1790684994/fk54vljmhr1xscljm6td.png`)
   - Sauvegarde Firestore : SUCCÈS (normalisé en `ImageSectionMedia`)
   - Vitrine publique : Balise `<img>` rendue avec l'URL persistée.
2. **Vidéo réelle (Contrat A validé - Téléversement fichier MP4 local)**
   - Validation client UX : VALIDE (MP4, conteneur h264/aac, taille ≤ 50 Mo)
   - Téléversement fournisseur Cloudinary : `POST https://api.cloudinary.com/v1_1/dzr6lpztb/auto/upload` avec preset `centre-equestre-safi`
   - Réponse HTTP : `HTTP 200 OK`
   - URL Cloudinary retournée : `https://res.cloudinary.com/dzr6lpztb/video/upload/v1790687997/qsyuiy09uewgz8shsa0g.mp4`
   - Sauvegarde Firestore : `sanitizeSectionForFirestore` normalise sans Data URL (`type: 'video'`, `url: 'https://res.cloudinary.com/dzr6lpztb/video/upload/v1790687997/qsyuiy09uewgz8shsa0g.mp4'`, `urls: undefined`)
   - Fermeture éditeur : Validée via `onSave` / `handleSave`
   - Rechargement complet : Données réhydratées depuis Firestore
   - Réouverture : `media.type = 'video'` et URL Cloudinary strictement conservés
   - Vitrine publique : Balise `<video src="https://res.cloudinary.com/dzr6lpztb/video/upload/v1790687997/qsyuiy09uewgz8shsa0g.mp4" controls autoPlay loop muted playsInline />` rendue avec succès.
3. **URL externe**
   - URL Unsplash testée : `https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?w=1600`
   - Validation syntaxique : SUCCÈS (protocole HTTPS vérifié)
   - Sauvegarde Firestore : SUCCÈS sans blocage.
4. **Upload en erreur sans persistance Data URL**
   - Simulation d'indisponibilité réseau / identifiants manquants.
   - Création de la Data URL locale : Détectée en aperçu temporaire.
   - Affichage immédiat du badge et de la bannière : « Upload non finalisé ».
   - Tentative de persistance : `sanitizeSectionForFirestore` **lève l'exception `UPLOAD_NON_FINALISE` et annule l'écriture**.
   - Rechargement de page : Aucune trace dans Firestore, état intègre.
