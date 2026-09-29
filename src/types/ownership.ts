/**
 * Types canoniques pour la gestion de la propriété Membre ↔ Cheval
 * Source de vérité : horses/{horseId}.ownerId
 * Projection : members/{memberId}.ownedHorses (IDs uniquement)
 */

export type HorseOwnerType = 'CES' | 'Private';

export type MemberOwnershipStatus = 'none' | 'one' | 'many';

export interface HorseOwnershipRef {
  ownerType: HorseOwnerType;
  ownerId: string | null;
  owner: string | null;
}

export interface HorseRegistrationRequest {
  id: string;
  memberUid: string;
  memberName: string;
  memberEmail?: string;
  memberPhone?: string;
  horseName: string;
  breed: string;
  birthDate?: string;
  sex?: 'M' | 'F' | 'G';
  microchip?: string;
  passportNumber?: string;
  pensionType?: string;
  notes?: string;
  status: 'pending_review' | 'approved' | 'rejected';
  rejectionReason?: string;
  reviewedBy?: string;
  reviewedAt?: any;
  createdAt: any;
  updatedAt?: any;
}
