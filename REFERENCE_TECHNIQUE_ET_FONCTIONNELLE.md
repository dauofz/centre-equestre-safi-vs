# 📘 RÉFÉRENCE TECHNIQUE & FONCTIONNELLE COMPLETE — CENTRE ÉQUESTRE DE SAFI (CES)
**Version : 4.0 | Date : Avril 2026**
**Objectif : Permettre une implémentation complète et autonome par n'importe quel développeur.**
**Contrainte de Bénévolat : 100% Gratuit, 100% Libre.**

---

## 1. ARCHITECTURE TECHNIQUE (STACK 100% LIBRE)
| Composant | Technologie Spécifiée | Note |
| :--- | :--- | :--- |
| **Framework UI** | React 18 + Vite | Performance et typage strict avec TypeScript. |
| **Styling** | Tailwind CSS 4.0 | Utilitaires natifs, pas de CSS custom lourd. |
| **Backend** | Firebase Firestore | NoSQL, temps réel, base gratuite (Spark tier). |
| **Auth** | Firebase Authentication | Google Login (priorité) + Email/Password (optionnel). |
| **Animations** | Motion (React) | Transitions fluides et micro-interactions. |
| **i18n** | i18next | Support multi-langues et détection RTL (Arabe). |
| **Performance** | UseRef + Passive Events | Optimisation du scrolling et des performances de rendu. |
| **Visualisation** | Recharts / D3 | Dashboards financiers et occupation. |
| **Génération PDF** | jsPDF / React-pdf | Factures et reçus adhérents. |

---

## 2. MODÈLE DE DONNÉES (FIRESTORE SCHEMA)

### 2.1. Collection `members` (Adhérents & Staff)
```json
{
  "uid": "string (PK)",
  "displayName": "string",
  "email": "string",
  "phoneNumber": "string",
  "role": "enum[admin, manager, instructor, secretary, rider]",
  "roles": "string[] (support multi-rôles)",
  "isMinor": "boolean",
  "birthDate": "timestamp",
  "galop": "number (0-7)",
  "riderObjective": "string",
  "tutor1": { "name": "string", "phone": "string", "email": "string" },
  "tutor2": { "name": "string", "phone": "string", "email": "string" },
  "isUnpaid": "boolean",
  "rgpdConsent": "boolean",
  "status": "enum[pending, active, suspended]",
  "createdAt": "timestamp"
}
```

### 2.2. Collection `horses` (Cavalerie)
```json
{
  "id": "string (PK)",
  "name": "string",
  "breed": "string",
  "birthYear": "number",
  "gender": "enum[m, f, g]",
  "chipNumber": "string",
  "healthStatus": "enum[healthy, treatment, critical]",
  "notes": "string",
  "ownerId": "string (null if belongs to club)",
  "lastServiceDate": "timestamp"
}
```

### 2.3. Collection `lessons` (Planning)
```json
{
  "id": "string (PK)",
  "title": "string",
  "start": "timestamp",
  "end": "timestamp",
  "instructorId": "string",
  "type": "enum[collective, private, field_work, show]",
  "maxParticipants": "number",
  "participants": "string[] (uids)",
  "horseAssignments": "map { riderUid: horseId }",
  "status": "enum[scheduled, completed, cancelled]"
}
```

---

## 3. LOGIQUE FONCTIONNELLE CRITIQUE (ALGORITHMES)

### 3.1. Gestion des Mineurs/Majeurs
- **Trigger :** `birthDate` input.
- **Logique :** Si `(Today - birthDate) < 18 ans`, l'UI *doit* masquer les champs contacts de l'enfant et rendre obligatoire `tutor1.name` et `tutor1.phone`.
- **Impact :** Les emails de facturation sont routés vers `tutor1.email` si `isMinor == true`.

### 3.2. Moteur de Relance Financière (Automatique)
- **Déclencheur :** Script planifié (Cron) tournant à 08h00.
- **Algorithme (J+2 à J+5) :**
  1. Requête `members` où `isUnpaid == true` ET `status == active`.
  2. Pour chaque membre, envoyer notification (Email/SMS).
- **Algorithme (J+5 minuit) :**
  1. Si `isUnpaid == true`, passer `status` à `suspended`.
  2. Envoyer alerte système : "Accès réservé suspendu".

### 3.3. Système d'Alertes (Dashboard Admin)
Au montage de `AdminPanel`, le système doit aggréger :
- `count(members where isUnpaid == true)`
- `count(horses where healthStatus == critical)`
- `count(stocks where quantity < criticalThreshold)`
- **Action :** Si un de ces comptes est > 0, afficher la modale d'alerte prioritaire.

---

## 4. DESIGN & INTERFACE (POLISH & MOOD)

### 4.1. Vitrine Publique
- **Mood :** Tradition équestre, Élégance, Confiance.
- **Couleurs :** Hunter Green (#1B3022), Gold Accents (#C5A059), Cream Background (#FDFBF7).
- **Redirection QR Code :** Script JS détectant `navigator.userAgent` :
  - Android -> Redirige vers Play Store.
  - iOS -> Redirige vers App Store.
  - Sinon -> Affiche landing page de téléchargement.

### 4.2. Internationalisation & RTL
- Le fichier `i18n.ts` doit configurer `dir` (Direction) :
  - `document.documentElement.dir = (language === 'ar') ? 'rtl' : 'ltr'`.
  - Utilisation de Tailwind `logical properties` (ex: `ms-4` au lieu de `ml-4`) pour le support RTL automatique.

---

## 5. DÉPLOYEMENT & ENVIRONNEMENT
1. **Firebase :** Créer un projet Spark. Activer Firestore (Region `europe-west2`).
2. **ENV Vars :**
   - `VITE_FIREBASE_CONFIG` : JSON de configuration.
   - `GEMINI_API_KEY` : Clé pour l'IA Assistant.
3. **Firestore Rules :** Déployer les règles garantissant que seul l'Admin `dauofz@gmail.com` a les droits d'écriture complets.

---

---

## 6. HISTORIQUE DES AMÉLIORATIONS & CORRECTIFS (MAINTENANCE)

### 6.1. Optimisations Techniques
- **Scrolling Fluide :** Migration de `useState` vers `useRef` pour le suivi du scroll, réduisant les calculs de rendu inutiles.
- **Header Dynamique :** Implémentation d'un décalage (`translate-y`) conditionnel pour éviter les chevauchements entre la barre de navigation et les bannières de statut (Hors Ligne / Connexion).
- **Linter & Types :** Correction des imports `lucide-react` manquants (ArrowUpRight) et des balises Motion mal formées.

### 6.2. Expérience Utilisateur (UX)
- **Navigation :** Ajout d'un bouton "Retour en haut" (Scroll to Top) intelligent apparaissant après 300px de défilement.
- **Header Adaptatif :** La barre de navigation s'adapte désormais à la présence de la barre de statut (mode connecté/hors-ligne) en appliquant un décalage vertical (`translate-y-8`) pour éviter toute superposition.
- **Fluidité de Navigation :** Ajustement des paliers de défilement pour éviter que la barre de navigation ne disparaisse trop brusquement (seuil augmenté à 80px de delta et 400px de profondeur).
- **Accessibilité :** Correction du contraste sur les bannières de notification et amélioration de la réactivité tactile sur mobile.

✅ **Document Maître Validé.** Ce document remplace toutes les versions précédentes et sert de guide unique pour la construction de l'application.
