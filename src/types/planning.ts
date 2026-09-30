import { Timestamp } from 'firebase/firestore';

export type SessionType = 'group' | 'private' | 'event' | 'stage';

export type Discipline = 
  | 'dressage' 
  | 'cso' 
  | 'cross' 
  | 'voltige' 
  | 'baby_poney' 
  | 'promenade' 
  | 'theory';

export type LessonStatus = 'scheduled' | 'cancelled';

/**
 * Contrat unique de représentation civile dans le fuseau Africa/Casablanca.
 * Exclut tout format hybride dateStr/timeStr.
 */
export interface CasablancaCivilTime {
  date: string; // 'YYYY-MM-DD'
  time: string; // 'HH:mm'
}

/**
 * 1. Représentation Firestore persistée en base (UTC)
 * - Sans le champ 'id' (qui est l'identifiant du document dans la collection).
 */
export interface LessonRecord {
  title: string;
  description?: string;
  sessionType: SessionType;
  discipline: Discipline;
  status: LessonStatus;
  start: Timestamp;
  end: Timestamp;
  maxRiders: number;
  riderIds: string[];
  levelRequired: number;
  instructorId?: string;
  arenaId?: string;
  cancellationReason?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

/**
 * 2. Représentation UI normalisée consommée par les composants
 */
export interface LessonView {
  id: string;
  title: string;
  description?: string;
  sessionType: SessionType;
  discipline: Discipline;
  status: LessonStatus;
  start: Date;
  end: Date;
  maxRiders: number;
  riderIds: string[];
  levelRequired: number;
  instructorId?: string;
  arenaId?: string;
  cancellationReason?: string;
  createdAt?: Date;
  updatedAt?: Date;
  /**
   * Champs transitoires de rétrocompatibilité (lecture/UI uniquement) :
   * - Strictement réservés à la lecture par les composants legacy existants.
   * - Aucune écriture future ne doit utiliser ces champs.
   * - Suppression prévue après migration complète des composants consommateurs vers le modèle canonique.
   */
  lessonType?: string;
  capacity?: number;
  level?: number;
  instructorName?: string;
}

/**
 * Alias de compatibilité
 */
export type Lesson = LessonView;

export interface Booking {
  id: string;
  lessonId: string;
  riderId: string;
  horseId?: string;
  status: 'confirmed' | 'cancelled' | 'waitlist';
}

/**
 * 3. Contrat d'écriture canonique d'une séance (P1B)
 * - Dates JavaScript absolues (déjà résolues en UTC)
 * - Exclut rigoureusement status, riderIds, id, createdAt, updatedAt et tout champ legacy
 */
export interface LessonWriteInput {
  title: string;
  description?: string;
  sessionType: SessionType;
  discipline: Discipline;
  start: Date;
  end: Date;
  maxRiders: number;
  levelRequired: number;
  instructorId?: string;
  arenaId?: string;
}

