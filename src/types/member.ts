import type { MemberOwnershipStatus } from './ownership';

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
  tutor1Name?: string;
  tutor1Phone?: string;
  tutor1Email?: string;
  tutor2?: { name: string; phone: string; email?: string };
  tutor2Name?: string;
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
