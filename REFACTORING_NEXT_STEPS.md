# Guide de Refactoring - Projet Centre Équestre

## État Actuel ✅

### Architecture Hooks
- Structure modulaire créée dans `src/hooks/`
- Hooks personnalisés extraits : useDirtySections, useVitrineEdit, useSectionActions, useSectionEditor
- Build fonctionnel, aucune régression

### Internationalisation
- Migration complète vers HttpBackend + JSON
- Fichier `i18n.ts` réduit à 31 lignes de configuration
- 8 namespaces avec traductions dans `public/locales/`

---

## Composants Refactorisés

### 1. App.tsx (634 → ~250 lignes)
**Hooks extraits :**
- `useDirtySections` : Tracking des modifications non sauvegardées
- `useVitrineEdit` : Mode édition et raccourcis clavier
- `useSectionActions` : Opérations CRUD sur les sections

### 2. SectionEditor.tsx (1536 → 474 lignes)
**Hook extrait :**
- `useSectionEditor` : Logique d'édition multilingue, onglets, validation

### 3. useAdminPanelLogic.ts (646 → 45 lignes)
**Hooks extraits :**
- `useAdminUIState` : État UI de l'admin
- `useAdminDashboard` : Logique dashboard

---

## Prochaines Étapes Recommandées

### Phase 1: Performance (Prioritaire)
- [ ] Analyser le bundle avec `vite-bundle-analyzer`
- [ ] Optimiser les imports d3, recharts, lucide-react
- [ ] Implémenter le code-splitting granulaire

### Phase 2: Tests
- [ ] Ajouter tests pour useDirtySections
- [ ] Ajouter tests pour useVitrineEdit
- [ ] Ajouter tests pour useSectionActions
- [ ] Couvrir les modules admin critiques

### Phase 3: Sécurité
- [ ] Audit des clés Firebase dans le bundle
- [ ] Vérifier les règles Firestore
- [ ] Implémenter CSP (Content Security Policy)

---

## Commandes Utiles

### Vérifier le build
```bash
npm run build
```

### Lancer les tests
```bash
npm run test
```

### Lint le projet
```bash
npm run lint
```

---

*Guide mis à jour le 16/06/2026*
