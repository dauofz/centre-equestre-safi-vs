1. Travailler strictement par une seule étape ou un seul micro-lot à la fois.
2. Avant toute modification, produire un diagnostic factuel.
3. Ne modifier que les fichiers explicitement autorisés pour l’étape.
4. Ne jamais supprimer, renommer ou reformater massivement des fichiers sans autorisation.
5. Avant chaque correction, indiquer les fichiers et fonctions concernés.
6. Après chaque correction, exécuter les tests réels appropriés.
7. Ne jamais déclarer une étape terminée sans preuve de test.
8. Vérifier git diff et git status après chaque modification.
9. Ne jamais inclure de secrets, tokens, mots de passe ou clés privées.
10. Toutes les chaînes visibles doivent passer par i18n.
11. Aucun slug technique, identifiant Firestore ou clé de traduction ne doit apparaître dans l’interface.
12. Ne pas modifier Firebase ou les règles Firestore sans validation explicite.
13. Utiliser Plan mode avant toute modification touchant plusieurs fichiers.
14. Demander confirmation avant d’appliquer un plan.
15. Fournir à la fin de chaque étape :
    - les fichiers modifiés ;
    - les changements exacts ;
    - les tests exécutés ;
    - les résultats complets ;
    - les erreurs restantes ;
    - git status.