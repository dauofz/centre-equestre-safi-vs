import { User } from 'firebase/auth';
export * from './ownership';
import type { HorseOwnerType, MemberOwnershipStatus } from './ownership';

export interface Member {
  uid: string;
  displayName: string;
  email: string;
  roles: string[];
  status: 'pending' | 'active' | 'suspended' | 'inactive';
  phoneNumber?: string;
  galop?: number | string;
  birthDate?: string;
  isMinor?: boolean;
  riderObjective?: string;
  tutor1?: { name: string; phone: string; email?: string };
  tutor1Name?: string; // Compatibility
  tutor1Phone?: string; // Compatibility
  tutor1Email?: string; // Compatibility
  tutor2?: { name: string; phone: string; email?: string };
  tutor2Name?: string; // Compatibility
  isUnpaid?: boolean;
  rgpdConsent?: boolean;
  ownedHorses?: string[];
  ownershipStatus?: MemberOwnershipStatus;
  modules?: string[];
  preferredLanguage?: string;
  address?: string;
  postalCode?: string;
  city?: string;
  country?: string;
  discipline?: string;
  childrenUids?: string[];
  parentUid?: string;
  lastRecoveryAction?: {
    method: 'whatsapp' | 'email';
    date: any;
    performedBy: string;
  };
  createdAt?: any;
  updatedAt?: any;
}

export interface Horse {
  id: string;
  uid?: string; // some components use uid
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
  // Additional properties found in errors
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
  technician?: string; // Compatibility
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
  type?: string; // Found in error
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
  content?: string; // Found in error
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
  // Found in errors
  timestamp?: any;
  title?: string;
  description?: string;
  triggeredBy?: string;
}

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

export interface ClubSettings {
  appName?: string;
  latitude: string;
  longitude: string;
  address: string;
  currencySymbol?: string;
  whatsappNumber?: string;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface StockItem {
  id: string;
  name: string;
  quantity: number;
  threshold: number;
  unit: string;
  category?: string;
  archived?: boolean;
  status?: string;
}

export interface VitrineConfig {
  heroImage: string;
  heroTitle: string;
  heroSlogan: string;
  heroDesc: string;
  whatsappNumber: string;
  currencySymbol: string;
  currencyCode: string;
  videoHero?: string;
  videoHeroUrl?: string;
  videoHeroType?: 'upload' | 'url';
  videoGallery?: string;
  pricing: any[];
  [key: string]: any;
}

export type TransactionType = 'invoice' | 'payment' | 'expense' | 'quote' | 'credit_note';
export type InvoiceCategory = 'pension' | 'lesson' | 'stage' | 'care' | 'shop' | 'other';
export type ExpenseCategory = 'feed' | 'equipment' | 'vet' | 'pharmacy' | 'structure' | 'other';

export type TransactionStatus = 'draft' | 'pending' | 'paid' | 'partial' | 'overdue' | 'cancelled' | 'unpaid' | 'refunded';

export interface TransactionLine {
  id: string;
  designation: string;
  quantity: number;
  unitPrice: number;
  tvaRate: number;
  total: number;
}

export type PaymentMode = 'cash' | 'transfer' | 'cheque' | 'card' | 'wahabi' | 'rider_account';

export interface TransactionData {
  id?: string;
  uid?: string;
  orderNumber?: number;
  date?: any;
  userId?: string;
  memberUid?: string;
  amount?: number;
  totalTTC: number;
  totalTVA?: number;
  amountPaid?: number;
  status: TransactionStatus;
  type: TransactionType;
  title?: string;
  description?: string;
  paymentMethod?: PaymentMode;
  lines?: TransactionLine[];
  createdAt?: any;
  updatedAt?: any;
  immediatePayment?: boolean;
  category?: string;
  attachmentName?: string;
  attachmentSize?: number;
  attachmentType?: string;
  // Found in errors
  isCompany?: boolean;
  companyCountry?: string;
  companyType?: string;
  companyName?: string;
  supplier?: string;
  isWhatsapp?: boolean;
  phone?: string;
  landline?: string;
  companyWhatsapp?: boolean;
  streetNumber?: string;
  streetName?: string;
  postalCode?: string;
  city?: string;
  taxId?: string;
  companyStreetNumber?: string;
  companyStreetName?: string;
  companyPostalCode?: string;
  companyCity?: string;
  companyEmail?: string;
  companyBank?: string;
  companyIban?: string;
  horseId?: string;
  period?: any;
  issueDate?: any;
  dueDate?: any;
  payment?: any;
  notes?: string;
  attachmentUrl?: string;
  linkedInvoiceId?: string;
  relatedTransactionId?: string;
}

export interface MemberDocument {
  id: string;
  memberId: string;
  title: string;
  category: 'assurance' | 'sante' | 'licence' | 'other';
  status: 'valid' | 'expired' | 'pending';
  expiry?: any;
  fileUrl: string;
  fileType?: string;
  size?: string;
  uploadedAt: any;
  updatedAt?: any;
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}
