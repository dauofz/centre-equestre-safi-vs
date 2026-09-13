export interface Lesson {
  id: string;
  title: string;
  description: string;
  lessonType: 'Dressage' | 'Jumping' | 'Cross' | 'Walk' | 'Theory';
  start: Date;
  end: Date;
  maxRiders: number;
  riderIds: string[];
  levelRequired: number;
  instructorId?: string;
  instructorName?: string;
}

export interface Booking {
  id: string;
  lessonId: string;
  riderId: string;
  horseId?: string;
  status: 'confirmed' | 'cancelled' | 'waitlist';
}
