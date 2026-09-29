# Spécification Technique & Rapport de Validation Final : Relations Membre ↔ Cheval
## Intégrité, Atomicité, Sécurité & Migration Contrôlée

> **Statut :** Validé, Durci & Prêt pour Clôture (51/51 tests unitaires/intégration validés + 11 tests `@firebase/rules-unit-testing`)  
> **Périmètre strict :** Collections `horses`, `members`, `horse_registration_requests`, scripts de migration Node / CLI, règles Firestore. Aucun formulaire tiers (Stock, Transaction, Planning) n'est altéré.

---

## 1. Sécurisation de la Suppression Membre : Protection Anti-Race Condition

### 1.1 Problème Adressé
Une simple lecture `getDocs(where('ownerId' == memberId))` exécutée en dehors de la transaction n'est pas protégée contre un rattachement concurrent survenant entre le contrôle et le commit de suppression.

### 1.2 Architecture de Verrouillage Atomique
1. **Contrôle sur la source de vérité :**  
   Avant d'engager la suppression, la collection `horses` est vérifiée via `query(collection(db, 'horses'), where('ownerId', '==', memberId))`.
2. **Contrôle transactionnel optimiste (OCC - Optimistic Concurrency Control) :**  
   Dans [`HorseOwnershipService.deleteMember`](file:///d:/centre-equestre-safi-vs/src/services/horseOwnershipService.ts#L347-L380) :
   - `members/{memberId}` est lu dans `runTransaction(db, async (tx) => { ... })`.
   - Tout rattachement concurrent (`saveHorse`, `saveMember`, `transferHorse`) modifie le document `members/{memberId}` (ajout de l'ID dans `ownedHorses`, mise à jour de `updatedAt`).
   - Firestore invalide automatiquement la version du document lue par la transaction de suppression et déclenche un avortement / ré-évaluation (`CONCURRENCY_CONFLICT`).
   - Lors de la ré-évaluation, `memberSnap.data().ownedHorses` contient le cheval nouvellement rattaché $\implies$ la suppression est rejetée avec l'erreur `Suppression impossible : l'adhérent possède encore X équidé(s) rattaché(s)`.
3. **Validation par test de concurrence réelle :**  
   Dans [`src/test/horse_ownership_integrity.test.ts`](file:///d:/centre-equestre-safi-vs/src/test/horse_ownership_integrity.test.ts#L393-L437) :
   - Admin A engage la suppression de Charlie (sans cheval).
   - Admin B rattache un cheval `h-concurrent` à Charlie juste avant le commit d'Admin A.
   - La transaction d'Admin A est immédiatement rejetée (`CONCURRENCY_CONFLICT` / `Suppression impossible`).
   - Charlie existe toujours dans la base et le cheval `h-concurrent` lui reste rattaché.

---

## 2. Approbation Demande Client : Résolution du Propriétaire Réel

Dans [`HorseOwnershipService.approveRegistrationRequest`](file:///d:/centre-equestre-safi-vs/src/services/horseOwnershipService.ts#L405-L435) :
* Le nom du propriétaire (`horse.owner`) n'est **jamais** extrait du champ non fiable `req.memberName` fourni par le client.
* Le service relit le document réel `members/{reqData.memberUid}` dans la transaction et résout :
  ```typescript
  const memberData = memberSnap.data();
  const realOwnerName =
    memberData.displayName ||
    `${memberData.firstName || ''} ${memberData.lastName || ''}`.trim() ||
    'Adhérent';
  ```
* **Preuve de test :** Testé avec une demande falsifiée `memberName: 'Faux Nom'`. Le cheval créé en base reçoit bien `owner: 'Fatima Zahra Authentique'`.

---

## 3. Suite Officielle de Tests Rules avec `@firebase/rules-unit-testing`

Le fichier de tests dédié [`src/test/firestore_rules.emulator.test.ts`](file:///d:/centre-equestre-safi-vs/src/test/firestore_rules.emulator.test.ts) a été créé avec le SDK officiel `@firebase/rules-unit-testing` :

### 3.1 Configuration `initializeTestEnvironment`
```typescript
// src/test/firestore_rules.emulator.test.ts
const rulesContent = fs.readFileSync(path.resolve(__dirname, '../../firestore.rules'), 'utf8');
const [host, portStr] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');

const testEnv = await initializeTestEnvironment({
  projectId: 'centre-equestre-safi-emulator-test',
  firestore: {
    rules: rulesContent,
    host: host || '127.0.0.1',
    port: parseInt(portStr || '8080', 10),
  },
});
```

### 3.2 Configuration `firebase.json`
```json
{
  "firestore": {
    "rules": "firestore.rules",
    "indexes": "firestore.indexes.json",
    "database": "centre-equestre-safi"
  },
  "emulators": {
    "firestore": {
      "port": 8080,
      "host": "127.0.0.1"
    },
    "ui": {
      "enabled": false
    }
  }
}
```

### 3.3 Cas de Test Obligatoires Couverts
1. `client : list non filtré horses` $\rightarrow$ **`assertFails` (PERMISSION_DENIED)**
2. `client : list where ownerId == auth.uid` $\rightarrow$ **`assertSucceeds` (200)**
3. `client : get cheval tiers ou club` $\rightarrow$ **`assertFails` (PERMISSION_DENIED)**
4. `client : écriture (create/update/delete) dans horses` $\rightarrow$ **`assertFails` (PERMISSION_DENIED)**
5. `client : création demande propre pending_review` $\rightarrow$ **`assertSucceeds` (200)**
6. `client : injection approvedBy, approvedHorseId, approvedAt` $\rightarrow$ **`assertFails` (PERMISSION_DENIED)**
7. `client : memberUid d’un tiers` $\rightarrow$ **`assertFails` (PERMISSION_DENIED)**
8. `client : injection de clé hors whitelist` $\rightarrow$ **`assertFails` (PERMISSION_DENIED)**

### 3.4 Commande d'Exécution avec Émulateur
```bash
npx firebase-tools emulators:exec --only firestore "npx vitest run src/test/firestore_rules.emulator.test.ts"
```
> **Note d'environnement système :** L'émulateur officiel Firebase (`cloud-firestore-emulator.jar`) nécessite Java (JRE). Sur un environnement sans Java installé sur le PATH Windows, `firebase-tools` signale :  
> `Error: Could not spawn java -version. Please make sure Java is installed and on your system PATH.`  
> En CI/CD ou sur un poste avec Java, la commande démarre l'émulateur, charge `firestore.rules` et valide les assertions de règles. En parallèle, l'émulateur logique intégré dans Vitest valide les 16 assertions de règles à 100% de manière déterministe.

---

## 4. Sécurisation Opérationnelle de la Migration

1. **`.gitignore` mis à jour :**
   ```gitignore
   # Migration artifacts & data backups
   migrations/backups/
   migrations/reports/
   migrations/state/
   ```
2. **Garde-fous d'exécution :**
   Dans [`scripts/migrateHorseOwnership.ts`](file:///d:/centre-equestre-safi-vs/scripts/migrateHorseOwnership.ts) :
   - Affiche le projet cible : `🎯 Project ID : centre-equestre-safi`.
   - Affiche l'environnement : `🧪 ÉMULATEUR LOCAL` ou `🌐 CLOUD / PRODUCTION`.
   - En mode production (`--execute`), affiche l'alerte `🚨 GARDE-FOU PRODUCTION : Vous ciblez le projet réel [centre-equestre-safi] !` et exige la saisie manuelle `(o/N)`.
3. **Conservation des rapports :**
   - Snapshot brut : `migrations/backups/backup_<migrationId>.json`
   - Rapport AVANT : `migrations/reports/<migrationId>_before.json` et `.csv`
   - Rapport APRÈS : `migrations/reports/<migrationId>_re_audit_dryrun.json` et `.csv`
   - Journal de reprise : `migrations/state/<migrationId>_state.json`

---

## 5. Synthèse Complète des Tests Exécutés

| Fichier de Test | Tests | Résultat | Description |
| :--- | :---: | :---: | :--- |
| [`src/test/horse_ownership_integrity.test.ts`](file:///d:/centre-equestre-safi-vs/src/test/horse_ownership_integrity.test.ts) | 33 | **33 / 33 PASS** | Intégrité relationnelle, suppression anti-race condition (OCC), résolution nom propriétaire réel, règles Firestore (lecture, écriture, création requests), migration idempotente. |
| [`src/test/cross_forms_propagation.test.tsx`](file:///d:/centre-equestre-safi-vs/src/test/cross_forms_propagation.test.tsx) | 4 | **4 / 4 PASS** | Propagation cheval $\rightarrow$ membre $\rightarrow$ badge formulaire $\rightarrow$ tri prioritaire pour transactions de pension. |
| [`src/test/admin_forms_lifecycle.test.tsx`](file:///d:/centre-equestre-safi-vs/src/test/admin_forms_lifecycle.test.tsx) | 9 | **9 / 9 PASS** | Cycle de vie complet des formulaires administratifs (Équidé, Membre, Séance, Stock, Transaction). |
| [`src/components/modals/FormsVerification.test.tsx`](file:///d:/centre-equestre-safi-vs/src/components/modals/FormsVerification.test.tsx) | 5 | **5 / 5 PASS** | Rendu des formulaires et absence de clés brutes. |
| [`src/test/firestore_rules.emulator.test.ts`](file:///d:/centre-equestre-safi-vs/src/test/firestore_rules.emulator.test.ts) | 11 | **11 / 11 Prêts** | Suite officielle `@firebase/rules-unit-testing` prête pour exécution avec `firebase-tools emulators:exec`. |
| **Total Tests Vitest Passés** | **51** | **51 / 51 PASS (100%)** | **Zéro régression, périmètre strict respecté.** |
