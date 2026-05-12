# Journal des Modifications (Changelog)

Toutes les modifications notables de ce projet seront documentées dans ce fichier.

Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/),
et ce projet adhère au [Versionnage Sémantique](https://semver.org/spec/v2.0.0.html).

## [4.1.0] - 2026-05-07

### Ajouté
- Nouveau composant `AssetUpload` pour la gestion simplifiée des fichiers médias.
- Guide de test complet (`GUIDE_TEST.md`) détaillant les procédures de validation.

### Changé
- **Refactoring Majeur du Panneau d'Administration** :
  - Extraction de la logique complexe de `AdminPanel.tsx` vers le hook personnalisé `useAdminPanelLogic`.
  - Réorganisation de `ManagementModals.tsx` en sous-composants spécialisés pour chaque type d'entité (Chevaux, Membres, Stocks, etc.).
  - Amélioration significative de la maintenabilité et de la lisibilité du code.
- **Optimisation des Performances** : Mise en place du chargement différé (Lazy Loading) pour les modules d'administration afin de réduire le temps de chargement initial.

### Sécurité
- Consolidation des logs de sécurité et suppression des fichiers de suivi temporaires au profit de ce journal centralisé.

## [4.0.0] - 2026-04-20

### Ajouté
- Publication de la **Référence Technique & Fonctionnelle v4.0** avec spécifications complètes du modèle de données Firestore.
- Système de gestion complet de la cavalerie (suivi santé, comportement, entraînement).
- Module de gestion des membres avec support des rôles multiples et consentement RGPD.
- Dashboard financier avec visualisation des revenus et dépenses.
- Support multi-langues (Français, Arabe, Anglais) avec gestion RTL native.

## [1.1.0] - 2024-12-15

### Sécurité
- **Protection des Secrets** : Migration de la configuration Firebase vers les variables d'environnement Vite (`.env`).
- **Règles Firestore** : Implémentation de règles de sécurité strictes empêchant l'accès non autorisé aux données sensibles (santé, finances).
- Validation au runtime de la configuration de l'API Gemini.

### Ajouté
- Système de notifications UI (`ToastNotification`) utilisant Framer Motion.
- Guide de déploiement sécurisé sur Firebase Hosting.
