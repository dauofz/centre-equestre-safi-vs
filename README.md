# Centre Équestre de Safi - Application Web

<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

Cette application web est le système de gestion interne et la vitrine publique du Centre Équestre de Safi. Elle permet la gestion des membres, des chevaux, la planification des cours, le suivi financier, et offre une interface publique dynamique et multilingue.

## Technologies Clés

*   **Frontend:** React, TypeScript, Vite
*   **Animations:** `motion/react` (anciennement Framer Motion)
*   **Routing:** `react-router-dom`
*   **Styling:** Tailwind CSS, PostCSS
*   **Base de données / Backend:** Firebase (Firestore, Authentication, Storage)
*   **Internationalisation:** `react-i18next`

## Configuration Locale

Pour faire fonctionner l'application sur votre machine en local, suivez ces étapes :

### 1. Prérequis

Assurez-vous d'avoir [Node.js](https://nodejs.org/en/) (version 18 ou supérieure) installé.

### 2. Installation des dépendances

Ouvrez votre terminal et exécutez :

```bash
npm install
```

### 3. Configuration Firebase

Ce projet utilise Firebase pour le backend. Les configurations publiques de votre projet Firebase sont stockées dans `firebase-applet-config.json`.

Si vous utilisez des clés API ou d'autres variables d'environnement sensibles (par exemple, pour des services tiers comme une API Gemini si elle est activée), créez un fichier nommé `.env.local` à la racine du projet et ajoutez-y vos variables. Par exemple :

```
VITE_GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE
```

**Note:** La `GEMINI_API_KEY` est utilisée pour l'intégration de l'assistant IA.

### 4. Lancement de l'application

Pour démarrer l'application en mode développement :

```bash
npm run dev
```

L'application sera accessible à l'adresse `http://localhost:5173` (ou un autre port si le 5173 est déjà utilisé).

## Scripts NPM Utiles

*   `npm run dev`: Lance l'application en mode développement avec Hot Reloading.
*   `npm run build`: Compile l'application pour la production. Le résultat se trouve dans le dossier `dist/`.
*   `npm run test`: Exécute les tests unitaires et d'intégration.
*   `npm run lint`: Exécute ESLint pour vérifier la conformité du code aux standards.
*   `npm run preview`: Permet de prévisualiser le build de production en local.

## Structure du Projet

*   `src/components`: Contient les composants React réutilisables.
*   `src/pages`: Contient les composants de page principale (routes).
*   `src/hooks`: Hooks React personnalisés pour la logique réutilisable.
*   `src/services`: Logique d'interaction avec les services externes (Firebase, APIs).
*   `src/context`: Contextes React pour la gestion de l'état global.
*   `src/types`: Définitions TypeScript pour les types de données.
*   `public/locales`: Fichiers de traduction pour `react-i18next`.
*   `firestore.rules`: Règles de sécurité Firestore.

## Internationalisation (i18n)

L'application prend en charge plusieurs langues via `react-i18next`. Les fichiers de traduction sont situés dans `public/locales/` et sont organisés par langue et par namespace.

## Déploiement

(Instructions de déploiement spécifiques, par exemple Firebase Hosting)

---

*Mis à jour le 14/07/2026*
