import {
  Firestore,
  collection,
  doc,
  addDoc,
  deleteField,
  serverTimestamp,
  Timestamp,
  runTransaction,
} from 'firebase/firestore';
import { COLLECTIONS } from '../../constants/firestore';
import { LessonStatus, LessonWriteInput } from '../../types/planning';
import {
  validateLessonWriteInput,
  sanitizeLessonWriteInput,
  validateCancellationReason,
} from './planningValidation';

export interface LessonDoc {
  id: string;
  title: string;
  description?: string;
  sessionType?: string;
  discipline?: string;
  lessonType?: string;
  start?: any;
  end?: any;
  maxRiders?: number;
  levelRequired?: number;
  instructorId?: string;
  arenaId?: string;
  status: LessonStatus;
  cancellationReason?: string;
  riderIds: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
  [key: string]: any;
}

const LEGACY_KEYS = [
  'legacyField',
  'date',
  'time',
  'duration',
  'capacity',
  'minLevel',
  'lessonType',
  'legacyStatus',
  'oldInstructor',
  'instructorUid',
  'instructorName',
  'type',
  'level',
] as const;

/**
 * 1. Création canonique d'une séance unique (P1B).
 * - Statut initialement verrouillé à 'scheduled'
 * - riderIds initialisé à []
 * - Timestamps Firestore (UTC)
 * - Aucune persistance de champ legacy
 */
export async function createLesson(db: Firestore, input: unknown): Promise<string> {
  const validated = validateLessonWriteInput(input);
  const sanitized = sanitizeLessonWriteInput(validated);

  const payload: Record<string, any> = {
    title: sanitized.title,
    sessionType: sanitized.sessionType,
    discipline: sanitized.discipline,
    status: 'scheduled',
    start: Timestamp.fromDate(sanitized.start),
    end: Timestamp.fromDate(sanitized.end),
    maxRiders: sanitized.maxRiders,
    riderIds: [],
    levelRequired: sanitized.levelRequired,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (sanitized.description !== undefined) {
    payload.description = sanitized.description;
  }
  if (sanitized.instructorId !== undefined) {
    payload.instructorId = sanitized.instructorId;
  }
  if (sanitized.arenaId !== undefined) {
    payload.arenaId = sanitized.arenaId;
  }

  const colRef = collection(db, COLLECTIONS.LESSONS);
  const docRef = await addDoc(colRef, payload);
  return docRef.id;
}

/**
 * 2. Mise à jour d'une séance (usage technique/interne - non destiné à l'UI directe).
 * - L'UI consomme exclusivement PlanningService.saveLesson ou cancelLesson
 * - Cycle de vie strict : autorisée UNIQUEMENT si status === 'scheduled'
 * - Rejette formellement toute séance 'cancelled'
 * - Protège strictement les champs réservés (status, riderIds, createdAt, id, cancellationReason)
 * - Canonise le document en supprimant explicitement toutes les clés legacy connues
 */
export async function updateLesson(
  db: Firestore,
  lessonId: string,
  inputOrUpdates: Partial<LessonWriteInput>
): Promise<void> {
  if (!lessonId || typeof lessonId !== 'string' || lessonId.trim().length === 0) {
    throw new Error('Identifiant de séance invalide.');
  }

  const cleanLessonId = lessonId.trim();
  const lessonRef = doc(db, COLLECTIONS.LESSONS, cleanLessonId);

  await runTransaction(db, async (transaction) => {
    const lessonSnap = await transaction.get(lessonRef);
    if (!lessonSnap.exists()) {
      throw new Error(`Séance introuvable : ${cleanLessonId}`);
    }

    const currentData = lessonSnap.data();
    if (currentData.status !== 'scheduled' || currentData.status === 'cancelled') {
      throw new Error(
        `Impossible de modifier une séance au statut : ${currentData.status} (elle a été annulée).`
      );
    }

    // Suppression atomique des clés legacy
    const fieldDeletions: Record<string, any> = {};
    for (const k of LEGACY_KEYS) {
      if (k in currentData) {
        fieldDeletions[k] = deleteField();
      }
    }

    let updatePayload: Record<string, any>;

    // Détection si l'entrée est un LessonWriteInput complet
    const isFullWriteInput =
      typeof inputOrUpdates === 'object' &&
      inputOrUpdates !== null &&
      'title' in inputOrUpdates &&
      'start' in inputOrUpdates &&
      'end' in inputOrUpdates &&
      'discipline' in inputOrUpdates;

    if (isFullWriteInput) {
      const validated = validateLessonWriteInput(inputOrUpdates);
      const sanitized = sanitizeLessonWriteInput(validated);

      updatePayload = {
        title: sanitized.title,
        sessionType: sanitized.sessionType,
        discipline: sanitized.discipline,
        start: Timestamp.fromDate(sanitized.start),
        end: Timestamp.fromDate(sanitized.end),
        maxRiders: sanitized.maxRiders,
        levelRequired: sanitized.levelRequired,
        description: sanitized.description ?? deleteField(),
        instructorId: sanitized.instructorId ?? deleteField(),
        arenaId: sanitized.arenaId ?? deleteField(),
        updatedAt: serverTimestamp(),
      };
    } else {
      // Mises à jour partielles
      const rawUpdates = (typeof inputOrUpdates === 'object' && inputOrUpdates !== null
        ? { ...(inputOrUpdates as Record<string, any>) }
        : {}) as Record<string, any>;

      // Nettoyage des champs protégés
      const protectedKeys = [
        'status',
        'riderIds',
        'createdAt',
        'updatedAt',
        'cancellationReason',
        'id',
      ];
      for (const k of protectedKeys) {
        delete rawUpdates[k];
      }
      for (const k of LEGACY_KEYS) {
        delete rawUpdates[k];
        fieldDeletions[k] = deleteField();
      }

      if (rawUpdates.start instanceof Date) {
        rawUpdates.start = Timestamp.fromDate(rawUpdates.start);
      }
      if (rawUpdates.end instanceof Date) {
        rawUpdates.end = Timestamp.fromDate(rawUpdates.end);
      }

      updatePayload = {
        ...rawUpdates,
        updatedAt: serverTimestamp(),
      };
    }

    // Invariants métier inaltérables
    updatePayload.status = currentData.status ?? 'scheduled';
    updatePayload.riderIds = currentData.riderIds ?? [];
    updatePayload.createdAt = currentData.createdAt;

    if (currentData.cancellationReason !== undefined) {
      updatePayload.cancellationReason = currentData.cancellationReason;
    }

    Object.assign(updatePayload, fieldDeletions);

    transaction.update(lessonRef, updatePayload);
  });
}

/**
 * 3. Annulation canonique d'une séance (P1B).
 * - Cycle de vie strict : autorisée UNIQUEMENT si status === 'scheduled'
 * - Une séance 'cancelled' ne peut pas être ré-annulée (immutabilité)
 * - Motif obligatoire (>= 3 caractères)
 * - riderIds et createdAt restent intacts et préservés
 */
export async function cancelLesson(
  db: Firestore,
  lessonId: string,
  reason: unknown
): Promise<void> {
  if (!lessonId || typeof lessonId !== 'string' || lessonId.trim().length === 0) {
    throw new Error('Identifiant de séance invalide.');
  }

  const cleanLessonId = lessonId.trim();
  const validatedReason = validateCancellationReason(reason);
  const lessonRef = doc(db, COLLECTIONS.LESSONS, cleanLessonId);

  await runTransaction(db, async (transaction) => {
    const lessonSnap = await transaction.get(lessonRef);
    if (!lessonSnap.exists()) {
      throw new Error(`Séance introuvable : ${cleanLessonId}`);
    }

    const currentData = lessonSnap.data();
    if (currentData.status !== 'scheduled' || currentData.status === 'cancelled') {
      throw new Error(
        `Impossible d'annuler une séance au statut : ${currentData.status} (elle a déjà été annulée).`
      );
    }

    // Suppression atomique des clés legacy
    const fieldDeletions: Record<string, any> = {};
    for (const k of LEGACY_KEYS) {
      if (k in currentData) {
        fieldDeletions[k] = deleteField();
      }
    }

    transaction.update(lessonRef, {
      status: 'cancelled',
      cancellationReason: validatedReason,
      updatedAt: serverTimestamp(),
      riderIds: currentData.riderIds ?? [],
      createdAt: currentData.createdAt,
      ...fieldDeletions,
    });
  });
}

/**
 * 4. Point d'entrée d'enregistrement canonique (création ou mise à jour).
 * Consommé par les composants d'administration et formulaires UI.
 */
export async function saveLesson(
  db: Firestore,
  lessonId: string | null | undefined,
  input: LessonWriteInput
): Promise<string> {
  if (!lessonId) {
    return await createLesson(db, input);
  }

  await updateLesson(db, lessonId, input);
  return lessonId;
}

/**
 * Façade de classe pour rétrocompatibilité avec les formulaires UI
 */
export class PlanningService {
  static createLesson = createLesson;
  static updateLesson = updateLesson;
  static cancelLesson = cancelLesson;
  static saveLesson = saveLesson;
}
