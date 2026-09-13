# Configuration Firebase pour le projet Centre Équestre de Safi

Ce document détaille la configuration de Firebase essentielle au bon fonctionnement et à la sécurité de l'application web du Centre Équestre de Safi.

## 1. Rôle de `firebase-applet-config.json`

Le fichier `firebase-applet-config.json` contient les identifiants publics de votre projet Firebase, tels que :
*   `projectId`
*   `appId`
*   `apiKey`
*   `authDomain`
*   `firestoreDatabaseId`
*   `storageBucket`
*   `messagingSenderId`
*   `measurementId`

**Pourquoi est-il sûr d'exposer l'API Key côté client ?**

Firebase est conçu pour que son API Key (`apiKey`) soit exposée dans les applications client (navigateurs, applications mobiles). Cette clé est utilisée pour identifier votre projet Firebase et permettre aux services client de communiquer avec le backend Firebase. Contrairement aux clés API de services traditionnels qui nécessitent une protection stricte, la `apiKey` de Firebase n'octroie pas d'accès direct à vos données ou ressources sensibles sans authentification et sans respecter les règles de sécurité définies dans Firestore et Storage.

L'accès réel à vos données est régi par :
*   **Firebase Authentication** : Qui peut accéder à l'application.
*   **Firestore Security Rules** : Quelles données peuvent être lues ou écrites par les utilisateurs authentifiés.
*   **Firebase Storage Security Rules** : Quels fichiers peuvent être stockés ou récupérés.

Tant que vos règles de sécurité sont correctement configurées, l'exposition de cette clé ne compromet pas la sécurité de votre backend.

## 2. Importance de `firestore.rules` pour la sécurité des données

Le fichier `firestore.rules` définit les règles de sécurité de votre base de données Firestore. Ces règles sont cruciales car elles déterminent qui peut lire, écrire, mettre à jour ou supprimer des données dans vos collections. Sans des règles strictes, vos données pourraient être exposées publiquement ou modifiées par des utilisateurs non autorisés.

**Principes clés des règles actuelles :**

*   **Sécurité par défaut (`secure by default`)** : La règle par défaut (`match /{document=**} { allow read, write: if false; }`) refuse tout accès non explicitement autorisé. C'est la meilleure pratique.
*   **Gestion des rôles** : Les règles utilisent des fonctions (`isSignedIn`, `isStaffOrAdmin`, `isAdmin`) pour attribuer des permissions basées sur l'état d'authentification de l'utilisateur et ses rôles définis dans la collection `members`.
*   **Granularité** : Les permissions sont définies au niveau de chaque collection (ex: `members`, `horses`, `transactions`, `site_sections`), assurant un contrôle fin sur l'accès aux différents types de données.
*   **Confidentialité des transactions** : Les utilisateurs ne peuvent lire que leurs propres transactions, tandis que le personnel et les administrateurs ont un accès plus large.

## 3. Points de vigilance et recommandations concernant les règles Firestore

Lors de l'audit de `firestore.rules`, un point de vigilance majeur a été identifié concernant la gestion des administrateurs :

*   **Gestion des administrateurs hardcodés dans `isAdminEmail()`** :
    *   **Problème actuel** : La fonction `isAdminEmail()` [firestore.rules:11-16] inclut des adresses e-mail et un `UID` (`bI2aQeiBYNOCgNL8mCFJNaYFnxr1`) codés en dur. Cela signifie que pour ajouter, modifier ou retirer un administrateur ayant un accès "super-admin" (notamment pour la collection `/vitrine`), il est nécessaire de modifier directement le fichier `firestore.rules` et de le redéployer. C'est une approche rigide et peu scalable.
    *   **Recommandation** : Pour une gestion plus dynamique et flexible des rôles d'administrateur, il est fortement recommandé d'utiliser l'une des méthodes suivantes :
        1.  **Firebase Authentication Custom Claims** : Attribuez un rôle personnalisé (`admin: true`) aux utilisateurs administrateurs via les fonctions Cloud Firebase. Les règles Firestore pourront alors vérifier `request.auth.token.admin == true`. Cela permet de modifier les privilèges d'un utilisateur sans toucher aux règles de sécurité.
        2.  **Collection de rôles Firestore** : Créez une collection dédiée (par exemple, `/admins`) qui liste les `UID` des utilisateurs administrateurs. Les règles Firestore vérifieraient alors l'existence de `request.auth.uid` dans cette collection (`exists(/databases/$(database)/documents/admins/$(request.auth.uid))`). Cela offre également une gestion dynamique des administrateurs.

L'implémentation actuelle de `isStaffOrAdmin()` et `isAdmin()` basée sur la collection `members` est une bonne pratique pour les rôles moins critiques. Cependant, pour le rôle de "super-admin" défini par `isAdminEmail()`, une approche plus dynamique améliorerait grandement la maintenabilité et la sécurité.

## 4. Recommandations générales pour la configuration Firebase

*   **Variables d'environnement** : Pour les services Firebase (par exemple, `functions`, `storage`), utilisez les configurations de projet Firebase et les variables d'environnement pour stocker les informations sensibles plutôt que de les coder en dur. Pour les applications client, utilisez un fichier `.env.local` pour les clés non-publiques, et assurez-vous qu'il est exclu du contrôle de version (`.gitignore`).
*   **Firebase Hosting** : Configurez Firebase Hosting pour servir l'application front-end. Utilisez les fonctionnalités de `rewrites` et `headers` pour une meilleure gestion du SEO et de la sécurité (par exemple, Content Security Policy - CSP).
*   **Surveillance et Alertes** : Mettez en place une surveillance sur Firebase Performance Monitoring, Crashlytics, et les logs des fonctions Cloud pour détecter et réagir rapidement aux problèmes.
*   **Authentification** : Adaptez les fournisseurs d'authentification Firebase (Google, Email/Password, etc.) aux besoins de l'application. Si des systèmes d'authentification externes sont nécessaires, utilisez Firebase Authentication pour gérer les tokens et les sessions.
*   **Règles de Storage** : Définissez des règles de sécurité strictes pour Firebase Storage afin de contrôler qui peut télécharger, lire ou supprimer des fichiers multimédias.
*   **Sauvegardes** : Planifiez des sauvegardes régulières de votre base de données Firestore.

Cette documentation vise à servir de référence pour comprendre et maintenir la configuration Firebase du projet.