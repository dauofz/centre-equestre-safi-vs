import { Discipline, LessonRecord, LessonStatus, LessonView, SessionType } from '../../types/planning';
import { casablancaCivilToUTC } from './timezone';

const VALID_SESSION_TYPES: Set<SessionType> = new Set(['group', 'private', 'event', 'stage']);
const VALID_DISCIPLINES: Set<Discipline> = new Set([
  'dressage',
  'cso',
  'cross',
  'voltige',
  'baby_poney',
  'promenade',
  'theory'
]);
const VALID_STATUSES: Set<LessonStatus> = new Set(['scheduled', 'cancelled']);

function toDateSafe(val: unknown): Date | null {
  if (!val) return null;
  if (typeof val === 'object' && val !== null && 'toDate' in val && typeof (val as { toDate: () => unknown }).toDate === 'function') {
    const d = (val as { toDate: () => unknown }).toDate();
    if (d instanceof Date && !isNaN(d.getTime())) return d;
  }
  if (val instanceof Date && !isNaN(val.getTime())) return val;
  if (typeof val === 'string' || typeof val === 'number') {
    const d = new Date(val);
    if (!isNaN(d.getTime())) return d;
  }
  return null;
}

function mapLegacyDiscipline(rawDiscipline: unknown, rawLessonType: unknown): Discipline {
  if (typeof rawDiscipline === 'string' && VALID_DISCIPLINES.has(rawDiscipline.toLowerCase() as Discipline)) {
    return rawDiscipline.toLowerCase() as Discipline;
  }

  const str = String(rawLessonType || rawDiscipline || '').toLowerCase().trim();
  if (str.includes('jump') || str.includes('cso') || str.includes('obstacle')) return 'cso';
  if (str.includes('dressage')) return 'dressage';
  if (str.includes('cross')) return 'cross';
  if (str.includes('voltige')) return 'voltige';
  if (str.includes('baby') || str.includes('poney')) return 'baby_poney';
  if (str.includes('promenade') || str.includes('walk') || str.includes('balade')) return 'promenade';
  if (str.includes('theor')) return 'theory';

  return 'dressage';
}

function mapLegacySessionType(rawSessionType: unknown, rawType: unknown): SessionType {
  if (typeof rawSessionType === 'string' && VALID_SESSION_TYPES.has(rawSessionType.toLowerCase() as SessionType)) {
    return rawSessionType.toLowerCase() as SessionType;
  }

  const str = String(rawType || '').toLowerCase().trim();
  if (str === 'private' || str.includes('particulier')) return 'private';
  if (str === 'event' || str.includes('evenement')) return 'event';
  if (str === 'stage') return 'stage';
  return 'group';
}

function mapLegacyStatus(rawStatus: unknown): LessonStatus {
  if (typeof rawStatus === 'string') {
    const lower = rawStatus.toLowerCase();
    if (VALID_STATUSES.has(lower as LessonStatus)) {
      return lower as LessonStatus;
    }
  }
  return 'scheduled';
}

function disciplineToLegacyLessonType(discipline: Discipline): string {
  switch (discipline) {
    case 'cso':
      return 'Jumping';
    case 'dressage':
      return 'Dressage';
    case 'cross':
      return 'Cross';
    case 'promenade':
      return 'Walk';
    case 'theory':
      return 'Theory';
    case 'baby_poney':
      return 'Baby Poney';
    case 'voltige':
      return 'Voltige';
    default:
      return 'Dressage';
  }
}

/**
 * Normalise un document Firestore brut (legacy ou canonique) vers le contrat strict LessonView.
 * Garanti 100% défensif, sans crash et sans any.
 */
export function normalizeLesson(raw: unknown, id: string): LessonView {
  const r = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;

  const title = typeof r.title === 'string' && r.title.trim() ? r.title.trim() : 'Séance';
  const description = typeof r.description === 'string' ? r.description : undefined;
  const sessionType = mapLegacySessionType(r.sessionType, r.type);
  const discipline = mapLegacyDiscipline(r.discipline, r.lessonType);
  const status = mapLegacyStatus(r.status);
  const cancellationReason = status === 'cancelled' && typeof r.cancellationReason === 'string'
    ? r.cancellationReason.trim()
    : undefined;

  // Calcul start
  let start = toDateSafe(r.start);
  if (!start && typeof r.date === 'string' && typeof r.time === 'string') {
    try {
      start = casablancaCivilToUTC(r.date, r.time);
    } catch {
      start = new Date();
    }
  }
  if (!start) {
    start = new Date();
  }

  // Calcul end
  let end = toDateSafe(r.end);
  if (!end) {
    const durationMin = typeof r.duration === 'number' && r.duration > 0 ? r.duration : 60;
    end = new Date(start.getTime() + durationMin * 60000);
  }
  if (end.getTime() <= start.getTime()) {
    end = new Date(start.getTime() + 60 * 60000);
  }

  // Capacité
  const maxRiders = typeof r.maxRiders === 'number' && r.maxRiders > 0
    ? Math.floor(r.maxRiders)
    : typeof r.capacity === 'number' && r.capacity > 0
      ? Math.floor(r.capacity)
      : 8;

  // Inscrits
  const riderIds = Array.isArray(r.riderIds)
    ? r.riderIds.filter((item): item is string => typeof item === 'string')
    : [];

  // Niveau
  const rawLevel = typeof r.levelRequired === 'number'
    ? r.levelRequired
    : typeof r.minLevel === 'number'
      ? r.minLevel
      : typeof r.level === 'number'
        ? r.level
        : 0;
  const levelRequired = Math.max(0, Math.min(7, Math.floor(rawLevel)));

  // Moniteur
  const instructorId = typeof r.instructorId === 'string'
    ? r.instructorId
    : typeof r.instructorUid === 'string'
      ? r.instructorUid
      : undefined;

  const arenaId = typeof r.arenaId === 'string' ? r.arenaId : undefined;
  const instructorName = typeof r.instructorName === 'string' ? r.instructorName : undefined;
  const createdAt = toDateSafe(r.createdAt) || undefined;
  const updatedAt = toDateSafe(r.updatedAt) || undefined;

  return {
    id,
    title,
    description,
    sessionType,
    discipline,
    status,
    start,
    end,
    maxRiders,
    riderIds,
    levelRequired,
    instructorId,
    arenaId,
    cancellationReason,
    createdAt,
    updatedAt,
    // Champs de compatibilité ascendante pour les composants UI non encore migrés
    lessonType: typeof r.lessonType === 'string' ? r.lessonType : disciplineToLegacyLessonType(discipline),
    capacity: maxRiders,
    level: levelRequired,
    instructorName
  };
}

/**
 * Adaptateur officiel LessonRecord (Firestore UTC sans id) -> LessonView (normalisée UI).
 * Reçoit id séparément depuis le chemin de document Firestore.
 */
export function recordToView(id: string, record: LessonRecord): LessonView {
  return normalizeLesson(record, id);
}
