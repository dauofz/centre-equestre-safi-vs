import { Discipline, LessonWriteInput, SessionType } from '../../types/planning';

const ALLOWED_SESSION_TYPES: readonly SessionType[] = ['group', 'private', 'event', 'stage'];

const ALLOWED_DISCIPLINES: readonly Discipline[] = [
  'dressage',
  'cso',
  'cross',
  'voltige',
  'baby_poney',
  'promenade',
  'theory',
];

/**
 * 1. Validation pure de l'entrée d'écriture d'une séance (P1B).
 * Aucune dépendance externe, aucun appel réseau, aucune notion de Firestore.
 */
export function validateLessonWriteInput(input: unknown): LessonWriteInput {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Données de séance invalides : un objet est requis.');
  }

  const raw = input as Record<string, any>;

  // 1. Titre
  if (typeof raw.title !== 'string' || raw.title.trim().length < 2) {
    throw new Error('Le titre est obligatoire et doit comporter au moins 2 caractères.');
  }
  if (raw.title.trim().length > 100) {
    throw new Error('Le titre ne peut pas dépasser 100 caractères.');
  }
  const title = raw.title.trim();

  // 2. Description (optionnelle)
  let description: string | undefined = undefined;
  if (raw.description !== undefined && raw.description !== null) {
    if (typeof raw.description !== 'string') {
      throw new Error('La description doit être une chaîne de caractères.');
    }
    const trimmedDesc = raw.description.trim();
    if (trimmedDesc.length > 0) {
      description = trimmedDesc;
    }
  }

  // 3. Type de session
  if (!ALLOWED_SESSION_TYPES.includes(raw.sessionType)) {
    throw new Error(
      `Type de session invalide : "${raw.sessionType}". Types autorisés : ${ALLOWED_SESSION_TYPES.join(', ')}.`
    );
  }
  const sessionType = raw.sessionType as SessionType;

  // 4. Discipline
  if (!ALLOWED_DISCIPLINES.includes(raw.discipline)) {
    throw new Error(
      `Discipline invalide : "${raw.discipline}". Disciplines autorisées : ${ALLOWED_DISCIPLINES.join(', ')}.`
    );
  }
  const discipline = raw.discipline as Discipline;

  // 5. Horaires absolus (start & end)
  if (!(raw.start instanceof Date) || isNaN(raw.start.getTime())) {
    throw new Error('La date/heure de début (start) doit être un objet Date valide.');
  }
  if (!(raw.end instanceof Date) || isNaN(raw.end.getTime())) {
    throw new Error('La date/heure de fin (end) doit être un objet Date valide.');
  }

  const startMs = raw.start.getTime();
  const endMs = raw.end.getTime();

  if (endMs <= startMs) {
    throw new Error('La date/heure de fin doit être strictement postérieure à la date/heure de début.');
  }

  const durationMinutes = (endMs - startMs) / (1000 * 60);
  if (durationMinutes < 15) {
    throw new Error('La durée d\'une séance doit être d\'au moins 15 minutes.');
  }
  if (durationMinutes > 480) {
    throw new Error('La durée d\'une séance ne peut pas dépasser 8 heures (480 minutes).');
  }

  // 6. Capacité cavaliers (maxRiders)
  if (typeof raw.maxRiders !== 'number' || !Number.isInteger(raw.maxRiders) || raw.maxRiders < 1) {
    throw new Error('La capacité (maxRiders) doit être un entier strictement positif (>= 1).');
  }
  if (raw.maxRiders > 50) {
    throw new Error('La capacité (maxRiders) ne peut pas dépasser 50 cavaliers.');
  }
  const maxRiders = raw.maxRiders;

  // 7. Niveau requis (levelRequired: [0 - 7])
  if (
    typeof raw.levelRequired !== 'number' ||
    !Number.isInteger(raw.levelRequired) ||
    raw.levelRequired < 0 ||
    raw.levelRequired > 7
  ) {
    throw new Error('Le niveau requis (levelRequired) doit être un entier entre 0 et 7 inclus (Galops).');
  }
  const levelRequired = raw.levelRequired;

  // 8. Moniteur (optionnel)
  let instructorId: string | undefined = undefined;
  if (raw.instructorId !== undefined && raw.instructorId !== null) {
    if (typeof raw.instructorId !== 'string') {
      throw new Error('L\'identifiant du moniteur (instructorId) doit être une chaîne de caractères.');
    }
    const trimmedInst = raw.instructorId.trim();
    if (trimmedInst.length > 0) {
      instructorId = trimmedInst;
    }
  }

  // 9. Carrière / Manège (optionnel)
  let arenaId: string | undefined = undefined;
  if (raw.arenaId !== undefined && raw.arenaId !== null) {
    if (typeof raw.arenaId !== 'string') {
      throw new Error('L\'identifiant de la carrière (arenaId) doit être une chaîne de caractères.');
    }
    const trimmedArena = raw.arenaId.trim();
    if (trimmedArena.length > 0) {
      arenaId = trimmedArena;
    }
  }

  return {
    title,
    description,
    sessionType,
    discipline,
    start: new Date(startMs),
    end: new Date(endMs),
    maxRiders,
    levelRequired,
    instructorId,
    arenaId,
  };
}

/**
 * 2. Whitelist stricte d'assainissement de l'entrée d'écriture (P1B).
 * Garantit qu'aucun champ legacy (lessonType, capacity, date, etc.),
 * ni status, ni riderIds, ni id, ni createdAt ne s'y trouve.
 */
export function sanitizeLessonWriteInput(input: LessonWriteInput): LessonWriteInput {
  const result: LessonWriteInput = {
    title: input.title,
    sessionType: input.sessionType,
    discipline: input.discipline,
    start: new Date(input.start.getTime()),
    end: new Date(input.end.getTime()),
    maxRiders: input.maxRiders,
    levelRequired: input.levelRequired,
  };

  if (input.description !== undefined && input.description.length > 0) {
    result.description = input.description;
  }
  if (input.instructorId !== undefined && input.instructorId.length > 0) {
    result.instructorId = input.instructorId;
  }
  if (input.arenaId !== undefined && input.arenaId.length > 0) {
    result.arenaId = input.arenaId;
  }

  return result;
}

/**
 * 3. Validation pure du motif d'annulation (P1B).
 */
export function validateCancellationReason(reason: unknown): string {
  if (typeof reason !== 'string') {
    throw new Error('Le motif d\'annulation est obligatoire et doit être une chaîne de caractères.');
  }

  const trimmed = reason.trim();
  if (trimmed.length < 3) {
    throw new Error('Le motif d\'annulation est obligatoire et doit comporter au moins 3 caractères.');
  }
  if (trimmed.length > 300) {
    throw new Error('Le motif d\'annulation ne peut pas dépasser 300 caractères.');
  }

  return trimmed;
}
