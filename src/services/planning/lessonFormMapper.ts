import { SessionType, Discipline, LessonWriteInput } from '../../types/planning';
import { casablancaCivilToUTC, utcToCasablancaCivil } from './timezone';

/**
 * Normalise un type de séance (UI ou legacy) vers l'enum canonique SessionType.
 */
export function mapSessionType(rawType?: any): SessionType {
  if (!rawType || typeof rawType !== 'string') {
    return 'group';
  }

  const normalized = rawType.trim().toLowerCase();
  switch (normalized) {
    case 'lesson':
    case 'club':
    case 'collective':
    case 'group':
      return 'group';
    case 'private':
    case 'particulier':
      return 'private';
    case 'event':
    case 'evenement':
    case 'competition':
      return 'event';
    case 'stage':
      return 'stage';
    default:
      return 'group';
  }
}

/**
 * Normalise une discipline (UI ou legacy) vers l'enum canonique Discipline.
 */
export function mapDiscipline(rawDiscipline?: any, rawFallback?: any): Discipline {
  const candidate = (typeof rawDiscipline === 'string' && rawDiscipline.trim())
    ? rawDiscipline.trim().toLowerCase()
    : (typeof rawFallback === 'string' && rawFallback.trim() ? rawFallback.trim().toLowerCase() : '');

  switch (candidate) {
    case 'dressage':
      return 'dressage';
    case 'jumping':
    case 'cso':
    case 'saut':
    case 'obstacle':
      return 'cso';
    case 'cross':
    case 'cross-country':
      return 'cross';
    case 'voltige':
      return 'voltige';
    case 'pony':
    case 'poney':
    case 'baby_poney':
    case 'baby-poney':
    case 'babyponey':
      return 'baby_poney';
    case 'walk':
    case 'balade':
    case 'promenade':
      return 'promenade';
    case 'theory':
    case 'theorie':
    case 'hippologie':
      return 'theory';
    default:
      return 'dressage';
  }
}

export interface LessonFormDataInput {
  title?: string;
  description?: string;
  type?: string;
  sessionType?: string;
  discipline?: string;
  lessonType?: string;
  date?: string;
  time?: string;
  duration?: number | string;
  start?: Date | string | any;
  end?: Date | string | any;
  capacity?: number | string;
  maxRiders?: number | string;
  minLevel?: number | string;
  levelRequired?: number | string;
  instructorUid?: string;
  instructorId?: string;
  arenaId?: string;
  [key: string]: any;
}

/**
 * Mapper centralisé UI -> LessonWriteInput.
 *
 * Retourne STRICTEMENT et UNIQUEMENT :
 * {
 *   title,
 *   description?,
 *   sessionType,
 *   discipline,
 *   start: Date,
 *   end: Date,
 *   maxRiders,
 *   levelRequired,
 *   instructorId?,
 *   arenaId?
 * }
 *
 * Interdits formels dans le payload retourné :
 * lessonType, date, time, duration, capacity, minLevel,
 * instructorUid, instructorName, riderIds, status, Timestamp Firestore.
 */
export function mapFormDataToLessonWriteInput(formData: LessonFormDataInput): LessonWriteInput {
  if (!formData) {
    throw new Error('Données de formulaire manquantes');
  }

  // 1. Titre (obligatoire)
  const title = (formData.title || '').trim();
  if (!title) {
    throw new Error('Le titre de la séance est obligatoire');
  }

  // 2. SessionType canonique
  const sessionType = mapSessionType(formData.sessionType || formData.type || formData.lessonType);

  // 3. Discipline canonique
  const discipline = mapDiscipline(formData.discipline, formData.lessonType);

  // 4. Calcul start et end
  let start: Date;
  let end: Date;

  if (formData.date && formData.time) {
    // Calcul canonique Africa/Casablanca -> UTC
    start = casablancaCivilToUTC(formData.date, formData.time);
    const durationMinutes = Number(formData.duration) > 0 ? Number(formData.duration) : 60;
    end = new Date(start.getTime() + durationMinutes * 60 * 1000);
  } else if (formData.start && formData.end) {
    const rawStart = formData.start?.toDate ? formData.start.toDate() : new Date(formData.start);
    const rawEnd = formData.end?.toDate ? formData.end.toDate() : new Date(formData.end);
    if (isNaN(rawStart.getTime()) || isNaN(rawEnd.getTime())) {
      throw new Error('Dates de début et de fin invalides');
    }
    start = rawStart;
    end = rawEnd;
  } else {
    throw new Error('Date et heure de début requises');
  }

  if (end.getTime() <= start.getTime()) {
    throw new Error("L'heure de fin doit être strictement postérieure à l'heure de début");
  }

  // 5. maxRiders (strictement positif)
  const rawMax = formData.maxRiders !== undefined ? formData.maxRiders : formData.capacity;
  const parsedMax = Number(rawMax);
  const maxRiders = (!isNaN(parsedMax) && parsedMax > 0) ? Math.floor(parsedMax) : 8;

  // 6. levelRequired (0 à 7)
  const rawLevel = formData.levelRequired !== undefined ? formData.levelRequired : formData.minLevel;
  const parsedLevel = Number(rawLevel);
  const levelRequired = (!isNaN(parsedLevel) && parsedLevel >= 0)
    ? Math.max(0, Math.min(7, Math.floor(parsedLevel)))
    : 0;

  // 7. Construction du payload canonique strict SANS aucun champ interdit
  const result: LessonWriteInput = {
    title,
    sessionType,
    discipline,
    start,
    end,
    maxRiders,
    levelRequired,
  };

  // Description facultative
  if (typeof formData.description === 'string' && formData.description.trim()) {
    result.description = formData.description.trim();
  }

  // instructorId facultatif
  const instId = (formData.instructorId || formData.instructorUid || '').trim();
  if (instId) {
    result.instructorId = instId;
  }

  // arenaId facultatif
  const arena = (formData.arenaId || '').trim();
  if (arena) {
    result.arenaId = arena;
  }

  return result;
}

/**
 * Réhydrate les champs UI du formulaire à partir d'une séance (canonique ou legacy).
 * Convertit les instants UTC en heure civile locale Africa/Casablanca.
 */
export function mapLessonToFormData(lesson: any): Record<string, any> {
  if (!lesson) {
    return {
      id: '',
      title: '',
      description: '',
      sessionType: 'group',
      type: 'group',
      discipline: 'dressage',
      date: '',
      time: '',
      duration: 60,
      capacity: 8,
      maxRiders: 8,
      minLevel: 0,
      levelRequired: 0,
      instructorUid: '',
      instructorId: '',
      arenaId: '',
    };
  }

  const sessionType = mapSessionType(lesson.sessionType || lesson.type || lesson.lessonType);
  const discipline = mapDiscipline(lesson.discipline, lesson.lessonType);

  let date = lesson.date || '';
  let time = lesson.time || '';
  let duration = Number(lesson.duration) || 60;

  if (lesson.start) {
    try {
      const startDate = lesson.start?.toDate ? lesson.start.toDate() : new Date(lesson.start);
      if (!isNaN(startDate.getTime())) {
        const civil = utcToCasablancaCivil(startDate);
        date = civil.date;
        time = civil.time;

        if (lesson.end) {
          const endDate = lesson.end?.toDate ? lesson.end.toDate() : new Date(lesson.end);
          if (!isNaN(endDate.getTime())) {
            duration = Math.max(1, Math.round((endDate.getTime() - startDate.getTime()) / (60 * 1000)));
          }
        }
      }
    } catch {
      // Conservation des valeurs de secours si la date UTC est absente/invalide
    }
  }

  const maxRiders = Number(lesson.maxRiders ?? lesson.capacity) || 8;
  const levelRequired = Number(lesson.levelRequired ?? lesson.minLevel) || 0;
  const instructorId = lesson.instructorId || lesson.instructorUid || '';

  return {
    id: lesson.id || '',
    title: lesson.title || '',
    description: lesson.description || '',
    sessionType,
    type: sessionType,
    discipline,
    date,
    time,
    duration,
    capacity: maxRiders,
    maxRiders,
    minLevel: levelRequired,
    levelRequired,
    instructorUid: instructorId,
    instructorId,
    arenaId: lesson.arenaId || '',
  };
}
