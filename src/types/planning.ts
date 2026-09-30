export type SessionType = 'group' | 'private' | 'event' | 'stage';

export type Discipline =
  | 'dressage'
  | 'cso'
  | 'cross'
  | 'voltige'
  | 'baby_poney'
  | 'promenade'
  | 'theory';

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

export interface Lesson {
  id: string;
  title: string;
  description?: string;
  lessonType?: 'Dressage' | 'Jumping' | 'Cross' | 'Walk' | 'Theory'; // compatibilité legacy
  sessionType?: SessionType;
  discipline?: Discipline;
  start: Date;
  end: Date;
  maxRiders: number;
  riderIds: string[];
  levelRequired: number;
  instructorId?: string;
  instructorName?: string;
  arenaId?: string;
  status?: 'scheduled' | 'cancelled';
  cancellationReason?: string;
}

export interface Booking {
  id: string;
  lessonId: string;
  riderId: string;
  horseId?: string;
  status: 'confirmed' | 'cancelled' | 'waitlist';
}
