import type { HorseOwnerType } from './ownership';

export interface Horse {
  id: string;
  uid?: string;
  name: string;
  breed: string;
  status: 'Active' | 'Resting' | 'Injured' | 'Retired';
  level: string;
  imageUrl?: string;
  portraitUrl?: string;
  birthDate?: string;
  sex?: 'M' | 'F' | 'G';
  height?: number;
  coatColor?: string;
  ownerType?: HorseOwnerType;
  owner?: string | null;
  ownerId?: string | null;
  usage?: string;
  healthStatus?: 'healthy' | 'treatment' | 'critical' | string;
  notes?: string;
  tags?: string;
  sire?: string;
  dam?: string;
  microchip?: string;
  passportNumber?: string;
  lastHealthCheck?: any;
  lastHoofCare?: any;
  nextVaccine?: any;
  nextDeworming?: any;
  updatedAt?: any;
  createdAt?: any;
  archived?: boolean;
  progress?: number;
  sessionsNum?: number;
  totalTime?: number;
  lastCheck?: any;
  nextCheck?: any;
  skillDressage?: number;
  skillObstacle?: number;
  skillLonge?: number;
  skillComportement?: number;
  temperamentTraits?: string[];
  criticalNotes?: string;
  healthNotes?: string;
  feedMorning?: string;
  feedMidday?: string;
  feedEvening?: string;
  feedSupplements?: string;
  feedNotes?: string;
}

export type HealthRecordType = 'vaccine' | 'deworming' | 'vet' | 'osteo' | 'dentist' | 'treatment' | 'other';

export interface HorseHealthRecord {
  id: string;
  horseId: string;
  date: any;
  type: HealthRecordType;
  title: string;
  description?: string;
  practitioner?: string;
  cost?: number;
  nextDueDate?: any;
  attachments?: string[];
  createdBy: string;
  createdAt: any;
}

export interface HorseHoofCare {
  id: string;
  horseId: string;
  date: any;
  type: 'shoeing' | 'trimming' | 'treatment';
  farrier: string;
  technician?: string;
  notes?: string;
  nextDueDate: any;
  createdBy: string;
  createdAt: any;
}

export interface HorseFeedingPlan {
  id: string;
  horseId: string;
  morning?: string;
  midday?: string;
  evening?: string;
  supplements?: string;
  waterCheck?: boolean;
  notes?: string;
  updatedBy: string;
  updatedAt: any;
}

export interface HorseTrainingSession {
  id: string;
  horseId: string;
  date: any;
  type: 'dressage' | 'longe' | 'jumping' | 'walk' | 'other';
  intensity: 'low' | 'medium' | 'high';
  duration: number;
  trainerId: string;
  riderId?: string;
  lessonId?: string;
  notes?: string;
  progress?: number;
  createdBy: string;
  createdAt: any;
}

export interface HorseSkillAssessment {
  id: string;
  horseId: string;
  date: any;
  type?: string;
  skills: {
    dressage: number;
    jumping: number;
    crossCountry: number;
    reliability: number;
    temperament: number;
  };
  assessedBy: string;
  notes?: string;
}

export interface HorseBehaviorNote {
  id: string;
  horseId: string;
  date: any;
  type: 'general' | 'incident' | 'improvement' | 'warning' | 'positive';
  note: string;
  content?: string;
  createdBy: string;
}

export interface HorseCareTask {
  id: string;
  horseId: string;
  title: string;
  description?: string;
  dueDate: any;
  status: 'pending' | 'completed' | 'skipped';
  assignedTo?: string;
  completedAt?: any;
  completedBy?: string;
  type: 'maintenance' | 'grooming' | 'equipment';
}

export interface HorseAlert {
  id: string;
  horseId: string;
  type: 'health' | 'hoof' | 'feeding' | 'task' | 'other';
  severity: 'low' | 'medium' | 'high';
  title: string;
  description?: string;
  dueDate?: any;
  isDismissed: boolean;
  relatedDocId?: string;
}

export interface HorseDocument {
  id: string;
  horseId: string;
  title: string;
  category: 'identity' | 'health' | 'contract' | 'other';
  fileUrl: string;
  fileType: string;
  uploadedAt: any;
  uploadedBy: string;
}

export type HorseEventType =
  | 'health_record_created'
  | 'hoof_care_recorded'
  | 'training_session_recorded'
  | 'skill_assessed'
  | 'behavior_noted'
  | 'care_task_completed'
  | 'document_uploaded'
  | 'feeding_plan_updated'
  | 'alert_generated'
  | 'horse_status_changed';

export interface HorseEvent {
  id: string;
  horseId: string;
  type: HorseEventType;
  date: any;
  summary: string;
  details?: string;
  severity?: 'info' | 'warning' | 'alert';
  authorId: string;
  authorName: string;
  relatedDocId?: string;
  timestamp?: any;
  title?: string;
  description?: string;
  triggeredBy?: string;
}
