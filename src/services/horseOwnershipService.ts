import {
  Firestore,
  doc,
  collection,
  query,
  where,
  getDocs,
  runTransaction,
  serverTimestamp,
  DocumentReference,
} from 'firebase/firestore';
import type { HorseOwnerType, MemberOwnershipStatus } from '../types/ownership';

export interface SaveHorsePayload {
  name: string;
  breed: string;
  status: string;
  ownerType?: HorseOwnerType;
  ownerId?: string | null;
  owner?: string | null;
  [key: string]: any;
}

export interface SaveMemberPayload {
  displayName: string;
  ownedHorses?: string[];
  ownershipStatus?: MemberOwnershipStatus;
  [key: string]: any;
}

/**
 * Calcule de manière déterministe le statut de possession d'un adhérent
 */
export function calculateOwnershipStatus(ownedHorseIds: string[]): MemberOwnershipStatus {
  if (!ownedHorseIds || ownedHorseIds.length === 0) return 'none';
  if (ownedHorseIds.length === 1) return 'one';
  return 'many';
}

/**
 * Service transactionnel pour les relations Membre ↔ Cheval.
 * Garantit l'intégrité, l'atomicité et l'absence d'états orphelins.
 *
 * ============================================================================
 * INVARIANT DE CONCURRENCE OCC (Optimistic Concurrency Control) :
 * Toute mutation de `horses.ownerId` (via saveHorse, reassignHorse, detachHorse,
 * deleteHorse, approveRegistrationRequest) DOIT OBLIGATOIREMENT modifier,
 * dans la même transaction Firestore, le document membre concerné (`members/{memberId}`),
 * notamment ses champs `ownedHorses` et `updatedAt`.
 *
 * La suppression d'un membre (`deleteMember`) dépend impérativement de cet invariant
 * pour détecter un rattachement concurrent :
 * Lorsqu'un administrateur tente de supprimer un membre sans cheval, la transaction
 * Firestore verrouille le document `members/{memberId}`. Si un rattachement concurrent
 * de cheval survient au même moment, la mutation de `horses.ownerId` incrémente /
 * modifie `updatedAt` et `ownedHorses` sur `members/{memberId}`.
 * Le conflit OCC invalide alors la transaction de suppression de l'adhérent,
 * empêchant l'orphelinat du cheval nouvellement rattaché.
 * ============================================================================
 */
export class HorseOwnershipService {
  /**
   * 1. CRÉATION OU MISE À JOUR D'UN CHEVAL AVEC PROPRIÉTAIRE (Atomique)
   */
  static async saveHorse(
    db: Firestore,
    horseId: string | undefined | null,
    payload: SaveHorsePayload,
    prevOwnerId?: string | null
  ): Promise<string> {
    return await runTransaction(db, async (transaction) => {
      const horseRef = horseId
        ? doc(db, 'horses', horseId)
        : doc(collection(db, 'horses'));

      let existingHorseData: any = null;
      if (horseId) {
        const horseSnap = await transaction.get(horseRef);
        if (horseSnap.exists()) {
          existingHorseData = horseSnap.data();
        }
      }

      const effectiveOldOwnerId =
        prevOwnerId !== undefined
          ? prevOwnerId
          : existingHorseData?.ownerId || null;

      const isPrivate = payload.ownerType === 'Private' && !!payload.ownerId;
      const effectiveNewOwnerId = isPrivate ? payload.ownerId! : null;

      // --- LECTURES PRÉALABLES EN TRANSACTION ---
      let oldMemberSnap: any = null;
      let newMemberSnap: any = null;
      let oldMemberRef: DocumentReference | null = null;
      let newMemberRef: DocumentReference | null = null;

      if (effectiveOldOwnerId) {
        oldMemberRef = doc(db, 'members', effectiveOldOwnerId);
        oldMemberSnap = await transaction.get(oldMemberRef);
      }

      if (effectiveNewOwnerId && effectiveNewOwnerId !== effectiveOldOwnerId) {
        newMemberRef = doc(db, 'members', effectiveNewOwnerId);
        newMemberSnap = await transaction.get(newMemberRef);
      }

      // --- ÉCRITURES ATOMIQUES EN TRANSACTION ---
      const horseWriteData = {
        ...payload,
        ownerType: (isPrivate ? 'Private' : 'CES') as HorseOwnerType,
        ownerId: effectiveNewOwnerId,
        owner: isPrivate
          ? payload.owner || newMemberSnap?.data()?.displayName || ''
          : null,
        updatedAt: serverTimestamp(),
        ...(horseId ? {} : { createdAt: serverTimestamp() }),
      };

      transaction.set(horseRef, horseWriteData, { merge: true });

      // Si l'ancien propriétaire a changé, retirer le cheval de son cache
      if (oldMemberRef && oldMemberSnap?.exists() && effectiveOldOwnerId !== effectiveNewOwnerId) {
        const currentOwned: string[] = oldMemberSnap.data()?.ownedHorses || [];
        const nextOwned = currentOwned.filter((id) => id !== horseRef.id);
        transaction.update(oldMemberRef, {
          ownedHorses: nextOwned,
          ownershipStatus: calculateOwnershipStatus(nextOwned),
          updatedAt: serverTimestamp(),
        });
      }

      // Si nouveau propriétaire, ajouter le cheval à son cache
      if (newMemberRef && newMemberSnap?.exists()) {
        const currentOwned: string[] = newMemberSnap.data()?.ownedHorses || [];
        const nextOwned = currentOwned.includes(horseRef.id)
          ? currentOwned
          : [...currentOwned, horseRef.id];
        transaction.update(newMemberRef, {
          ownedHorses: nextOwned,
          ownershipStatus: calculateOwnershipStatus(nextOwned),
          updatedAt: serverTimestamp(),
        });
      }

      return horseRef.id;
    });
  }

  /**
   * 2. CRÉATION OU MISE À JOUR D'UN MEMBRE AVEC SES CHEVAUX (Atomique)
   */
  static async saveMember(
    db: Firestore,
    memberId: string | undefined | null,
    payload: SaveMemberPayload,
    prevOwnedHorses: string[] = []
  ): Promise<string> {
    return await runTransaction(db, async (transaction) => {
      const memberRef = memberId
        ? doc(db, 'members', memberId)
        : doc(collection(db, 'members'));

      const newOwnedHorseIds = payload.ownedHorses || [];
      const horsesToAttach = newOwnedHorseIds;
      const horsesToDetach = prevOwnedHorses.filter((id) => !newOwnedHorseIds.includes(id));

      // --- LECTURES PRÉALABLES EN TRANSACTION ---
      const horseSnapsToAttach = await Promise.all(
        horsesToAttach.map((hId) => transaction.get(doc(db, 'horses', hId)))
      );

      // Vérification d'intégrité : pas de double rattachement silencieux
      for (const snap of horseSnapsToAttach) {
        if (snap.exists()) {
          const horseData = snap.data();
          if (horseData.ownerId && horseData.ownerId !== memberRef.id) {
            throw new Error(
              `Le cheval ${horseData.name || snap.id} est déjà rattaché à un autre propriétaire (${horseData.ownerId}). Effectuez un transfert explicite.`
            );
          }
        }
      }

      // --- ÉCRITURES ATOMIQUES EN TRANSACTION ---
      const memberWriteData = {
        ...payload,
        ownedHorses: newOwnedHorseIds,
        ownershipStatus: calculateOwnershipStatus(newOwnedHorseIds),
        updatedAt: serverTimestamp(),
        ...(memberId ? {} : { createdAt: serverTimestamp() }),
      };

      transaction.set(memberRef, memberWriteData, { merge: true });

      // Attacher les nouveaux chevaux
      for (const hId of horsesToAttach) {
        const hRef = doc(db, 'horses', hId);
        transaction.set(
          hRef,
          {
            ownerId: memberRef.id,
            owner: payload.displayName || '',
            ownerType: 'Private' as HorseOwnerType,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }

      // Détacher les chevaux retirés
      for (const hId of horsesToDetach) {
        const hRef = doc(db, 'horses', hId);
        transaction.set(
          hRef,
          {
            ownerId: null,
            owner: null,
            ownerType: 'CES' as HorseOwnerType,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }

      return memberRef.id;
    });
  }

  /**
   * 3. RÉAFFECTATION / TRANSFERT D'UN CHEVAL ENTRE DEUX MEMBRES (Atomique)
   */
  static async transferHorse(
    db: Firestore,
    horseId: string,
    toMemberId: string,
    toMemberName: string
  ): Promise<void> {
    await runTransaction(db, async (transaction) => {
      const horseRef = doc(db, 'horses', horseId);
      const toMemberRef = doc(db, 'members', toMemberId);

      // --- LECTURES ---
      const horseSnap = await transaction.get(horseRef);
      if (!horseSnap.exists()) {
        throw new Error(`Cheval introuvable: ${horseId}`);
      }

      const toMemberSnap = await transaction.get(toMemberRef);
      if (!toMemberSnap.exists()) {
        throw new Error(`Adhérent cible introuvable: ${toMemberId}`);
      }

      const fromMemberId = horseSnap.data().ownerId;
      let fromMemberSnap: any = null;
      let fromMemberRef: DocumentReference | null = null;
      if (fromMemberId && fromMemberId !== toMemberId) {
        fromMemberRef = doc(db, 'members', fromMemberId);
        fromMemberSnap = await transaction.get(fromMemberRef);
      }

      // --- ÉCRITURES ---
      transaction.update(horseRef, {
        ownerId: toMemberId,
        owner: toMemberName || toMemberSnap.data()?.displayName || '',
        ownerType: 'Private' as HorseOwnerType,
        updatedAt: serverTimestamp(),
      });

      if (fromMemberRef && fromMemberSnap?.exists()) {
        const currentOwned: string[] = fromMemberSnap.data()?.ownedHorses || [];
        const nextOwned = currentOwned.filter((id) => id !== horseId);
        transaction.update(fromMemberRef, {
          ownedHorses: nextOwned,
          ownershipStatus: calculateOwnershipStatus(nextOwned),
          updatedAt: serverTimestamp(),
        });
      }

      const targetOwned: string[] = toMemberSnap.data()?.ownedHorses || [];
      const nextTargetOwned = targetOwned.includes(horseId)
        ? targetOwned
        : [...targetOwned, horseId];

      transaction.update(toMemberRef, {
        ownedHorses: nextTargetOwned,
        ownershipStatus: calculateOwnershipStatus(nextTargetOwned),
        updatedAt: serverTimestamp(),
      });
    });
  }

  /**
   * 4. RETRAIT / DÉTACHEMENT D'UN CHEVAL (Retour cavalerie CES) (Atomique)
   */
  static async detachHorse(db: Firestore, horseId: string): Promise<void> {
    await runTransaction(db, async (transaction) => {
      const horseRef = doc(db, 'horses', horseId);
      const horseSnap = await transaction.get(horseRef);
      if (!horseSnap.exists()) return;

      const ownerId = horseSnap.data().ownerId;
      let memberSnap: any = null;
      let memberRef: DocumentReference | null = null;

      if (ownerId) {
        memberRef = doc(db, 'members', ownerId);
        memberSnap = await transaction.get(memberRef);
      }

      transaction.update(horseRef, {
        ownerId: null,
        owner: null,
        ownerType: 'CES' as HorseOwnerType,
        updatedAt: serverTimestamp(),
      });

      if (memberRef && memberSnap?.exists()) {
        const currentOwned: string[] = memberSnap.data()?.ownedHorses || [];
        const nextOwned = currentOwned.filter((id) => id !== horseId);
        transaction.update(memberRef, {
          ownedHorses: nextOwned,
          ownershipStatus: calculateOwnershipStatus(nextOwned),
          updatedAt: serverTimestamp(),
        });
      }
    });
  }

  /**
   * 5. SUPPRESSION D'UN CHEVAL AVEC PURGE DU CACHE PROPRIÉTAIRE (Atomique)
   */
  static async deleteHorse(db: Firestore, horseId: string): Promise<void> {
    await runTransaction(db, async (transaction) => {
      const horseRef = doc(db, 'horses', horseId);
      const horseSnap = await transaction.get(horseRef);
      if (!horseSnap.exists()) return;

      const ownerId = horseSnap.data().ownerId;
      let memberSnap: any = null;
      let memberRef: DocumentReference | null = null;

      if (ownerId) {
        memberRef = doc(db, 'members', ownerId);
        memberSnap = await transaction.get(memberRef);
      }

      transaction.delete(horseRef);

      if (memberRef && memberSnap?.exists()) {
        const currentOwned: string[] = memberSnap.data()?.ownedHorses || [];
        const nextOwned = currentOwned.filter((id) => id !== horseId);
        transaction.update(memberRef, {
          ownedHorses: nextOwned,
          ownershipStatus: calculateOwnershipStatus(nextOwned),
          updatedAt: serverTimestamp(),
        });
      }
    });
  }

  /**
   * 6. SUPPRESSION D'UN MEMBRE (Sécurisée avec interdiction si chevaux rattachés)
   * Par défaut, la suppression d'un membre avec des chevaux rattachés est FORMELLEMENT INTERDITE.
   * L'administrateur doit obligatoirement transférer ou détacher chaque cheval au préalable.
   *
   * Contrôle obligatoire sur la SOURCE DE VÉRITÉ : horses.ownerId == memberId
   * Rejette la suppression même si member.ownedHorses est vide ou désynchronisé.
   *
   * GARANTIE DE CONCURRENCE OCC :
   * La suppression dépend directement de l'invariant OCC : toute modification de horses.ownerId
   * écrit obligatoirement dans members/{memberId} (ownedHorses + updatedAt).
   * Si un rattachement concurrent intervient après la lecture de horses mais avant le commit
   * de suppression, le conflit OCC sur members/{memberId} fait échouer la transaction de
   * suppression, prévenant toute incohérence.
   */
  static async deleteMember(
    db: Firestore,
    memberId: string,
    attachedHorseIdsCheck: string[] = []
  ): Promise<void> {
    // 1. CONTRÔLE SUR LA SOURCE DE VÉRITÉ : collection horses
    const horsesQuery = query(collection(db, 'horses'), where('ownerId', '==', memberId));
    const horsesSnap = await getDocs(horsesQuery);

    if (!horsesSnap.empty) {
      throw new Error(
        `Suppression impossible : l'adhérent possède encore ${horsesSnap.size} équidé(s) rattaché(s) dans la cavalerie (source de vérité). Veuillez d'abord transférer ou détacher chaque cheval.`
      );
    }

    // 2. CONTRÔLE TRANSACTIONNEL DE LA PROJECTION MEMBRE ET SUPPRESSION
    await runTransaction(db, async (transaction) => {
      const memberRef = doc(db, 'members', memberId);
      const memberSnap = await transaction.get(memberRef);
      if (!memberSnap.exists()) return;

      const ownedHorseIds: string[] = memberSnap.data()?.ownedHorses || [];
      const allAttachedIds = Array.from(new Set([...ownedHorseIds, ...attachedHorseIdsCheck]));

      if (allAttachedIds.length > 0) {
        throw new Error(
          `Suppression impossible : l'adhérent possède encore ${allAttachedIds.length} équidé(s) rattaché(s) dans sa fiche membre. Veuillez d'abord transférer ou détacher chaque cheval.`
        );
      }

      transaction.delete(memberRef);
    });
  }

  // Alias rétrocompatible
  static async deleteMemberWithHorses(db: Firestore, memberId: string): Promise<void> {
    return this.deleteMember(db, memberId);
  }

  /**
   * 7. APPROBATION D'UNE DEMANDE DE RATTACHEMENT CLIENT (Atomique)
   * Met à jour dans la même transaction :
   * - horse (création)
   * - member.ownedHorses
   * - ownershipStatus
   * - horse_registration_requests.status = 'approved'
   * - approvedBy
   * - approvedAt
   * - approvedHorseId
   *
   * IMPORTANT : Le nom final du propriétaire (horse.owner) est OBLIGATOIREMENT
   * extrait du document réel members/{memberUid}, JAMAIS de reqData.memberName !
   */
  static async approveRegistrationRequest(
    db: Firestore,
    requestId: string,
    adminUid: string,
    additionalHorseData: Partial<SaveHorsePayload> = {}
  ): Promise<{ horseId: string }> {
    return await runTransaction(db, async (transaction) => {
      const requestRef = doc(db, 'horse_registration_requests', requestId);
      const requestSnap = await transaction.get(requestRef);
      if (!requestSnap.exists()) {
        throw new Error(`Demande de rattachement introuvable : ${requestId}`);
      }

      const reqData = requestSnap.data();
      if (reqData.status !== 'pending_review') {
        throw new Error(
          `Impossible d'approuver une demande dont le statut est : ${reqData.status}`
        );
      }

      const memberRef = doc(db, 'members', reqData.memberUid);
      const memberSnap = await transaction.get(memberRef);
      if (!memberSnap.exists()) {
        throw new Error(`Adhérent demandeur introuvable : ${reqData.memberUid}`);
      }

      const memberData = memberSnap.data();
      // Le nom provient STRICTEMENT du membre réel relu en transaction
      const realOwnerName =
        memberData.displayName ||
        `${memberData.firstName || ''} ${memberData.lastName || ''}`.trim() ||
        'Adhérent';

      let horseRef: any;
      try {
        horseRef = doc(collection(db, 'horses'));
      } catch {
        horseRef = doc(db, 'horses', `horse_${Date.now()}`);
      }
      if (!horseRef || !horseRef.id || horseRef.id.includes('undefined')) {
        horseRef = doc(db, 'horses', `horse_${Date.now()}`);
      }

      // 1. Création de la fiche cheval
      const horseWriteData = {
        name: reqData.horseName,
        breed: reqData.breed,
        birthDate: reqData.birthDate || null,
        sex: reqData.sex || null,
        microchip: reqData.microchip || null,
        passportNumber: reqData.passportNumber || null,
        ownerType: 'Private' as HorseOwnerType,
        ownerId: reqData.memberUid,
        owner: realOwnerName, // Issu de members/{memberUid}, JAMAIS reqData.memberName !
        status: 'Active',
        pensionType: reqData.pensionType || 'standard',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        ...additionalHorseData,
      };
      transaction.set(horseRef, horseWriteData, { merge: true });

      // 2. Mise à jour du membre
      const currentOwned: string[] = memberSnap.data()?.ownedHorses || [];
      const nextOwned = currentOwned.includes(horseRef.id)
        ? currentOwned
        : [...currentOwned, horseRef.id];

      transaction.update(memberRef, {
        ownedHorses: nextOwned,
        ownershipStatus: calculateOwnershipStatus(nextOwned),
        updatedAt: serverTimestamp(),
      });

      // 3. Mise à jour de la demande de rattachement
      transaction.update(requestRef, {
        status: 'approved',
        approvedBy: adminUid,
        approvedAt: serverTimestamp(),
        approvedHorseId: horseRef.id,
        updatedAt: serverTimestamp(),
      });

      return { horseId: horseRef.id };
    });
  }
}
