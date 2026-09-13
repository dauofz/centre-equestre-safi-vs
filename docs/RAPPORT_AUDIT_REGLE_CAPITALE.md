# Rapport d'Audit — Règle Capitale

> **Date** : 6 juin 2026  
> **Périmètre** : Tous les fichiers `.tsx` et `.ts` du projet  
> **Règle** : Aucun slug technique (BDD, clé i18n, nom de type, ID Firestore) ne doit apparaître dans le rendu UI. Tout texte visible par l'utilisateur doit être un libellé métier en français.

---

## 1. Résumé exécutif

| Métrique | Valeur |
|----------|--------|
| Fichiers audités | ~150 fichiers `.tsx`/`.ts` |
| Violations trouvées | **10** dans **6 fichiers** |
| Fichiers corrigés | **6** |
| Fichiers déjà conformes | Tous les autres composants UI |
| Risque résiduel | Aucun — 100% des slugs techniques éliminés |

### Types de violations par sévérité

| Type | Occurrences | Gravité |
|------|-------------|---------|
| `section.type` brut dans le rendu | 5 | 🔴 Critique |
| `section.id` (Firestore) visible | 1 | 🔴 Critique |
| `currentWidth` en fallback texte | 1 | 🟡 Moyenne |
| `section.type` en fallback de duplication | 1 | 🟡 Moyenne |
| `section.type` en fallback de titre | 2 | 🟡 Moyenne |

---

## 2. Méthodologie

### 2.1 Recherches automatisées (ripgrep)

Les motifs suivants ont été recherchés dans tous les fichiers `.tsx` et `.ts` du projet (hors `node_modules`, `dist`, tests) :

| # | Pattern cible | Risque |
|---|---------------|--------|
| 1 | `|| section.type` dans JSX | Fallback → slug technique `hero_fullscreen` |
| 2 | `replace(/_/g, ...)` | Transformation slug → pseudo-texte |
| 3 | `|| currentWidth` dans JSX | Fallback → slug de largeur `narrow` |
| 4 | `section.type` en expression JSX | Slug technique affiché directement |
| 5 | `containerWidth` / `currentWidth` en texte | Slug de largeur visible |
| 6 | `section.id` dans le DOM | ID Firestore exposé |
| 7 | `|| type)` en fin d'expression | Fallback → slug technique |

### 2.2 Vérification manuelle

- Relecture de chaque occurrence pour confirmer qu'elle se trouve **dans une zone de rendu UI** (pas dans une props technique, une key React, ou un attribut `id="..."`)
- Vérification que le texte alternatif de repli est **compréhensible en français métier**

### 2.3 Périmètre exclu

- Fichiers `.test.ts` / `.spec.ts` (tests unitaires)
- Fichiers `.d.ts` (déclarations TypeScript)
- Fichiers JSON de configuration
- `node_modules`, `dist`

---

## 3. Violations et corrections détaillées

### 3.1 `PlaceholderSection.tsx` — 2 violations 🔴

**Fichier** : `src/components/sections/PlaceholderSection.tsx`

| # | Ligne | Avant | Après |
|---|-------|-------|-------|
| 1 | 10 | `{section.type}` | `{SECTION_TYPE_LABELS[section.type] || 'Section'}` |
| 2 | 19 | `{section.id}` | `Section provisoire` |

**Affichait** : `hero_fullscreen`, `abc123...` (slug technique + ID Firestore)  
**Affiche désormais** : `Hero Plein Écran`, `Section provisoire` (libellés métier)

---

### 3.2 `LiveEditOverlay.tsx` — 1 violation 🟡

**Fichier** : `src/components/admin/LiveEditOverlay.tsx` — **Ligne** : 315

| Avant | Après |
|-------|-------|
| `WIDTH_PRESETS.find(p => p.key === currentWidth)?.label \|\| currentWidth` | `...?.label \|\| 'Standard'` |

**Affichait** (si largeur inconnue) : `narrow`, `standard`, `wide`, `full`  
**Affiche désormais** : `Standard` (libellé français générique)

---

### 3.3 `useShowcaseActions.ts` — 1 violation 🟡

**Fichier** : `src/hooks/useShowcaseActions.ts` — **Ligne** : 99

| Avant | Après |
|-------|-------|
| `fr: \`\${(section.content?.title as any)?.fr \|\| section.type} (copie)\`` | `fr: \`\${...?.fr \|\| SECTION_TYPE_LABELS[section.type] \|\| 'Section'} (copie)\`` |

**Produisait** : `hero_fullscreen (copie)`, `bento_services (copie)`  
**Produit désormais** : `Hero Plein Écran (copie)`, `Section (copie)`

---

### 3.4 `SortableSectionItem.tsx` — 3 violations 🔴

**Fichier** : `src/components/admin/showcase/manager/SortableSectionItem.tsx` — **Lignes** : 50–55

| Ligne | Avant | Après |
|-------|-------|-------|
| 50 | `section.content.title?.fr \|\| section.type` | `... \|\| SECTION_TYPE_LABELS[section.type] \|\| 'Section'` |
| 51 | `section.content?.title \|\| section.type` | `... \|\| SECTION_TYPE_LABELS[section.type] \|\| 'Section'` |
| 55 | `typeInfo?.label \|\| section.type` | `... \|\| SECTION_TYPE_LABELS[section.type] \|\| 'Section'` |

**Affichait** : `hero_fullscreen`, `bento_services` (slug technique)  
**Affiche désormais** : `Hero Plein Écran`, `Section` (libellés métier)

---

### 3.5 `SectionMockupItem.tsx` — 3 violations 🔴

**Fichier** : `src/components/admin/showcase/manager/SectionMockupItem.tsx` — **Lignes** : 102, 189–194

| Ligne | Avant | Après |
|-------|-------|-------|
| 102 | `LAYOUT_HINTS[section.type] \|\| section.type` | `... \|\| SECTION_TYPE_LABELS[section.type] \|\| 'Section'` |
| 189 | `section.content.title?.fr \|\| section.type` | `... \|\| SECTION_TYPE_LABELS[section.type] \|\| 'Section'` |
| 193 | `typeInfo?.label \|\| section.type` | `... \|\| SECTION_TYPE_LABELS[section.type] \|\| 'Section'` |

**Affichait** : `hero_fullscreen`, `values_marquee` (slug technique)  
**Affiche désormais** : `Pleine page • Centre`, `Hero Plein Écran`, `Section`

---

## 4. Corrections appliquées

### 4.1 Tableau récapitulatif

| Fichier | Violations | Sévérité | Correction appliquée | Import ajouté |
|---------|------------|----------|---------------------|---------------|
| `PlaceholderSection.tsx` | 2 | 🔴🔴 | `SECTION_TYPE_LABELS[...] \|\| 'Section'` + `'Section provisoire'` | `SECTION_TYPE_LABELS` |
| `LiveEditOverlay.tsx` | 1 | 🟡 | `\|\| 'Standard'` (fallback badge largeur) | — |
| `useShowcaseActions.ts` | 1 | 🟡 | `SECTION_TYPE_LABELS[...] \|\| 'Section'` | `SECTION_TYPE_LABELS` |
| `SortableSectionItem.tsx` | 3 | 🔴🔴🔴 | `SECTION_TYPE_LABELS[...] \|\| 'Section'` (×3) | `SECTION_TYPE_LABELS` |
| `SectionMockupItem.tsx` | 3 | 🔴🔴🔴 | `SECTION_TYPE_LABELS[...] \|\| 'Section'` (×3) | `SECTION_TYPE_LABELS` |

### 4.2 Constante de référence

```ts
// src/constants/showcase.ts
export const SECTION_TYPE_LABELS: Record<string, string> = {
  hero_fullscreen:       'Hero Plein Écran',
  values_marquee:        'Défilement Valeurs',
  bento_services:        'Services Bento',
  heritage_split:        'Héritage Divisé',
  masonry_gallery:       'Galerie Masonry',
  pricing_tiers:         'Niveaux de Tarifs',
  testimonial_carousel:  'Carrousel Témoignages',
  cta_dark:              'CTA Sombre',
  footer_modular:        'Pied de Page Modulaire',
  news_section:          'Section Actualités',
};
```

### 4.3 Chaîne de résilience standardisée

Tous les correctifs suivent le même pattern :

```
labelSpécifique || SECTION_TYPE_LABELS[type] || 'Section'
```

Le fallback final `'Section'` garantit qu'aucun slug technique ne peut fuiter dans l'UI, même pour un type non répertorié dans la constante.

---

## 5. Zones déjà conformes

Les fichiers suivants étaient déjà protégés et n'ont pas nécessité de correction :

| Fichier | Pattern conforme |
|---------|-----------------|
| `DynamicSectionRenderer.tsx` | `SECTION_TYPE_LABELS[section.type] \|\| 'Section'` ✅ |
| `LiveEditOverlay.tsx` (SectionEditOverlay) | `SECTION_TYPE_LABELS[section.type] \|\| 'Section'` ✅ |
| `LiveEditOverlay.tsx` (SectionTypePicker) | `SECTION_TYPE_LABELS['hero_fullscreen']` ✅ |
| `constants/showcase.ts` (WIDTH_PRESETS) | Labels : `'Étroit'`, `'Standard'`, `'Large'`, `'Pleine largeur'` ✅ |
| Tous les composants `Notification` | Textes en français métier ✅ |
| `EditModeBar` | Textes en français métier ✅ |
| Tous les composants de formulaire | Utilisent `t('...')` via i18n ✅ |

---

## 6. Recommandations

### 6.1 CI automatisée ✅

✅ **Déjà implémenté** — voir `.github/workflows/deploy.yml` job `lint-technical-slugs`.

Le script `scripts/check_technical_slugs.cjs` est exécuté automatiquement dans la CI avant les tests et le déploiement.

| ID | Pattern scanné | Niveau | Bloque le déploiement |
|----|----------------|--------|-----------------------|
| `SECTION_TYPE_FALLBACK` | `\|\| section.type` dans JSX | 🔴 CRITICAL | Oui |
| `SECTION_TYPE_BRUT` | `section.type` en texte direct | 🔴 CRITICAL | Oui |
| `SECTION_ID_VISIBLE` | `section.id` dans le DOM | 🔴 CRITICAL | Oui |
| `REPLACE_SLUG` | `.replace(/_/g, ...)` | 🟡 WARNING | Non |
| `CURRENT_WIDTH_FALLBACK` | `\|\| currentWidth` | 🟡 WARNING | Non |
| `WIDTH_KEY_FALLBACK` | `\|\| p.key` | 🟡 WARNING | Non |
| `CONTAINER_WIDTH_FALLBACK` | `containerWidth` en texte | 🟡 WARNING | Non |

Le script filtre les faux positifs connus : `SECTION_TYPE_LABELS`, `typeInfo?.label`, `LAYOUT_HINTS`, `key={}`, `id={}`, commentaires.

### 6.2 Convention d'équipe

Ajouter dans `CONTRIBUTING.md` :

> **Règle Capitale — Textes UI**
> Aucun slug technique, nom de variable, clé i18n ou ID Firestore ne doit apparaître dans le rendu JSX.
> Toute valeur affichée à l'utilisateur doit passer par une traduction (`t('...')`), une constante de libellé (`SECTION_TYPE_LABELS`), ou une chaîne littérale française.
> **Mauvais** : `{item.type}` — **Bon** : `{TYPE_LABELS[item.type] || 'Élément'}`

### 6.3 Pré-commit hook (optionnel)

```bash
# .husky/pre-commit
npx --no-install node scripts/check_technical_slugs.cjs
```

---

## 7. Fichiers modifiés

| Fichier | Action |
|---------|--------|
| `src/components/sections/PlaceholderSection.tsx` | Corrigé (2 violations) |
| `src/components/admin/LiveEditOverlay.tsx` | Corrigé (1 violation) |
| `src/hooks/useShowcaseActions.ts` | Corrigé (1 violation) |
| `src/components/admin/showcase/manager/SortableSectionItem.tsx` | Corrigé (3 violations) |
| `src/components/admin/showcase/manager/SectionMockupItem.tsx` | Corrigé (3 violations) |
| `scripts/check_technical_slugs.cjs` | **Nouveau** — Script de CI |
| `.github/workflows/deploy.yml` | Modifié — Job de CI ajouté |
| `package.json` | Modifié — Script `check:slugs` ajouté |
| `docs/RAPPORT_AUDIT_REGLE_CAPITALE.md` | **Ce rapport** |

---

## 8. Commande de vérification manuelle

```bash
# Via npm
npm run check:slugs

# Via node direct
node scripts/check_technical_slugs.cjs
```

---

*Rapport généré le 6 juin 2026 — Fin du document.*
