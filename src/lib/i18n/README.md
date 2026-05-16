# Architecture i18n - Centre Équestre Safi

## Structure

```
src/lib/i18n/
├── README.md                    # Ce fichier
├── namespaces/                  # Traductions par domaine métier
│   ├── index.ts                 # Export centralisé
│   ├── common.ts                # Traductions communes
│   ├── horses.ts                # Gestion cavalerie
│   ├── members.ts               # Gestion adhérents
│   ├── finances.ts              # Gestion financière
│   ├── planning.ts              # Planning & séances
│   ├── admin.ts                 # Administration
│   └── showcase.ts              # Site vitrine
└── (i18n.ts à la racine lib/)  # Configuration principale
```

## Philosophie

### Approche Progressive

L'architecture est conçue pour une migration **progressive et sûre** :

1. **État actuel** : `i18n.ts` contient toutes les traductions inline (2600+ lignes)
2. **Objectif** : Extraire progressivement les traductions dans les namespaces
3. **Avantage** : Aucune rupture, build fonctionnel à chaque étape

### Migration Pas à Pas

#### Étape 1 : Créer les namespaces (FAIT ✅)
- Fichiers de namespace créés avec traductions essentielles
- Structure modulaire en place
- Build fonctionnel

#### Étape 2 : Extraire progressivement (À FAIRE)
Pour chaque domaine métier :
1. Identifier les clés dans `i18n.ts`
2. Les copier dans le namespace correspondant
3. Mettre à jour `i18n.ts` pour importer du namespace
4. Tester le build

#### Étape 3 : Consolidation (Future)
Une fois tous les namespaces remplis :
- Remplacer complètement `i18n.ts` par des imports modulaires
- Supprimer les traductions inline
- Réduire `i18n.ts` à ~50 lignes de configuration

## Utilisation

### Importer un namespace spécifique

```typescript
import { horsesTranslations } from '@/lib/i18n/namespaces';

// Utiliser les traductions
const frHorses = horsesTranslations.fr;
```

### Ajouter une nouvelle traduction

1. **Dans le namespace approprié** (ex: `horses.ts`) :
```typescript
export const horsesTranslations = {
  fr: {
    // ... existing keys
    newKey: "Nouvelle traduction",
  },
  // ... autres langues
};
```

2. **Dans i18n.ts** (temporairement, pendant la migration) :
```typescript
// Ajouter la clé dans la section correspondante
```

## Namespaces Détaillés

### common.ts
Traductions réutilisables dans toute l'application :
- Boutons (save, cancel, delete, edit)
- Messages (confirmDelete, deleteSuccess)
- États (active, archived, pending)
- UI générale (search, actions)

### horses.ts
Gestion de la cavalerie :
- Identité cheval (nom, race, statut)
- Santé, alimentation, entraînement
- Compétences, comportement
- Niveaux équestres

### members.ts
Gestion des adhérents :
- Types (adulte, mineur, tuteur)
- Rôles (admin, manager, instructor, rider)
- Champs formulaire (nom, email, téléphone)
- Objectifs cavalier

### finances.ts
Gestion financière :
- Transactions (facture, paiement, dépense)
- Statuts (payé, en attente, impayé)
- Méthodes (espèces, virement)
- KPIs financiers

### planning.ts
Planning et séances :
- Types de séances (individuel, collectif)
- Gestion des places
- Horaires
- Instructeurs

### admin.ts
Panneau d'administration :
- Modules de gestion
- Alertes
- KPIs dashboard
- Configuration

### showcase.ts
Site vitrine public :
- Sections (services, tarifs, équipe)
- Hero section
- Footer
- Application mobile

## Bonnes Pratiques

### 1. Clés Uniques
Chaque clé doit être unique dans son namespace. Éviter les doublons.

### 2. Cohérence
Utiliser la même clé dans toutes les langues :
```typescript
fr: { save: "Enregistrer" },
en: { save: "Save" },
ar: { save: "حفظ" }
```

### 3. Contextualisation
Préférer des clés contextuelles :
```typescript
// ❌ Mauvais
button1: "Cliquer"

// ✅ Bon
saveHorse: "Enregistrer le cheval"
```

### 4. Interpolation
Pour les valeurs dynamiques, utiliser `{{variable}}` :
```typescript
placesLeft: "{{count}} places restantes"
```

## Migration Guide

### Comment extraire une section de i18n.ts

1. **Identifier la section** dans `i18n.ts` (ex: lignes 130-180 pour chevaux)

2. **Copier les clés** dans le namespace correspondant :
```typescript
// Dans horses.ts
export const horsesTranslations = {
  fr: {
    health: "Santé",
    feeding: "Alimentation",
    // ... copier depuis i18n.ts
  },
  // ... autres langues
};
```

3. **Mettre à jour i18n.ts** pour utiliser le namespace :
```typescript
import { horsesTranslations } from './i18n/namespaces';

const resources = {
  fr: {
    translation: {
      ...horsesTranslations.fr,
      // ... autres sections
    }
  }
};
```

4. **Tester** :
```bash
npm run build
```

5. **Supprimer** les clés extraites de `i18n.ts`

## Avantages de Cette Architecture

✅ **Modulaire** : Chaque domaine est isolé  
✅ **Maintenable** : Fichiers de taille raisonnable (<200 lignes)  
✅ **Évolutif** : Facile d'ajouter de nouveaux namespaces  
✅ **Sûr** : Migration progressive sans rupture  
✅ **Testable** : Chaque namespace peut être testé unitairement  
✅ **Collaboratif** : Plusieurs développeurs peuvent travailler sur différents namespaces  

## Prochaines Étapes

1. ✅ Structure de namespaces créée
2. ⏳ Extraire traductions communes (~100 clés)
3. ⏳ Extraire traductions chevaux (~150 clés)
4. ⏳ Extraire traductions membres (~200 clés)
5. ⏳ Extraire traductions finances (~100 clés)
6. ⏳ Extraire traductions planning (~80 clés)
7. ⏳ Extraire traductions admin (~120 clés)
8. ⏳ Extraire traductions showcase (~100 clés)
9. ⏳ Refactoriser i18n.ts final
10. ⏳ Tests complets multi-langues

## Notes Techniques

- **Format** : TypeScript objects (pas JSON) pour le type-checking
- **Encoding** : UTF-8 pour support Arabe
- **Fallback** : Français (`fallbackLng: 'fr'`)
- **Détection** : Browser language + localStorage
- **Debug** : Désactivé en production (`debug: false`)
