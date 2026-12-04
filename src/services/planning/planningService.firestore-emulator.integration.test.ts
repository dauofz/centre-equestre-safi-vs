import { describe, it, beforeAll, afterAll, beforeEach, expect } from 'vitest';
import {
  initializeTestEnvironment,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import fs from 'fs';
import path from 'path';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { PlanningService } from './planningService';
import { LessonWriteInput } from '../../types/planning';

const PROJECT_ID = 'centre-equestre-safi-planning-test';
const RULES_PATH = path.resolve(__dirname, '../../../firestore.rules');

describe('PlanningService - Concurrence, cycle de vie et écritures canoniques (Firestore Emulator)', () => {
  let testEnv: RulesTestEnvironment;

  beforeAll(async () => {
    const rules = fs.readFileSync(RULES_PATH, 'utf8');
    const [host, portStr] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');

    testEnv = await initializeTestEnvironment({
      projectId: PROJECT_ID,
      firestore: {
        rules,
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
    await testEnv.clearFirestore();

    await testEnv.withSecurityRulesDisabled(async (context) => {
      const adminDb = context.firestore();

      // Profil staff autorisé par les règles /lessons/{id}
      await setDoc(doc(adminDb, 'members', 'staff-planning-1'), {
        displayName: 'Responsable Planning',
        roles: ['admin', 'instructor'],
        status: 'active',
      });

      // Séance pour Ordre A (cancel puis update)
      // Comporte riderIds, createdAt, updatedAt et des champs legacy à assainir
      await setDoc(doc(adminDb, 'lessons', 'lesson-order-a'), {
        title: 'Séance Obstacle Galop 5',
        description: 'Enchaînement parcours',
        lessonType: 'Jumping',
        status: 'scheduled',
        maxRiders: 6,
        riderIds: ['rider-uid-1', 'rider-uid-2'],
        createdAt: '2026-09-29T08:00:00.000Z',
        updatedAt: '2026-09-29T08:00:00.000Z',
        legacyField: 'legacy_obsolete',
        date: '2026-10-01',
        time: '14:00',
        oldInstructor: 'Instructor X',
      });

      // Séance pour Ordre B (update puis cancel)
      // Comporte riderIds, createdAt, updatedAt et des champs legacy à assainir
      await setDoc(doc(adminDb, 'lessons', 'lesson-order-b'), {
        title: 'Séance Dressage Galop 3',
        description: 'Mise en main et incurvation',
        lessonType: 'Dressage',
        status: 'scheduled',
        maxRiders: 4,
        riderIds: ['rider-uid-3', 'rider-uid-4'],
        createdAt: '2026-09-29T09:00:00.000Z',
        updatedAt: '2026-09-29T09:00:00.000Z',
        legacyField: 'legacy_obsolete_2',
        date: '2026-10-02',
        time: '10:00',
        oldInstructor: 'Instructor Y',
      });
    });
  });

  const getStaffDb = () =>
    testEnv.authenticatedContext('staff-planning-1', {
      email: 'admin@ces-safi.ma',
      email_verified: true,
    }).firestore();

  it('A. Concurrence Ordre 1 (cancel puis update) : cancel fulfilled, update rejected car cancelled, intégrité & assainissement', async () => {
    const staffDb = getStaffDb();
    const lessonId = 'lesson-order-a';

    // Ordre 1 : cancel amorcé en premier avec motif valide
    const cancelPromise = PlanningService.cancelLesson(staffDb, lessonId, 'Conditions climatiques défavorables');
    const updatePromise = cancelPromise.then(
      () => PlanningService.updateLesson(staffDb, lessonId, { title: 'Titre Altéré Rejeté' }),
      () => PlanningService.updateLesson(staffDb, lessonId, { title: 'Titre Altéré Rejeté' })
    );

    const [cancelResult, updateResult] = await Promise.allSettled([cancelPromise, updatePromise]);

    // 1. cancel fulfilled
    expect(cancelResult.status).toBe('fulfilled');

    // 2. update rejected car cancelled
    expect(updateResult.status).toBe('rejected');
    if (updateResult.status === 'rejected') {
      expect(updateResult.reason.message).toMatch(/annulée/i);
    }

    // 3. Vérification de l'état final sur l'émulateur
    const snap = await getDoc(doc(staffDb, 'lessons', lessonId));
    expect(snap.exists()).toBe(true);
    const data = snap.data()!;

    // État final cohérent
    expect(data.status).toBe('cancelled');
    expect(data.cancellationReason).toBe('Conditions climatiques défavorables');
    expect(data.title).toBe('Séance Obstacle Galop 5'); // Non altéré par l'update rejeté

    // riderIds inchangé
    expect(data.riderIds).toEqual(['rider-uid-1', 'rider-uid-2']);

    // createdAt inchangé
    expect(data.createdAt).toBe('2026-09-29T08:00:00.000Z');

    // updatedAt rafraîchi
    expect(data.updatedAt).toBeDefined();
    expect(data.updatedAt).not.toBe('2026-09-29T08:00:00.000Z');

    // Champs legacy absents
    expect(data.legacyField).toBeUndefined();
    expect(data.date).toBeUndefined();
    expect(data.time).toBeUndefined();
    expect(data.oldInstructor).toBeUndefined();
  });

  it('B. Concurrence Ordre 2 (update puis cancel) : update fulfilled, cancel fulfilled, état final cancelled cohérent, intégrité & assainissement', async () => {
    const staffDb = getStaffDb();
    const lessonId = 'lesson-order-b';

    // Ordre 2 : update amorcé en premier, puis cancel avec motif valide
    const updatePromise = PlanningService.updateLesson(staffDb, lessonId, {
      title: 'Séance Dressage G3 Mise à Jour',
    });
    const cancelPromise = updatePromise.then(
      () => PlanningService.cancelLesson(staffDb, lessonId, 'Moniteur indisponible pour urgence'),
      () => PlanningService.cancelLesson(staffDb, lessonId, 'Moniteur indisponible pour urgence')
    );

    const [updateResult, cancelResult] = await Promise.allSettled([updatePromise, cancelPromise]);

    // 1. update fulfilled
    expect(updateResult.status).toBe('fulfilled');

    // 2. cancel fulfilled
    expect(cancelResult.status).toBe('fulfilled');

    // 3. Vérification de l'état final sur l'émulateur
    const snap = await getDoc(doc(staffDb, 'lessons', lessonId));
    expect(snap.exists()).toBe(true);
    const data = snap.data()!;

    // État final cancelled cohérent avec prise en compte de la mise à jour préalable
    expect(data.status).toBe('cancelled');
    expect(data.cancellationReason).toBe('Moniteur indisponible pour urgence');
    expect(data.title).toBe('Séance Dressage G3 Mise à Jour');

    // riderIds inchangé
    expect(data.riderIds).toEqual(['rider-uid-3', 'rider-uid-4']);

    // createdAt inchangé
    expect(data.createdAt).toBe('2026-09-29T09:00:00.000Z');

    // updatedAt rafraîchi
    expect(data.updatedAt).toBeDefined();
    expect(data.updatedAt).not.toBe('2026-09-29T09:00:00.000Z');

    // Champs legacy absents
    expect(data.legacyField).toBeUndefined();
    expect(data.date).toBeUndefined();
    expect(data.time).toBeUndefined();
    expect(data.oldInstructor).toBeUndefined();
  });

  it('C. Après cancel : tout update ultérieur est strictement refusé et intégrité préservée', async () => {
    const staffDb = getStaffDb();
    const lessonId = 'lesson-order-a';

    // Annulation préalable de la séance avec motif
    await PlanningService.cancelLesson(staffDb, lessonId, 'Séance annulée par le staff');

    // Toute tentative d'update sur une séance annulée doit être strictement rejetée
    await expect(
      PlanningService.updateLesson(staffDb, lessonId, { title: 'Tentative Post-Annulation' })
    ).rejects.toThrow(/annulée/i);

    // Invariants d'intégrité préservés
    const snap = await getDoc(doc(staffDb, 'lessons', lessonId));
    const data = snap.data()!;
    expect(data.status).toBe('cancelled');
    expect(data.riderIds).toEqual(['rider-uid-1', 'rider-uid-2']);
    expect(data.createdAt).toBe('2026-09-29T08:00:00.000Z');
    expect(data.legacyField).toBeUndefined();
  });

  it('D. saveLesson en création : force status scheduled et riderIds vide, écrit timestamps et nettoie payload', async () => {
    const staffDb = getStaffDb();

    const createInput: LessonWriteInput = {
      title: 'Séance Initiation Baby Poney',
      description: 'Découverte ludique et équilibre',
      sessionType: 'group',
      discipline: 'baby_poney',
      start: new Date('2026-10-15T14:00:00.000Z'),
      end: new Date('2026-10-15T15:00:00.000Z'),
      maxRiders: 6,
      levelRequired: 0,
      instructorId: 'staff-planning-1',
      arenaId: 'carriere-poney',
    };

    const newId = await PlanningService.saveLesson(staffDb, null, createInput);
    expect(typeof newId).toBe('string');
    expect(newId.length).toBeGreaterThan(0);

    const snap = await getDoc(doc(staffDb, 'lessons', newId));
    expect(snap.exists()).toBe(true);
    const data = snap.data()!;

    // Règles métier obligatoires P1C :
    expect(data.status).toBe('scheduled');
    expect(data.riderIds).toEqual([]);
    expect(data.title).toBe('Séance Initiation Baby Poney');
    expect(data.sessionType).toBe('group');
    expect(data.discipline).toBe('baby_poney');
    expect(data.maxRiders).toBe(6);
    expect(data.levelRequired).toBe(0);
    expect(data.instructorId).toBe('staff-planning-1');
    expect(data.arenaId).toBe('carriere-poney');
    expect(data.createdAt).toBeDefined();
    expect(data.updatedAt).toBeDefined();

    // Absence totale de champs legacy
    expect(data.date).toBeUndefined();
    expect(data.time).toBeUndefined();
    expect(data.duration).toBeUndefined();
    expect(data.capacity).toBeUndefined();
    expect(data.minLevel).toBeUndefined();
    expect(data.lessonType).toBeUndefined();
  });

  it('E. saveLesson en mise à jour : préserve riderIds et createdAt, supprime legacy, rafraîchit updatedAt', async () => {
    const staffDb = getStaffDb();
    const lessonId = 'lesson-order-a';

    const updateInput: LessonWriteInput = {
      title: 'Séance Obstacle Galop 5 Perfectionnement',
      description: 'Lignes courbes et combinaisons',
      sessionType: 'group',
      discipline: 'cso',
      start: new Date('2026-10-01T15:00:00.000Z'),
      end: new Date('2026-10-01T16:30:00.000Z'),
      maxRiders: 8,
      levelRequired: 5,
    };

    await PlanningService.saveLesson(staffDb, lessonId, updateInput);

    const snap = await getDoc(doc(staffDb, 'lessons', lessonId));
    expect(snap.exists()).toBe(true);
    const data = snap.data()!;

    expect(data.title).toBe('Séance Obstacle Galop 5 Perfectionnement');
    expect(data.description).toBe('Lignes courbes et combinaisons');
    expect(data.sessionType).toBe('group');
    expect(data.discipline).toBe('cso');
    expect(data.maxRiders).toBe(8);
    expect(data.levelRequired).toBe(5);

    // Invariants P1C : riderIds et createdAt STRICTEMENT préservés
    expect(data.riderIds).toEqual(['rider-uid-1', 'rider-uid-2']);
    expect(data.createdAt).toBe('2026-09-29T08:00:00.000Z');
    expect(data.status).toBe('scheduled');
    expect(data.updatedAt).toBeDefined();
    expect(data.updatedAt).not.toBe('2026-09-29T08:00:00.000Z');

    // Assainissement des champs legacy
    expect(data.legacyField).toBeUndefined();
    expect(data.date).toBeUndefined();
    expect(data.time).toBeUndefined();
    expect(data.oldInstructor).toBeUndefined();
  });

  it('F. saveLesson en mise à jour : refusée si la séance est annulée', async () => {
    const staffDb = getStaffDb();
    const lessonId = 'lesson-order-a';

    await PlanningService.cancelLesson(staffDb, lessonId, 'Annulation préalable');

    const updateInput: LessonWriteInput = {
      title: 'Tentative Modification Séance Annulée',
      sessionType: 'group',
      discipline: 'cso',
      start: new Date('2026-10-01T15:00:00.000Z'),
      end: new Date('2026-10-01T16:00:00.000Z'),
      maxRiders: 6,
      levelRequired: 3,
    };

    await expect(
      PlanningService.saveLesson(staffDb, lessonId, updateInput)
    ).rejects.toThrow(/annulée/i);
  });

  it('G. cancelLesson : motif obligatoire ≥ 3 caractères exigé et persisté', async () => {
    const staffDb = getStaffDb();
    const lessonId = 'lesson-order-b';

    // Motif trop court (< 3 caractères)
    await expect(
      PlanningService.cancelLesson(staffDb, lessonId, 'ab')
    ).rejects.toThrow(/motif d'annulation/i);

    // Motif vide ou espaces
    await expect(
      PlanningService.cancelLesson(staffDb, lessonId, '   ')
    ).rejects.toThrow(/motif d'annulation/i);

    // Motif valide (≥ 3 caractères)
    await PlanningService.cancelLesson(staffDb, lessonId, 'Intempéries et alerte météo orange');

    const snap = await getDoc(doc(staffDb, 'lessons', lessonId));
    const data = snap.data()!;
    expect(data.status).toBe('cancelled');
    expect(data.cancellationReason).toBe('Intempéries et alerte météo orange');
    expect(data.riderIds).toEqual(['rider-uid-3', 'rider-uid-4']);
  });

  it('H. updateLesson : rejet et assainissement strict des tentatives d’intrusion sur les champs protégés (status, riderIds, createdAt, cancellationReason, id)', async () => {
    const staffDb = getStaffDb();
    const lessonId = 'lesson-order-a';

    // Tentative d'injection de champs protégés, statut non autorisé (confirmed) et champs legacy
    await PlanningService.updateLesson(staffDb, lessonId, {
      title: 'Titre Légitimement Mis à Jour',
      description: 'Nouvelle description autorisée',
      status: 'confirmed',
      riderIds: ['intrusion-uid-999'],
      createdAt: '2099-01-01T00:00:00.000Z',
      updatedAt: '2099-01-01T00:00:00.000Z',
      cancellationReason: 'intrusion-motif-annule',
      id: 'intrusion-id-fake',
      legacyField: 'legacy_intrusion',
      lessonType: 'Jumping',
      arenaId: 'arena_centrale',
    });

    const snap = await getDoc(doc(staffDb, 'lessons', lessonId));
    expect(snap.exists()).toBe(true);
    const data = snap.data()!;

    // 1. Les champs métier autorisés sont bien mis à jour
    expect(data.title).toBe('Titre Légitimement Mis à Jour');
    expect(data.description).toBe('Nouvelle description autorisée');
    expect(data.arenaId).toBe('arena_centrale');

    // 2. Le statut reste canonique et inchangé ('scheduled'), 'confirmed' N'EST JAMAIS persisté
    expect(data.status).toBe('scheduled');
    expect(data.status).not.toBe('confirmed');

    // 3. riderIds reste strictement identique à l'original (intrusion rejetée)
    expect(data.riderIds).toEqual(['rider-uid-1', 'rider-uid-2']);

    // 4. createdAt reste strictement identique à l'original
    expect(data.createdAt).toBe('2026-09-29T08:00:00.000Z');

    // 5. updatedAt est géré par le service via serverTimestamp()
    expect(data.updatedAt).toBeDefined();
    expect(data.updatedAt).not.toBe('2099-01-01T00:00:00.000Z');
    expect(data.updatedAt).not.toBe('2026-09-29T08:00:00.000Z');

    // 6. cancellationReason n'a pas été injecté
    expect(data.cancellationReason).toBeUndefined();

    // 7. Champs legacy assainis
    expect(data.legacyField).toBeUndefined();
    expect(data.lessonType).toBeUndefined();
  });

  it('I. Contrat global d’absence de confirmed : seuls scheduled et cancelled sont reconnus dans le cycle de vie', async () => {
    const staffDb = getStaffDb();

    // 1. Création initiale via saveLesson -> statut canonique 'scheduled'
    const newLessonInput: LessonWriteInput = {
      title: 'Séance Vérification Statuts',
      sessionType: 'group',
      discipline: 'dressage',
      start: new Date('2026-11-10T10:00:00.000Z'),
      end: new Date('2026-11-10T11:00:00.000Z'),
      maxRiders: 8,
      levelRequired: 1,
    };
    const newId = await PlanningService.saveLesson(staffDb, null, newLessonInput);

    const snapCreated = await getDoc(doc(staffDb, 'lessons', newId));
    const dataCreated = snapCreated.data()!;
    expect(dataCreated.status).toBe('scheduled');
    expect(['scheduled', 'cancelled']).toContain(dataCreated.status);
    expect(dataCreated.status).not.toBe('confirmed');

    // 2. Annulation via cancelLesson -> statut canonique 'cancelled'
    await PlanningService.cancelLesson(staffDb, newId, 'Annulation de conformité');
    const snapCancelled = await getDoc(doc(staffDb, 'lessons', newId));
    const dataCancelled = snapCancelled.data()!;
    expect(dataCancelled.status).toBe('cancelled');
    expect(['scheduled', 'cancelled']).toContain(dataCancelled.status);
    expect(dataCancelled.status).not.toBe('confirmed');

    // 3. Après annulation, toute modification est refusée
    await expect(
      PlanningService.updateLesson(staffDb, newId, { title: 'Impossible' })
    ).rejects.toThrow(/annulée/i);
  });

  it('J. cancelLesson : une seconde annulation est rejetée et préserve le premier motif, riderIds, createdAt et updatedAt', async () => {
    const staffDb = getStaffDb();

    // 1. Créer une séance scheduled
    const lessonInput: LessonWriteInput = {
      title: 'Séance Test Double Annulation',
      sessionType: 'group',
      discipline: 'cso',
      start: new Date('2026-11-15T14:00:00.000Z'),
      end: new Date('2026-11-15T15:30:00.000Z'),
      maxRiders: 6,
      levelRequired: 3,
    };
    const lessonId = await PlanningService.saveLesson(staffDb, null, lessonInput);

    // 2. Annuler avec un premier motif valide
    await PlanningService.cancelLesson(staffDb, lessonId, 'Premier motif valide');

    // 3. Relire et mémoriser cancellationReason, riderIds, createdAt, updatedAt
    const snap1 = await getDoc(doc(staffDb, 'lessons', lessonId));
    expect(snap1.exists()).toBe(true);
    const data1 = snap1.data()!;
    expect(data1.status).toBe('cancelled');
    expect(data1.cancellationReason).toBe('Premier motif valide');

    const firstReason = data1.cancellationReason;
    const firstRiderIds = data1.riderIds;
    const firstCreatedAt = data1.createdAt;
    const firstUpdatedAt = data1.updatedAt;

    // 4. Tenter une seconde annulation avec un second motif
    await expect(
      PlanningService.cancelLesson(staffDb, lessonId, 'Second motif qui ne doit pas être écrit')
    ).rejects.toThrow(/déjà été annulée/i);

    // 6. Relire le document après le rejet
    const snap2 = await getDoc(doc(staffDb, 'lessons', lessonId));
    const data2 = snap2.data()!;

    // 7. Vérifications d'immutabilité stricte
    expect(data2.status).toBe('cancelled');
    expect(data2.cancellationReason).toBe(firstReason);
    expect(data2.cancellationReason).toBe('Premier motif valide');
    expect(data2.riderIds).toEqual(firstRiderIds);
    expect(data2.createdAt).toEqual(firstCreatedAt);
    // updatedAt inchangé après le second appel rejeté
    expect(data2.updatedAt).toEqual(firstUpdatedAt);

    // --- Scénario concurrent (Double annulation simultanée) ---
    const concurrentLessonInput: LessonWriteInput = {
      title: 'Séance Test Annulation Concurrente',
      sessionType: 'group',
      discipline: 'dressage',
      start: new Date('2026-11-16T10:00:00.000Z'),
      end: new Date('2026-11-16T11:00:00.000Z'),
      maxRiders: 4,
      levelRequired: 2,
    };
    const concurrentLessonId = await PlanningService.saveLesson(staffDb, null, concurrentLessonInput);

    const [resA, resB] = await Promise.allSettled([
      PlanningService.cancelLesson(staffDb, concurrentLessonId, 'Motif Concurrent A'),
      PlanningService.cancelLesson(staffDb, concurrentLessonId, 'Motif Concurrent B'),
    ]);

    // Assertions concurrence :
    // - exactement un appel fulfilled
    // - exactement un appel rejected
    const fulfilledCount = [resA, resB].filter(r => r.status === 'fulfilled').length;
    const rejectedCount = [resA, resB].filter(r => r.status === 'rejected').length;
    expect(fulfilledCount).toBe(1);
    expect(rejectedCount).toBe(1);

    const rejectedRes = (resA.status === 'rejected' ? resA : resB) as PromiseRejectedResult;
    expect(rejectedRes.reason.message).toMatch(/déjà été annulée/i);

    // - la séance est cancelled
    // - un seul des deux motifs est stocké
    const snapConcurrent = await getDoc(doc(staffDb, 'lessons', concurrentLessonId));
    const dataConcurrent = snapConcurrent.data()!;
    expect(dataConcurrent.status).toBe('cancelled');
    expect(['Motif Concurrent A', 'Motif Concurrent B']).toContain(dataConcurrent.cancellationReason);
  });
});
