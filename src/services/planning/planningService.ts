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
import {
  validateLessonWriteInput,
  sanitizeLessonWriteInput,
  validateCancellationReason,
} from './planningValidation';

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
 * 2. Mise à jour canonique complète d'une séance (P1B).
 * - Cycle de vie strict : autorisée UNIQUEMENT si status === 'scheduled' (via Transaction Firestore)
 * - Valide et écrit conjointement l'ensemble des champs (notamment le couple start/end)
 * - Préserve strictement riderIds, status, cancellationReason, createdAt, id
 * - Canonise le document en supprimant explicitement toutes les clés legacy connues
 */
export async function updateLesson(
  db: Firestore,
  lessonId: string,
  input: unknown
): Promise<void> {
  if (!lessonId || typeof lessonId !== 'string' || lessonId.trim().length === 0) {
    throw new Error('Identifiant de séance invalide.');
  }

  const cleanLessonId = lessonId.trim();
  const validated = validateLessonWriteInput(input);
  const sanitized = sanitizeLessonWriteInput(validated);

  const lessonRef = doc(db, COLLECTIONS.LESSONS, cleanLessonId);

  await runTransaction(db, async (transaction) => {
    const lessonSnap = await transaction.get(lessonRef);
    if (!lessonSnap.exists()) {
      throw new Error(`Séance introuvable : ${cleanLessonId}`);
    }

    const currentData = lessonSnap.data();
    if (currentData.status !== 'scheduled') {
      throw new Error(`Impossible de modifier une séance au statut : ${currentData.status}`);
    }

    const updatePayload: Record<string, any> = {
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

      // Canonisation systématique : suppression explicite de toutes les clés legacy connues
      lessonType: deleteField(),
      capacity: deleteField(),
      level: deleteField(),
      date: deleteField(),
      time: deleteField(),
      duration: deleteField(),
      type: deleteField(),
      minLevel: deleteField(),
      instructorUid: deleteField(),
    };

    transaction.update(lessonRef, updatePayload);
  });
}

/**
 * 3. Annulation canonique d'une séance (P1B).
 * - Cycle de vie strict : autorisée UNIQUEMENT si status === 'scheduled' (via Transaction Firestore)
 * - Une séance 'cancelled' ne peut pas être ré-annulée
 * - Motif obligatoire (validé via validateCancellationReason)
 * - riderIds reste intact et préservé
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
    if (currentData.status !== 'scheduled') {
      throw new Error(`Impossible d'annuler une séance au statut : ${currentData.status}`);
    }

    transaction.update(lessonRef, {
      status: 'cancelled',
      cancellationReason: validatedReason,
      updatedAt: serverTimestamp(),
    });
  });
}
