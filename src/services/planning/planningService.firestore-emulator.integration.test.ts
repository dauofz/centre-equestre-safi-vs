import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import {
  initializeTestEnvironment,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  doc,
  getDoc,
  setDoc,
  Timestamp,
} from 'firebase/firestore';
import fs from 'fs';
import path from 'path';
import { updateLesson, cancelLesson } from './planningService';
import { LessonWriteInput } from '../../types/planning';

const PROJECT_ID = 'centre-equestre-safi-planning-test';
const RULES_PATH = path.resolve(__dirname, '../../../firestore.rules');

/**
 * TEST D'INTÉGRATION CONCURRENCE FIRESTORE EMULATOR OFFICIEL
 *
 * Exécuté directement contre Firestore Emulator réel via firebase-tools :
 *   npx firebase-tools emulators:exec --project centre-equestre-safi-planning-test --only firestore "npx vitest run src/services/planning/planningService.firestore-emulator.integration.test.ts"
 *
 * Utilise UNIQUEMENT initializeTestEnvironment et l'instance Firestore Emulator réelle.
 * Aucun fakeDb, aucun inMemoryDb.
 */
const isEmulatorAvailable = !!process.env.FIRESTORE_EMULATOR_HOST;

describe.skipIf(!isEmulatorAvailable)('planningService Concurrence Réelle updateLesson ↔ cancelLesson (Firestore Emulator)', () => {
  let testEnv: RulesTestEnvironment;

  beforeAll(async () => {
    const rulesContent = fs.readFileSync(RULES_PATH, 'utf8');
    const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';
    const [host, portStr] = emulatorHost.split(':');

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
    }
  });

  it('gère la concurrence réelle avec retry de transaction dans Firestore Emulator : 1 seul commit métier gagne et données intactes', async () => {
    // Contexte authentifié staff admin sur la vraie instance Firestore Emulator
    const authenticatedContext = testEnv.authenticatedContext('staff-admin-id', {
      email: 'admin@ces-safi.ma',
      email_verified: true,
    });
    const db = authenticatedContext.firestore();

    const lessonId = 'concurrent_lesson_race_1';
    // Date de création antérieure (ex: 1 heure auparavant)
    const initialCreated = Timestamp.fromDate(new Date(Date.now() - 3600000));

    // 1. Créer la séance scheduled dans Firestore Emulator avec des cavaliers inscrits et sans clés legacy
    const lessonRef = doc(db, 'lessons', lessonId);
    await setDoc(lessonRef, {
      title: 'Séance CSO Compétition',
      sessionType: 'group',
      discipline: 'cso',
      status: 'scheduled',
      start: Timestamp.fromDate(new Date('2026-10-25T14:00:00.000Z')),
      end: Timestamp.fromDate(new Date('2026-10-25T15:30:00.000Z')),
      maxRiders: 6,
      riderIds: ['cavalier_mehdi', 'cavalier_kenza'],
      levelRequired: 3,
      createdAt: initialCreated,
      updatedAt: initialCreated,
    });

    // 2. Lancement concurrent de updateLesson et cancelLesson en parallèle sur la même séance
    const updateInput: LessonWriteInput = {
      title: 'Séance CSO Modifiée Simultanément',
      description: 'Tentative de mise à jour concurrente',
      sessionType: 'group',
      discipline: 'cso',
      start: new Date('2026-10-25T14:30:00.000Z'),
      end: new Date('2026-10-25T16:00:00.000Z'),
      maxRiders: 8,
      levelRequired: 3,
    };

    // cancelLesson démarre et updateLesson arrive en concurrence pendant la transaction d'annulation
    const cancelPromise = cancelLesson(db, lessonId, 'Annulation concurrente tempête de sable');
    await new Promise((resolve) => setTimeout(resolve, 75));
    const updatePromise = updateLesson(db, lessonId, updateInput);

    // 3. Vérifier les statuts de Promise.allSettled
    const results = await Promise.allSettled([cancelPromise, updatePromise]);

    const fulfilledResults = results.filter((r) => r.status === 'fulfilled');
    const rejectedResults = results.filter((r) => r.status === 'rejected') as PromiseRejectedResult[];

    // PREUVE EXPLICITE 1 : Exactement 1 opération fulfilled et 1 opération rejected
    expect(fulfilledResults).toHaveLength(1);
    expect(rejectedResults).toHaveLength(1);

    // 4. Relire le document dans Firestore Emulator
    const snap = await getDoc(lessonRef);
    expect(snap.exists()).toBe(true);
    const finalDocData = snap.data()!;

    // PREUVE EXPLICITE 2 : Raison de rejet strictement cohérente avec le statut relu
    if (finalDocData.status === 'cancelled') {
      expect(rejectedResults[0].reason?.message).toContain(
        'Impossible de modifier une séance au statut : cancelled'
      );
      expect(finalDocData.cancellationReason).toBe('Annulation concurrente tempête de sable');
    } else {
      expect(rejectedResults[0].reason?.message).toContain(
        'Impossible d\'annuler une séance au statut'
      );
    }

    // PREUVE EXPLICITE 3 : riderIds et createdAt sont strictement intacts
    expect(finalDocData.riderIds).toEqual(['cavalier_mehdi', 'cavalier_kenza']);
    expect(finalDocData.createdAt.toMillis()).toBe(initialCreated.toMillis());

    // PREUVE EXPLICITE 4 : updatedAt a bien été rafraîchi par l'opération victorieuse
    expect(finalDocData.updatedAt).toBeDefined();
    expect(finalDocData.updatedAt.toMillis()).toBeGreaterThan(initialCreated.toMillis());

    // PREUVE EXPLICITE 5 : Absence totale de champs legacy
    expect(finalDocData.lessonType).toBeUndefined();
    expect(finalDocData.capacity).toBeUndefined();
    expect(finalDocData.level).toBeUndefined();
    expect(finalDocData.date).toBeUndefined();
    expect(finalDocData.time).toBeUndefined();
    expect(finalDocData.duration).toBeUndefined();
  });
});
