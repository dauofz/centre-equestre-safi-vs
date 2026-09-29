# Micro-lot: Ajout de l'export mlFields dans src/constants/showcase.ts

## Objectif unique
Ajouter l'export de la constante mlFields dans src/constants/showcase.ts pour résoudre l'erreur de build qui provoque une page blanche.

## Diagnostic de référence
- Erreur de build: ""mlFields" is not exported by "src/constants/showcase.ts", imported by "src/services/showcase/seed.ts""
- Cette erreur empêche la compilation de l'application, résultant en une page blanche malgré le serveur démarré
- Le fichier src/services/showcase/seed.ts importe mlFields depuis '../../constants/showcase' à la ligne 8
- La fonction initMultilingualContent utilise mlFields comme premier argument pour traiter les champs multilingues

## Fichiers de lecture
- src/constants/showcase.ts (fichier à modifier)
- src/services/showcase/seed.ts (fichier utilisant l'import)
- src/utils/multilingual.ts (pour comprendre l'usage de initMultilingualContent)
- package.json (pour vérifier les scripts de build)

## Fichiers modifiables
- src/constants/showcase.ts uniquement

## Fichiers exclus
- Tous les autres fichiers du projet

## Symbole ou bloc cible
- Export manquant de mlFields dans src/constants/showcase.ts

## Ancien comportement
- Aucune exportation de mlFields dans src/constants/showcase.ts
- Erreur de compilation lors de l'import dans seed.ts

## Nouveau comportement attendu
- Export const mlFields = ['title', 'subtitle', 'badge', 'body', 'ctaLabel', 'cta2Label'] as const;
- Compilation réussie de l'application
- Affichage correct de la page d'accueil

## Comportements qui ne doivent pas changer
- Toutes les autres exportations de src/constants/showcase.ts (MOTION_EASINGS, DEFAULT_MEDIA, COLLECTIONS)
- Le fonctionnement de initMultilingualContent dans src/utils/multilingual.ts
- L'utilisation de mlFields dans les fichiers qui l'importent

## Tests ou vérifications réellement disponibles
- Exécution du script de build: npm run build
- Vérification que l'erreur TypeScript disparaît
- Vérification que le serveur démarre correctement avec npm start

## Risques
- Risque minimal: modification d'un seul fichier d'exportation de constantes
- Aucun impact sur la logique métier puisqu'il s'agit seulement d'ajouter une exportation manquante

## Condition d'arrêt
- Si l'erreur de build persiste après la modification
- Si d'autres erreurs de build apparaissent liées à cette modification

## Retour arrière envisagé
- Supprimer l'ajout de l'export mlFields pour revenir à l'état précédent

## Commande d'assistance éventuelle
- Aucune

## État Git initial
```
M CLAUDE.md
 M package-lock.json
 M package.json
 M src/components/sections/AllCardsMedia.test.tsx
 M src/components/sections/HeroFullscreen.pipeline-validation.test.tsx
 M src/constants/showcase.ts
 M src/index.css
?? COMPTE-RENDU.md
?? openspec/
?? src/components/sections/HeroCarousel.tsx
?? src/sections/
?? src/types/glide.d.ts
```

## Demande de confirmation explicite
J'ai présenté ce micro-lot « Ajout de l'export mlFields dans src/constants/showcase.ts ».

Tu peux modifier uniquement :
- src/constants/showcase.ts

Tu ne dois pas modifier :
- Tous les autres fichiers du projet

Tu peux exécuter :
- Le script de build: npm run build
- Le script de démarrage: npm start

Commande d'assistance autorisée :
- Aucune.