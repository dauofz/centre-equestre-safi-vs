# Guide de Migration i18n - Prochaines Étapes

## État Actuel ✅

- Structure modulaire créée dans `src/lib/i18n/namespaces/`
- 8 namespaces prêts à l'emploi avec traductions essentielles
- Build fonctionnel, aucune régression
- Fichier principal `i18n.ts` toujours monolithique (2600 lignes)

## Objectif Final 🎯

Extraire **toutes** les traductions de `i18n.ts` vers les namespaces modulaires, réduisant le fichier principal à ~50-100 lignes de configuration pure.

---

## Méthode d'Extraction - Exemple Pratique

### Étape 1: Identifier les clés à extraire

Ouvrir `src/lib/i18n.ts` et repérer une section. Par exemple, les actions communes (lignes ~180-183):

```typescript
save: "Enregistrer",
cancel: "Annuler",
delete: "Supprimer",
edit: "Modifier",
```

### Étape 2: Vérifier si déjà dans namespace

Ouvrir `src/lib/i18n/namespaces/common.ts` :

```typescript
export const commonTranslations = {
  fr: {
    save: "Enregistrer",  // ✅ Déjà présent
    cancel: "Annuler",    // ✅ Déjà présent
    delete: "Supprimer",  // ✅ Déjà présent
    edit: "Modifier",     // ✅ Déjà présent
```

**Résultat:** Ces clés sont déjà extraites ! Passer aux suivantes.

### Étape 3: Extraire une nouvelle clé

Prenons `archive: "Archiver"` (ligne ~63 dans i18n.ts).

**Dans `common.ts`, ajouter:**
```typescript
fr: {
  // ... existing keys
  archive: "Archiver",  // ← Ajouté
},
ar: {
  // ... existing keys
  archive: "أرشفة",  // ← Ajouté
},
// ... répéter pour EN, ES, DE, IT
```

**Dans `i18n.ts`, modifier:**
```typescript
// AVANT (ligne 63):
archive: "Archiver",

// APRÈS:
// Supprimer cette ligne (maintenant dans common.ts)
```

### Étape 4: Importer le namespace dans i18n.ts

**En haut du fichier `i18n.ts`:**
```typescript
import { commonTranslations } from './i18n/namespaces';
```

**Dans la définition des ressources:**
```typescript
const resources = {
  fr: {
    translation: {
      ...commonTranslations.fr,  // ← Spread operator
      // ... autres clés restantes inline
```

### Étape 5: Tester

```bash
npm run build
```

Si le build passe ✅, continuer. Sinon, corriger l'erreur.

---

## Plan d'Extraction par Lots

### Lot 1: Actions Communes (30 min)
**Fichier cible:** `src/lib/i18n/namespaces/common.ts`

**Clés à vérifier/extraire depuis i18n.ts:**
- Lignes ~60-70: archive, archived, archiveSuccess, confirmDelete, deleteSuccess
- Lignes ~180-183: save, cancel, modify, edit
- Lignes ~103: search
- Lignes ~457: actions

**Déjà extraites:** ✅ save, cancel, delete, edit, archive, search, actions, noChangesDetected

**Reste à faire:**
- archived, archiveSuccess, confirmDelete, deleteSuccess, modify

---

### Lot 2: États et Statuts (30 min)
**Fichier cible:** `src/lib/i18n/namespaces/common.ts`

**Clés à extraire:**
- Lignes ~199-201: active, resting, injured
- Lignes ~224-226: statusActive, statusResting, statusInjured
- Lignes ~468-471: status_paid, status_pending, status_unpaid, status_refunded

**Action:** Déplacer vers `common.ts` ou créer nouveau namespace `statuses.ts` si trop nombreuses

---

### Lot 3: Chevaux - Identité (45 min)
**Fichier cible:** `src/lib/i18n/namespaces/horses.ts`

**Clés à extraire:**
- Lignes ~219-223: horseName, horseBreed, horseStatus, horseLevel
- Lignes ~169-178: sire, dam, microchip, passport, height, coatColor, sex, male, female, gelding
- Lignes ~190-191: breed, coat

**Déjà extraites:** ✅ horseName, horseBreed, horseStatus, horseLevel, statusActive, statusResting, statusInjured, levelBeginner, levelIntermediate, levelAdvanced, breed, coat, sex, male, female, gelding

**Reste à faire:** sire, dam, microchip, passport, height, coatColor

---

### Lot 4: Chevaux - Sections Fiche (45 min)
**Fichier cible:** `src/lib/i18n/namespaces/horses.ts`

**Clés à extraire:**
- Lignes ~130-140: health, hoofCare, feeding, training, skills, behavior, documents, history, alerts, identity

**Déjà extraites:** ✅ health, hoofCare, feeding, training, skills, behavior, identity, history

**Reste à faire:** documents, alerts

---

### Lot 5: Membres - Rôles et Types (30 min)
**Fichier cible:** `src/lib/i18n/namespaces/members.ts`

**Clés à extraire:**
- Lignes ~55-60: role_admin, role_manager, role_secretary, role_instructor, role_rider
- Lignes ~475-478: memberType, adult, minor, tutor

**Déjà extraites:** ✅ TOUS LES RÔLES ET TYPES

**Statut:** ✅ Complet

---

### Lot 6: Finances - Transactions (45 min)
**Fichier cible:** `src/lib/i18n/namespaces/finances.ts`

**Clés à extraire:**
- Lignes ~79-83: type_invoice, type_payment, type_quote, type_credit_note, type_expense
- Lignes ~472-474: cash, transfer, on_site
- Lignes ~84-88: companyDetails, taxId, legalAddress, bankDetails, iban

**Déjà extraites:** ✅ type_invoice, type_payment, type_expense, cash, transfer

**Reste à faire:** type_quote, type_credit_note, on_site, companyDetails, taxId, legalAddress, bankDetails, iban

---

### Lot 7: Planning - Séances (30 min)
**Fichier cible:** `src/lib/i18n/namespaces/planning.ts`

**Clés à extraire:**
- Lignes ~250-258: lessonType, cross, theory, maxRiders, minLevel, createLesson, lessonTitle, startTime, endTime
- Lignes ~261-266: placesLeft, full, assignedHorse, instructor, riderList

**Déjà extraites:** ✅ lessonType, addLesson, startTime, endTime, maxRiders, placesLeft, full, instructor, riderList, individualLesson, collectiveLesson, session, month

**Reste à faire:** cross, theory, minLevel, createLesson, lessonTitle, assignedHorse

---

### Lot 8: Admin - Modules (30 min)
**Fichier cible:** `src/lib/i18n/namespaces/admin.ts`

**Clés à extraire:**
- Lignes ~327-332: financeModule, horsesModule, membersModule, planningModule, stocksModule, configModule

**Déjà extraites:** ✅ TOUS LES MODULES

**Statut:** ✅ Complet

---

## Checklist de Progression

### Phase 1: Infrastructure ✅
- [x] Créer structure dossiers
- [x] Créer namespaces vides
- [x] Documenter architecture
- [x] Vérifier build

### Phase 2: Extraction Nomspaces (En cours)
- [x] common.ts - Base créée (~15 clés)
- [x] horses.ts - Base créée (~25 clés)
- [x] members.ts - Base créée (~30 clés)
- [x] finances.ts - Base créée (~12 clés)
- [x] planning.ts - Base créée (~14 clés)
- [x] admin.ts - Base créée (~20 clés)
- [x] showcase.ts - Base créée (~12 clés)

### Phase 3: Extraction Complète (À Faire)
- [ ] Lot 1: Actions communes restantes (5 clés)
- [ ] Lot 2: États et statuts (8 clés)
- [ ] Lot 3: Chevaux - Complément identité (6 clés)
- [ ] Lot 4: Chevaux - Sections complémentaires (2 clés)
- [ ] Lot 5: ✅ Members rôles/types (COMPLET)
- [ ] Lot 6: Finances - Transactions complémentaires (8 clés)
- [ ] Lot 7: Planning - Séances complémentaires (6 clés)
- [ ] Lot 8: ✅ Admin modules (COMPLET)

### Phase 4: Consolidation (Future)
- [ ] Supprimer toutes les traductions inline de i18n.ts
- [ ] Réduire i18n.ts à imports + configuration
- [ ] Tests complets multi-langues
- [ ] Mise à jour documentation

---

## Commandes Utiles

### Rechercher une clé dans i18n.ts
```bash
grep -n "archive:" src/lib/i18n.ts
```

### Compter les lignes restantes
```bash
wc -l src/lib/i18n.ts
```

### Vérifier build après modification
```bash
npm run build
```

### Tester en local
```bash
npm run dev
```

---

## Bonnes Pratiques

### 1. Toujours tester après chaque extraction
```bash
npm run build && echo "✅ Build OK" || echo "❌ Build échoué"
```

### 2. Extraire par groupe thématique
Ne pas mélanger chevaux, membres, finances dans le même commit.

### 3. Commit fréquent
```bash
git add src/lib/i18n/namespaces/common.ts src/lib/i18n.ts
git commit -m "feat(i18n): extract common translations to namespace"
```

### 4. Vérifier visuellement
Après chaque lot, tester l'application dans plusieurs langues.

### 5. Documenter les décisions
Si une clé est difficile à classifier, noter le choix dans README.md.

---

## Estimation Temps Restant

| Lot | Clés | Temps estimé |
|-----|------|--------------|
| Lot 1 | 5 | 15 min |
| Lot 2 | 8 | 20 min |
| Lot 3 | 6 | 20 min |
| Lot 4 | 2 | 10 min |
| Lot 6 | 8 | 25 min |
| Lot 7 | 6 | 20 min |
| **Total** | **~35 clés** | **~2 heures** |

**Note:** Ceci est une estimation conservative. Avec l'expérience, chaque lot prendra ~10-15 min.

---

## Prochaine Session Recommandée

**Durée:** 2 heures  
**Objectif:** Compléter l'extraction des 35 clés restantes  
**Résultat attendu:** i18n.ts réduit de ~2600 à ~2000 lignes

Commencer par **Lot 1: Actions communes restantes** (le plus simple).
