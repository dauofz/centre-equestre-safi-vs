# Plan d’Implémentation : Lot « Médiathèque & Pipeline Médias Showcase »

## 1. Contrat média unidirectionnel (Règle d'or)
Chaque mode dispose d'une source unique et exclusive de vérité pour éliminer toute ambiguïté de synchronisation :

- **Mode `image`** :
  - **Source de vérité exclusive** : `media.url` (string).
  - `media.urls` n'est ni lu ni écrit en mode image.
- **Mode `vidéo`** :
  - **Source de vérité exclusive** : `media.url` (string).
  - `media.urls` n'est ni lu ni écrit en mode vidéo.
- **Mode `carrousel`** :
  - **Source de vérité exclusive** : `media.urls` (string[]).
  - `media.url` n'est **jamais** écrasé ni synchronisé avec `urls[0]`.
  - **Règle de rétrocompatibilité (Lecture seule)** : Si un carrousel existant ne contient pas encore `media.urls`, mais possède un ancien `media.url`, le lecteur/rendu utilise `[media.url]` en fallback passif temporaire. Dès toute modification dans l'admin, la liste est enregistrée dans `media.urls`.
- **Mode `galerie` (Masonry Gallery)** :
  - **Structure dédiée** : `section.content.items` (tableau de `{ imageUrl, type, title, caption, order, ... }`).
  - Aucun mélange implicite avec `section.media`.

---

## 2. Typage strict de `SectionMedia`
- Mise à jour de `src/types/showcase.ts` pour documenter et typer sans ambiguïté les champs :
  - `url?: string` : URL source unique pour 'image' et 'video', fallback legacy en lecture pour 'carousel'.
  - `urls?: string[]` : Tableau de diapositives, source unique pour 'carousel'.
- Élimination des casts `as any` dans `MediaTab.tsx` pour sécuriser les mutations d'état.

---

## 3. Validation de l'upload & Politiques médias

### Périmètre de validation :
- **Validation client UX** : Immédiate, informative, non bloquante de manière cryptique :
  - **Types MIME acceptés** :
    - Images : `image/jpeg`, `image/png`, `image/webp`, `image/avif`, `image/gif`, `image/svg+xml`.
    - Vidéos : `video/mp4`, `video/webm`, `video/quicktime` (.mov), `video/ogg`.
  - **Extensions autorisées** : `.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`, `.gif`, `.svg`, `.mp4`, `.webm`, `.mov`.
  - **Limites de taille** :
    - Images : max 10 Mo par fichier.
    - Vidéos : max 50 Mo par fichier.
  - **URL directes** : Validation des protocoles `http://`, `https://`, `data:`, `blob:`.
- **Sécurité réelle** : Déléguée au fournisseur de stockage / backend (Cloudinary / proxy de téléversement sécurisé).

### Politiques explicites par format :
1. **GIF animé** :
   - *Problème Canvas* : L'API HTML5 2D Canvas aplatit le GIF sur sa première frame et le convertit en JPEG statique.
   - *Politique* : Bypass complet de la compression Canvas pour les fichiers GIF. Conservation du format binaire original ou conversion directe en Data URL fidèle.
2. **Transparence PNG** :
   - *Problème Canvas* : `toDataURL('image/jpeg')` remplace le canal alpha transparent par du noir.
   - *Politique* : Compression préservant l'alpha en `image/png` ou `image/webp`. Jamais de conversion forcée en JPEG pour les PNG.
3. **WebP / AVIF** :
   - *Politique* : Formats modernes haute fidélité déjà optimisés. Si taille < 1 Mo, téléversement direct sans ré-échantillonnage destructif. Si compression requise, conversion en `image/webp`.
4. **Compression Canvas** :
   - *Politique* : Réservée aux grandes images matricielles JPG/PNG. Limitation douce à max 1200x1200px et qualité adaptative avec préservation de ratio.
5. **Vidéo** :
   - *Politique* : Aucun traitement Canvas. Contrôle strict de la taille (<= 50 Mo), vérification du type MIME `video/*`.

---

## 4. Tests de rendu public (Sans modification de renderer)
Vérification par tests Vitest automatisés sur les composants publics existants :
1. **Hero image** : Rendu effectif de `<img>` avec `src=media.url`.
2. **Hero vidéo** : Rendu effectif de `<video>` avec `src=media.url`.
3. **Hero carrousel** : Rendu effectif des slides basées sur `media.urls`.
4. **Hero carrousel fallback** : Rendu utilisant `media.url` si `media.urls` est absent.
5. **Fallback sans média** : Rendu propre sans balise orpheline ni fuite de placeholders.
6. **Ordre réel de Masonry Gallery** : Respect scrupuleux de l'ordre des éléments de `content.items`.
7. **Suppression** : Un média supprimé ou un item retiré disparaît instantanément du rendu.

*Règle d'arrêt : Aucun renderer public n'est modifié dans ce lot.*

---

## 5. Validation réelle de l'upload (Protocole de test)
Protocole de validation automatisé et manuel :
- Image réelle (JPG/PNG/WebP/GIF)
- Vidéo autorisée (MP4/WebM <= 50 Mo)
- URL externe valide (Unsplash, Mixkit, HTTPS)
- Simulation d'erreur (panne réseau / credentials absents -> fallback local gracieux)
- Annulation / Réinitialisation
- Remplacement de média existant
- Suppression définitive
