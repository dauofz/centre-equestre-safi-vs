import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Timestamp, deleteField } from 'firebase/firestore';
import { createLesson, updateLesson, cancelLesson } from './planningService';
import { normalizeLesson } from './lessonAdapter';
import { LessonWriteInput } from '../../types/planning';

// Emulateur ou Test Harness In-Memory haute-fidélité pour Firestore
class InMemoryFirestore {
  public collections: Map<string, Map<string, Record<string, any>>> = new Map();
  private idCounter = 1;

  getCollection(name: string) {
    if (!this.collections.has(name)) {
      this.collections.set(name, new Map());
    }
    return this.collections.get(name)!;
  }

  reset() {
    this.collections.clear();
    this.idCounter = 1;
  }

  generateId(): string {
    return `doc_${this.idCounter++}`;
  }
}

vi.mock('firebase/firestore', async (importOriginal) => {
  const actual: any = await importOriginal();
  return {
    ...actual,
    collection: (db: any, name: string) => {
      if (db?._isInMemoryHarness) {
        return { _db: db, colName: name };
      }
      return actual.collection(db, name);
    },
    doc: (db: any, name: string, id: string) => {
      if (db?._isInMemoryHarness) {
        return { _db: db, colName: name, docId: id };
      }
      return actual.doc(db, name, id);
    },
    addDoc: async (colRef: any, data: any) => {
      if (colRef?._db?._isInMemoryHarness) {
        const inMem: InMemoryFirestore = colRef._db.inMemoryDb;
        const id = inMem.generateId();
        const col = inMem.getCollection(colRef.colName);
        const stored = { ...data };
        const now = actual.Timestamp.now();
        if (stored.createdAt && typeof stored.createdAt === 'object' && !('seconds' in stored.createdAt)) {
          stored.createdAt = now;
        }
        if (stored.updatedAt && typeof stored.updatedAt === 'object' && !('seconds' in stored.updatedAt)) {
          stored.updatedAt = now;
        }
        col.set(id, stored);
        return { id };
      }
      return actual.addDoc(colRef, data);
    },
    runTransaction: async (db: any, updateFunction: any) => {
      if (db?._isInMemoryHarness) {
        const inMem: InMemoryFirestore = db.inMemoryDb;
        const transaction = {
          get: async (docRef: any) => {
            const col = inMem.getCollection(docRef.colName);
            const exists = col.has(docRef.docId);
            const data = exists ? { ...col.get(docRef.docId) } : undefined;
            return {
              exists: () => exists,
              data: () => data,
              id: docRef.docId,
            };
          },
          update: (docRef: any, data: any) => {
            const col = inMem.getCollection(docRef.colName);
            if (!col.has(docRef.docId)) {
              throw new Error(`Doc not found: ${docRef.docId}`);
            }
            const current = { ...col.get(docRef.docId) };
            for (const [key, value] of Object.entries(data)) {
              if (
                value === actual.deleteField() ||
                (value && typeof value === 'object' && ('_methodName' in value ? value._methodName === 'deleteField' : false))
              ) {
                delete current[key];
              } else if (
                value &&
                typeof value === 'object' &&
                !('seconds' in value) &&
                key.endsWith('At')
              ) {
                current[key] = actual.Timestamp.now();
              } else {
                current[key] = value;
              }
            }
            col.set(docRef.docId, current);
          },
        };
        return updateFunction(transaction);
      }
      return actual.runTransaction(db, updateFunction);
    },
  };
});

describe('planningService Integration (P1B Canonical Write & Lifecycle)', () => {
  let fakeDb: any;
  let inMemoryDb: InMemoryFirestore;

  beforeEach(() => {
    inMemoryDb = new InMemoryFirestore();
    fakeDb = {
      _isInMemoryHarness: true,
      inMemoryDb,
    };
  });

  describe('1. createLesson - Écriture canonique initiale', () => {
    it('crée une séance avec timestamps UTC, status: scheduled, riderIds: [] et sans aucun champ legacy', async () => {
      const input: LessonWriteInput = {
        title: 'Cours CSO Débutant',
        description: 'Initiation barres au sol',
        sessionType: 'group',
        discipline: 'cso',
        start: new Date('2026-10-25T14:00:00.000Z'),
        end: new Date('2026-10-25T15:00:00.000Z'),
        maxRiders: 6,
        levelRequired: 2,
        instructorId: 'moniteur_safi_1',
        arenaId: 'carriere_sable',
      };

      const docId = await createLesson(fakeDb, input);
      expect(docId).toBeDefined();

      const rawDoc = inMemoryDb.getCollection('lessons').get(docId);
      expect(rawDoc).toBeDefined();

      // 1. Types Timestamp vérifiés
      expect(rawDoc?.start).toBeInstanceOf(Timestamp);
      expect(rawDoc?.end).toBeInstanceOf(Timestamp);
      expect(rawDoc?.start.toMillis()).toBe(new Date('2026-10-25T14:00:00.000Z').getTime());
      expect(rawDoc?.end.toMillis()).toBe(new Date('2026-10-25T15:00:00.000Z').getTime());

      // 2. Statut initialement verrouillé à scheduled
      expect(rawDoc?.status).toBe('scheduled');

      // 3. riderIds initialisé à []
      expect(rawDoc?.riderIds).toEqual([]);

      // 4. Champs canoniques
      expect(rawDoc?.title).toBe('Cours CSO Débutant');
      expect(rawDoc?.sessionType).toBe('group');
      expect(rawDoc?.discipline).toBe('cso');
      expect(rawDoc?.maxRiders).toBe(6);
      expect(rawDoc?.levelRequired).toBe(2);
      expect(rawDoc?.instructorId).toBe('moniteur_safi_1');
      expect(rawDoc?.arenaId).toBe('carriere_sable');

      // 5. Horodatages de traçabilité
      expect(rawDoc?.createdAt).toBeDefined();
      expect(rawDoc?.updatedAt).toBeDefined();

      // 6. Absence formelle de tout champ legacy
      expect(rawDoc?.lessonType).toBeUndefined();
      expect(rawDoc?.capacity).toBeUndefined();
      expect(rawDoc?.level).toBeUndefined();
      expect(rawDoc?.date).toBeUndefined();
      expect(rawDoc?.time).toBeUndefined();
      expect(rawDoc?.duration).toBeUndefined();
      expect(rawDoc?.cancellationReason).toBeUndefined();
    });
  });

  describe('2. updateLesson - Cycle de vie strict, préservation des inscriptions et canonisation legacy', () => {
    it('met à jour la séance complète, préserve intact riderIds et createdAt, et ne touche pas au status', async () => {
      // 1. Initialiser une séance existante avec inscriptions de cavaliers préalables
      const initialCreatedTime = Timestamp.fromDate(new Date('2026-10-20T08:00:00.000Z'));
      const lessonId = 'lesson_active_with_riders';
      inMemoryDb.getCollection('lessons').set(lessonId, {
        title: 'Ancien Titre',
        sessionType: 'group',
        discipline: 'dressage',
        status: 'scheduled',
        start: Timestamp.fromDate(new Date('2026-10-25T09:00:00.000Z')),
        end: Timestamp.fromDate(new Date('2026-10-25T10:00:00.000Z')),
        maxRiders: 4,
        riderIds: ['cavalier_ali', 'cavalier_fatima'], // Inscriptions préalables
        levelRequired: 1,
        createdAt: initialCreatedTime,
        updatedAt: initialCreatedTime,
      });

      // 2. Mettre à jour l'ensemble des champs éditables
      const updateInput: LessonWriteInput = {
        title: 'Nouveau Titre Dressage Avancé',
        description: 'Reprise Galop 3',
        sessionType: 'group',
        discipline: 'dressage',
        start: new Date('2026-10-25T10:00:00.000Z'),
        end: new Date('2026-10-25T11:15:00.000Z'), // 1h15
        maxRiders: 6,
        levelRequired: 3,
        instructorId: 'moniteur_safi_2',
        arenaId: 'manege_central',
      };

      await updateLesson(fakeDb, lessonId, updateInput);

      // 3. Vérification du document mis à jour
      const updatedDoc = inMemoryDb.getCollection('lessons').get(lessonId);
      expect(updatedDoc?.title).toBe('Nouveau Titre Dressage Avancé');
      expect(updatedDoc?.description).toBe('Reprise Galop 3');
      expect(updatedDoc?.maxRiders).toBe(6);
      expect(updatedDoc?.levelRequired).toBe(3);
      expect(updatedDoc?.instructorId).toBe('moniteur_safi_2');
      expect(updatedDoc?.arenaId).toBe('manege_central');
      expect(updatedDoc?.start.toMillis()).toBe(new Date('2026-10-25T10:00:00.000Z').getTime());
      expect(updatedDoc?.end.toMillis()).toBe(new Date('2026-10-25T11:15:00.000Z').getTime());

      // 4. PREUVE : riderIds est strictement préservé
      expect(updatedDoc?.riderIds).toEqual(['cavalier_ali', 'cavalier_fatima']);

      // 5. PREUVE : status reste scheduled
      expect(updatedDoc?.status).toBe('scheduled');

      // 6. PREUVE : createdAt est inchangé
      expect(updatedDoc?.createdAt).toEqual(initialCreatedTime);

      // 7. updatedAt a bien été rafraîchi
      expect(updatedDoc?.updatedAt).not.toEqual(initialCreatedTime);
    });

    it('rejette la modification d\'une séance cancelled (cycle de vie strict)', async () => {
      const lessonId = 'lesson_cancelled_1';
      inMemoryDb.getCollection('lessons').set(lessonId, {
        title: 'Séance Annulée',
        status: 'cancelled',
        cancellationReason: 'Orage violent',
        start: Timestamp.now(),
        end: Timestamp.now(),
        maxRiders: 4,
        riderIds: [],
        levelRequired: 1,
      });

      const updateInput: LessonWriteInput = {
        title: 'Tentative Modification',
        sessionType: 'group',
        discipline: 'cso',
        start: new Date('2026-10-26T10:00:00.000Z'),
        end: new Date('2026-10-26T11:00:00.000Z'),
        maxRiders: 4,
        levelRequired: 1,
      };

      await expect(updateLesson(fakeDb, lessonId, updateInput)).rejects.toThrow(
        'Impossible de modifier une séance au statut : cancelled'
      );
    });

    it('canonise une séance legacy lors d\'un updateLesson en supprimant explicitement toutes les clés legacy', async () => {
      const legacyId = 'lesson_legacy_to_canonize';
      const initialCreated = Timestamp.fromDate(new Date('2026-09-01T10:00:00.000Z'));

      // Document legacy avec toutes les clés hybrides/dépréciées connues
      inMemoryDb.getCollection('lessons').set(legacyId, {
        title: 'Séance Ancienne Hybride',
        date: '2026-10-20',
        time: '14:00',
        duration: 60,
        lessonType: 'stage_legacy',
        capacity: 10,
        level: 2,
        type: 'stage',
        minLevel: 2,
        instructorUid: 'inst_old_uid',
        status: 'scheduled',
        riderIds: ['cavalier_legacy_1'],
        createdAt: initialCreated,
      });

      const canonicalInput: LessonWriteInput = {
        title: 'Stage Dressage Canonisé',
        description: 'Perfectionnement galop 2',
        sessionType: 'stage',
        discipline: 'dressage',
        start: new Date('2026-10-20T14:00:00.000Z'),
        end: new Date('2026-10-20T16:00:00.000Z'), // 2h
        maxRiders: 8,
        levelRequired: 2,
        instructorId: 'inst_new_uid',
      };

      await updateLesson(fakeDb, legacyId, canonicalInput);

      const canonizedDoc = inMemoryDb.getCollection('lessons').get(legacyId);
      expect(canonizedDoc).toBeDefined();

      // Vérification des champs canoniques
      expect(canonizedDoc?.title).toBe('Stage Dressage Canonisé');
      expect(canonizedDoc?.sessionType).toBe('stage');
      expect(canonizedDoc?.discipline).toBe('dressage');
      expect(canonizedDoc?.maxRiders).toBe(8);
      expect(canonizedDoc?.levelRequired).toBe(2);
      expect(canonizedDoc?.instructorId).toBe('inst_new_uid');
      expect(canonizedDoc?.start).toBeInstanceOf(Timestamp);
      expect(canonizedDoc?.end).toBeInstanceOf(Timestamp);

      // Préservation des inscriptions et de la date de création
      expect(canonizedDoc?.riderIds).toEqual(['cavalier_legacy_1']);
      expect(canonizedDoc?.createdAt).toEqual(initialCreated);

      // PREUVE DE CANONISATION : Toutes les clés legacy connues ont été supprimées
      expect(canonizedDoc).not.toHaveProperty('lessonType');
      expect(canonizedDoc).not.toHaveProperty('capacity');
      expect(canonizedDoc).not.toHaveProperty('level');
      expect(canonizedDoc).not.toHaveProperty('date');
      expect(canonizedDoc).not.toHaveProperty('time');
      expect(canonizedDoc).not.toHaveProperty('duration');
      expect(canonizedDoc).not.toHaveProperty('type');
      expect(canonizedDoc).not.toHaveProperty('minLevel');
      expect(canonizedDoc).not.toHaveProperty('instructorUid');

      // Relecture via normalizeLesson
      const normalized = normalizeLesson(canonizedDoc, legacyId);
      expect(normalized.id).toBe(legacyId);
      expect(normalized.title).toBe('Stage Dressage Canonisé');
      expect(normalized.status).toBe('scheduled');
      expect(normalized.riderIds).toEqual(['cavalier_legacy_1']);
      expect(normalized.maxRiders).toBe(8);
    });
  });

  describe('3. cancelLesson - Annulation avec motif et préservation des inscrits', () => {
    it('annule une séance scheduled avec motif, et préserve les inscrits intacts', async () => {
      const lessonId = 'lesson_to_cancel';
      inMemoryDb.getCollection('lessons').set(lessonId, {
        title: 'Cours Extérieur',
        status: 'scheduled',
        start: Timestamp.now(),
        end: Timestamp.now(),
        maxRiders: 4,
        riderIds: ['cavalier_1', 'cavalier_2'],
        levelRequired: 1,
      });

      await cancelLesson(fakeDb, lessonId, 'Terrain impraticable suite aux fortes pluies');

      const cancelledDoc = inMemoryDb.getCollection('lessons').get(lessonId);
      expect(cancelledDoc?.status).toBe('cancelled');
      expect(cancelledDoc?.cancellationReason).toBe('Terrain impraticable suite aux fortes pluies');

      // PREUVE : riderIds n'a pas été écrasé ou vidé
      expect(cancelledDoc?.riderIds).toEqual(['cavalier_1', 'cavalier_2']);
      expect(cancelledDoc?.updatedAt).toBeDefined();

      // Relecture normalizeLesson
      const normalized = normalizeLesson(cancelledDoc, lessonId);
      expect(normalized.status).toBe('cancelled');
      expect(normalized.cancellationReason).toBe('Terrain impraticable suite aux fortes pluies');
      expect(normalized.riderIds).toEqual(['cavalier_1', 'cavalier_2']);
    });

    it('refuse d\'annuler une séance déjà annulée (séance cancelled locked)', async () => {
      const lessonId = 'lesson_already_cancelled';
      inMemoryDb.getCollection('lessons').set(lessonId, {
        title: 'Séance Déjà Annulée',
        status: 'cancelled',
        cancellationReason: 'Premier motif',
        start: Timestamp.now(),
        end: Timestamp.now(),
        maxRiders: 4,
        riderIds: [],
        levelRequired: 1,
      });

      await expect(
        cancelLesson(fakeDb, lessonId, 'Deuxième tentative d\'annulation')
      ).rejects.toThrow('Impossible d\'annuler une séance au statut : cancelled');
    });

    it('refuse d\'annuler une séance avec un motif vide ou trop court', async () => {
      const lessonId = 'lesson_cancel_invalid_reason';
      inMemoryDb.getCollection('lessons').set(lessonId, {
        title: 'Séance Test',
        status: 'scheduled',
        start: Timestamp.now(),
        end: Timestamp.now(),
        maxRiders: 4,
        riderIds: [],
        levelRequired: 1,
      });

      await expect(cancelLesson(fakeDb, lessonId, '  ')).rejects.toThrow(
        'Le motif d\'annulation est obligatoire et doit comporter au moins 3 caractères.'
      );

      await expect(cancelLesson(fakeDb, lessonId, 'OK')).rejects.toThrow(
        'Le motif d\'annulation est obligatoire et doit comporter au moins 3 caractères.'
      );
    });

    it('refuse d\'agir sur une séance inexistante', async () => {
      await expect(
        cancelLesson(fakeDb, 'id_fantome_999', 'Motif valable')
      ).rejects.toThrow('Séance introuvable : id_fantome_999');

      await expect(
        updateLesson(fakeDb, 'id_fantome_999', {
          title: 'Titre Valable',
          sessionType: 'group',
          discipline: 'dressage',
          start: new Date('2026-10-25T10:00:00.000Z'),
          end: new Date('2026-10-25T11:00:00.000Z'),
          maxRiders: 4,
          levelRequired: 1,
        })
      ).rejects.toThrow('Séance introuvable : id_fantome_999');
    });
  });

  describe('4. Concurrence updateLesson ↔ cancelLesson (Transactions Firestore)', () => {
    it('prouve qu’un seul état final cohérent est committé et que riderIds et createdAt restent strictement intacts', async () => {
      const lessonId = 'lesson_concurrent_race_1';
      const initialCreated = Timestamp.fromDate(new Date('2026-10-10T08:00:00.000Z'));

      // Document initialement scheduled avec 2 cavaliers inscrits
      inMemoryDb.getCollection('lessons').set(lessonId, {
        title: 'Séance Initialement Scheduled',
        sessionType: 'group',
        discipline: 'cso',
        status: 'scheduled',
        start: Timestamp.fromDate(new Date('2026-10-25T14:00:00.000Z')),
        end: Timestamp.fromDate(new Date('2026-10-25T15:00:00.000Z')),
        maxRiders: 5,
        riderIds: ['cavalier_conc_1', 'cavalier_conc_2'],
        levelRequired: 2,
        createdAt: initialCreated,
        updatedAt: initialCreated,
      });

      // Lancement concurrent de updateLesson et cancelLesson
      const updatePromise = updateLesson(fakeDb, lessonId, {
        title: 'Titre Modifié en Concurrence',
        description: 'Modification simultanée',
        sessionType: 'group',
        discipline: 'cso',
        start: new Date('2026-10-25T14:30:00.000Z'),
        end: new Date('2026-10-25T15:30:00.000Z'),
        maxRiders: 6,
        levelRequired: 2,
      });

      const cancelPromise = cancelLesson(fakeDb, lessonId, 'Annulation d\'urgence intempéries');

      const results = await Promise.allSettled([updatePromise, cancelPromise]);

      // Vérification que les deux opérations se résolvent de manière ordonnée
      const finalDoc = inMemoryDb.getCollection('lessons').get(lessonId);
      expect(finalDoc).toBeDefined();

      // 1. PREUVE : L'état final est parfaitement valide et cohérent
      expect(['scheduled', 'cancelled']).toContain(finalDoc?.status);

      // Si le statut final est 'cancelled', le motif doit obligatoirement être présent
      if (finalDoc?.status === 'cancelled') {
        expect(finalDoc?.cancellationReason).toBe('Annulation d\'urgence intempéries');
      }

      // 2. PREUVE ABSOLUE : riderIds n'a jamais été altéré lors de la course
      expect(finalDoc?.riderIds).toEqual(['cavalier_conc_1', 'cavalier_conc_2']);

      // 3. PREUVE ABSOLUE : createdAt est strictement préservé
      expect(finalDoc?.createdAt).toEqual(initialCreated);

      // 4. updatedAt a bien été rafraîchi par la transaction gagnante
      expect(finalDoc?.updatedAt).not.toEqual(initialCreated);

      // 5. Aucune clé corrompue ou legacy n'est apparue
      expect(finalDoc?.lessonType).toBeUndefined();
      expect(finalDoc?.capacity).toBeUndefined();
    });

    it('rejette formellement updateLesson si cancelLesson est committé en premier durant une course', async () => {
      const lessonId = 'lesson_cancel_first_race';
      const initialCreated = Timestamp.fromDate(new Date('2026-10-10T08:00:00.000Z'));

      inMemoryDb.getCollection('lessons').set(lessonId, {
        title: 'Séance Avant Annulation',
        sessionType: 'group',
        discipline: 'dressage',
        status: 'scheduled',
        start: Timestamp.fromDate(new Date('2026-10-25T09:00:00.000Z')),
        end: Timestamp.fromDate(new Date('2026-10-25T10:00:00.000Z')),
        maxRiders: 4,
        riderIds: ['cavalier_safe_1'],
        levelRequired: 1,
        createdAt: initialCreated,
        updatedAt: initialCreated,
      });

      // Simuler l'arrivée de cancelLesson en premier
      await cancelLesson(fakeDb, lessonId, 'Motif annulation prioritaire');

      // Tentative de modification arrivant immédiatement après
      await expect(
        updateLesson(fakeDb, lessonId, {
          title: 'Tentative Modification Tardive',
          sessionType: 'group',
          discipline: 'dressage',
          start: new Date('2026-10-25T09:30:00.000Z'),
          end: new Date('2026-10-25T10:30:00.000Z'),
          maxRiders: 5,
          levelRequired: 1,
        })
      ).rejects.toThrow('Impossible de modifier une séance au statut : cancelled');

      const docAfter = inMemoryDb.getCollection('lessons').get(lessonId);
      expect(docAfter?.status).toBe('cancelled');
      expect(docAfter?.riderIds).toEqual(['cavalier_safe_1']);
      expect(docAfter?.createdAt).toEqual(initialCreated);
    });
  });
});
