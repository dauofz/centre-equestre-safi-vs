import { describe, it, beforeAll, afterAll, beforeEach, expect } from 'vitest';
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import fs from 'fs';
import path from 'path';
import {
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  addDoc,
  collection,
  query,
  where,
  deleteDoc,
} from 'firebase/firestore';

const PROJECT_ID = 'centre-equestre-safi-emulator-test';
const RULES_PATH = path.resolve(__dirname, '../../firestore.rules');

/**
 * SUITE DE TESTS OFFICIELLE FIRESTORE SECURITY RULES
 * Exécutée contre Firestore Emulator via @firebase/rules-unit-testing
 *
 * Commande :
 *   npx firebase-tools emulators:exec --project centre-equestre-safi-emulator-test --only firestore "npx vitest run src/test/firestore_rules.emulator.test.ts"
 */
describe('Firestore Security Rules : Relations Membre ↔ Cheval (Firestore Emulator)', () => {
  let testEnv: RulesTestEnvironment | null = null;
  const isEmulatorAvailable = !!process.env.FIRESTORE_EMULATOR_HOST;

  beforeAll(async () => {
    if (!isEmulatorAvailable) {
      console.warn(
        '\n⚠️ FIRESTORE_EMULATOR_HOST non détecté. Les tests contre émulateur réel requièrent l’émulateur actif.\n' +
        'Pour lancer avec émulateur : npx firebase-tools emulators:exec --project centre-equestre-safi-emulator-test --only firestore "npx vitest run src/test/firestore_rules.emulator.test.ts"\n'
      );
      return;
    }

    const rulesContent = fs.readFileSync(RULES_PATH, 'utf8');
    const [host, portStr] = process.env.FIRESTORE_EMULATOR_HOST.split(':');

    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: {
        rules: rulesContent,
        host: host || '127.0.0.1',
        port: parseInt(portStr || '8080', 10),
      },
    });
  });

  afterAll(async () => {
    if (testEnv) {
      await testEnv.cleanup();
    }
  });

  beforeEach(async () => {
    if (testEnv) {
      await testEnv.clearFirestore();

      // Seed initial en contexte administrateur (sans restriction de règles)
      await testEnv.withSecurityRulesDisabled(async (context) => {
        const adminDb = context.firestore();

        // 1. Profil membre client vérifié (rider)
        await setDoc(doc(adminDb, 'members', 'client-uid-1'), {
          displayName: 'Yassine Propriétaire',
          roles: ['rider'],
          status: 'active',
          ownedHorses: ['horse-private-1'],
        });

        // 2. Profil membre client tiers vérifié
        await setDoc(doc(adminDb, 'members', 'client-uid-2'), {
          displayName: 'Autre Propriétaire',
          roles: ['rider'],
          status: 'active',
          ownedHorses: ['horse-private-2'],
        });

        // 3. Profil staff / admin vérifié
        await setDoc(doc(adminDb, 'members', 'staff-uid-1'), {
          displayName: 'Staff Admin',
          roles: ['admin'],
          status: 'active',
        });

        // 4. Profil client non vérifié
        await setDoc(doc(adminDb, 'members', 'unverified-client-uid'), {
          displayName: 'Client Non Vérifié',
          roles: ['rider'],
          status: 'active',
          ownedHorses: [],
        });

        // 5. Chevaux
        await setDoc(doc(adminDb, 'horses', 'horse-private-1'), {
          name: 'Sultan Privé',
          ownerType: 'Private',
          ownerId: 'client-uid-1',
          status: 'Active',
        });
        await setDoc(doc(adminDb, 'horses', 'horse-private-2'), {
          name: 'Gazelle Tiers',
          ownerType: 'Private',
          ownerId: 'client-uid-2',
          status: 'Active',
        });
        await setDoc(doc(adminDb, 'horses', 'horse-club-1'), {
          name: 'Éclair Club',
          ownerType: 'CES',
          ownerId: null,
          status: 'Active',
        });

        // 6. Demande initiale pour test d'approbation
        await setDoc(doc(adminDb, 'horse_registration_requests', 'req-pending-1'), {
          memberUid: 'client-uid-1',
          memberName: 'Yassine Propriétaire',
          horseName: 'Sahara Star',
          status: 'pending_review',
          createdAt: '2026-09-29T10:00:00Z',
        });
      });
    }
  });

  // ──────────────────────────────────────────────────────────────────────────
  // CONTEXTES D'AUTHENTIFICATION EXPLICITES (Email Verified & Non Vérifié)
  // ──────────────────────────────────────────────────────────────────────────
  const getClient1VerifiedDb = () =>
    testEnv!.authenticatedContext('client-uid-1', {
      email: 'client1@ces-safi.ma',
      email_verified: true,
    }).firestore();

  const getStaffVerifiedDb = () =>
    testEnv!.authenticatedContext('staff-uid-1', {
      email: 'staff@ces-safi.ma',
      email_verified: true,
    }).firestore();

  const getUnverifiedClientDb = () =>
    testEnv!.authenticatedContext('unverified-client-uid', {
      email: 'unverified@ces-safi.ma',
      email_verified: false,
    }).firestore();

  const getValidRequestPayload = () => ({
    memberUid: 'client-uid-1',
    memberName: 'Yassine Propriétaire',
    horseName: 'Amir Al Atlas',
    breed: 'Arabe-Barbe',
    birthDate: '2020-05-10',
    sex: 'M',
    status: 'pending_review',
    createdAt: '2026-09-29T10:00:00Z',
  });

  // ──────────────────────────────────────────────────────────────────────────
  // SUITE 1 : RÈGLES /horses/{id} (Lectures, écritures, filtrage)
  // ──────────────────────────────────────────────────────────────────────────
  describe('Collection /horses/{id}', () => {
    it('1. AUTORISE une requête en liste filtrée where("ownerId", "==", auth.uid) pour un client vérifié', async () => {
      if (!testEnv) return;
      const clientDb = getClient1VerifiedDb();
      const filteredQuery = query(
        collection(clientDb, 'horses'),
        where('ownerId', '==', 'client-uid-1')
      );
      const snap = await assertSucceeds(getDocs(filteredQuery));
      expect(snap.size).toBe(1);
    });

    it('2. AUTORISE le get individuel de son propre cheval pour un client vérifié', async () => {
      if (!testEnv) return;
      const clientDb = getClient1VerifiedDb();
      const snap = await assertSucceeds(getDoc(doc(clientDb, 'horses', 'horse-private-1')));
      expect(snap.exists()).toBe(true);
    });

    it('3. AUTORISE la création, mise à jour et suppression d’un cheval pour le staff vérifié', async () => {
      if (!testEnv) return;
      const staffDb = getStaffVerifiedDb();

      // Création
      const created = await assertSucceeds(
        addDoc(collection(staffDb, 'horses'), {
          name: 'Nouveau Cheval Staff',
          ownerType: 'CES',
          ownerId: null,
          status: 'Active',
        })
      );

      // Mise à jour
      await assertSucceeds(
        updateDoc(doc(staffDb, 'horses', created.id), {
          status: 'Rest',
        })
      );

      // Suppression
      await assertSucceeds(deleteDoc(doc(staffDb, 'horses', created.id)));
    });

    it('4. REFUSE une requête en liste non filtrée pour un client vérifié (rider)', async () => {
      if (!testEnv) return;
      const clientDb = getClient1VerifiedDb();
      const unconstrainedQuery = query(collection(clientDb, 'horses'));
      await assertFails(getDocs(unconstrainedQuery));
    });

    it('5. REFUSE une requête horses ambiguë avec ownerId in [auth.uid, tier] pour un client vérifié', async () => {
      if (!testEnv) return;
      const clientDb = getClient1VerifiedDb();
      const ambiguousQuery = query(
        collection(clientDb, 'horses'),
        where('ownerId', 'in', ['client-uid-1', 'client-uid-2'])
      );
      await assertFails(getDocs(ambiguousQuery));
    });

    it('6. REFUSE le get individuel d’un cheval appartenant à un tiers ou au club pour un client vérifié', async () => {
      if (!testEnv) return;
      const clientDb = getClient1VerifiedDb();
      // Cheval d'un tiers
      await assertFails(getDoc(doc(clientDb, 'horses', 'horse-private-2')));
      // Cheval club
      await assertFails(getDoc(doc(clientDb, 'horses', 'horse-club-1')));
    });

    it('7. REFUSE toute écriture directe (create, update, delete) dans horses pour un client vérifié', async () => {
      if (!testEnv) return;
      const clientDb = getClient1VerifiedDb();

      // Tentative de create
      await assertFails(
        addDoc(collection(clientDb, 'horses'), {
          name: 'Cheval Client Non Autorisé',
          ownerType: 'Private',
          ownerId: 'client-uid-1',
        })
      );

      // Tentative de update
      await assertFails(
        updateDoc(doc(clientDb, 'horses', 'horse-private-1'), {
          status: 'Rest',
        })
      );

      // Tentative de delete
      await assertFails(deleteDoc(doc(clientDb, 'horses', 'horse-private-1')));
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // SUITE 2 : RÈGLES /horse_registration_requests/{id}
  // ──────────────────────────────────────────────────────────────────────────
  describe('Collection /horse_registration_requests/{id}', () => {
    it('8. AUTORISE un client vérifié à créer sa propre demande pending_review avec un payload valide', async () => {
      if (!testEnv) return;
      const clientDb = getClient1VerifiedDb();
      await assertSucceeds(
        addDoc(collection(clientDb, 'horse_registration_requests'), getValidRequestPayload())
      );
    });

    it('9. AUTORISE le staff vérifié à approuver une demande (mise à jour du statut, approvedBy, approvedHorseId)', async () => {
      if (!testEnv) return;
      const staffDb = getStaffVerifiedDb();
      const reqRef = doc(staffDb, 'horse_registration_requests', 'req-pending-1');

      await assertSucceeds(
        updateDoc(reqRef, {
          status: 'approved',
          approvedBy: 'staff-uid-1',
          approvedHorseId: 'horse-private-1',
          approvedAt: '2026-09-29T10:30:00Z',
        })
      );
    });

    it('10. REFUSE la création si le client vérifié injecte approvedBy, approvedHorseId ou approvedAt (variation unitaire)', async () => {
      if (!testEnv) return;
      const clientDb = getClient1VerifiedDb();

      // Injection approvedBy
      await assertFails(
        addDoc(collection(clientDb, 'horse_registration_requests'), {
          ...getValidRequestPayload(),
          approvedBy: 'staff-uid-1',
        })
      );

      // Injection approvedHorseId
      await assertFails(
        addDoc(collection(clientDb, 'horse_registration_requests'), {
          ...getValidRequestPayload(),
          approvedHorseId: 'horse-auto-accordé',
        })
      );

      // Injection approvedAt
      await assertFails(
        addDoc(collection(clientDb, 'horse_registration_requests'), {
          ...getValidRequestPayload(),
          approvedAt: '2026-09-29T10:00:00Z',
        })
      );
    });

    it('11. REFUSE la création si le client vérifié altère memberUid, status ou injecte une clé hors whitelist (variation unitaire)', async () => {
      if (!testEnv) return;
      const clientDb = getClient1VerifiedDb();

      // Altération de memberUid vers un tiers
      await assertFails(
        addDoc(collection(clientDb, 'horse_registration_requests'), {
          ...getValidRequestPayload(),
          memberUid: 'client-uid-2',
        })
      );

      // Statut non-pending
      await assertFails(
        addDoc(collection(clientDb, 'horse_registration_requests'), {
          ...getValidRequestPayload(),
          status: 'approved',
        })
      );

      // Clé hors whitelist
      await assertFails(
        addDoc(collection(clientDb, 'horse_registration_requests'), {
          ...getValidRequestPayload(),
          isSuperAdmin: true,
        })
      );
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // SUITE 3 : RÈGLES /members/{id} (Profils et rôles sensibles)
  // ──────────────────────────────────────────────────────────────────────────
  describe('Collection /members/{id}', () => {
    it('12. AUTORISE la modification de son profil pour des champs légitimes (displayName) par un client vérifié', async () => {
      if (!testEnv) return;
      const clientDb = getClient1VerifiedDb();
      const memberRef = doc(clientDb, 'members', 'client-uid-1');

      await assertSucceeds(
        updateDoc(memberRef, {
          displayName: 'Yassine Propriétaire Mis à Jour',
        })
      );
    });

    it('13. REFUSE la modification de role, roles ou status par un client vérifié sur son profil (variation unitaire)', async () => {
      if (!testEnv) return;
      const clientDb = getClient1VerifiedDb();
      const memberRef = doc(clientDb, 'members', 'client-uid-1');

      // Auto-promotion de roles
      await assertFails(
        updateDoc(memberRef, {
          roles: ['admin'],
        })
      );

      // Modification de l'ancien champ role
      await assertFails(
        updateDoc(memberRef, {
          role: 'manager',
        })
      );

      // Altération de statut
      await assertFails(
        updateDoc(memberRef, {
          status: 'inactive',
        })
      );

      // Auto-attribution de chevaux
      await assertFails(
        updateDoc(memberRef, {
          ownedHorses: ['horse-private-2'],
        })
      );
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // SUITE 4 : GARDE-FOU ISOLÉ email_verified
  // ──────────────────────────────────────────────────────────────────────────
  describe('Garde-fou isolé email_verified', () => {
    it('14. REFUSE la création d’une demande par un client non vérifié (email_verified: false)', async () => {
      if (!testEnv) return;
      const unverifiedClientDb = getUnverifiedClientDb();

      // Payload par ailleurs parfaitement valide
      const validPayloadForUnverified = {
        memberUid: 'unverified-client-uid',
        memberName: 'Client Non Vérifié',
        horseName: 'Gazelle',
        breed: 'Barbe',
        status: 'pending_review',
        createdAt: '2026-09-29T10:00:00Z',
      };

      await assertFails(
        addDoc(collection(unverifiedClientDb, 'horse_registration_requests'), validPayloadForUnverified)
      );
    });
  });
});
