import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { COLLECTIONS } from '../constants/firestore';

export function useProfileUpdate() {
  const { user } = useAuth();

  const handleUpdateProfile = async (data: any) => {
    if (!user) return;
    try {
      const memberRef = doc(db, COLLECTIONS.MEMBERS, user.uid);
      const {
        role,
        roles,
        status,
        isUnpaid,
        ownedHorses,
        ownershipStatus,
        ...safeData
      } = data || {};
      await updateDoc(memberRef, {
        ...safeData,
        updatedAt: serverTimestamp()
      });
    } catch (e) {
      console.error("Profile update error:", e);
    }
  };

  return { handleUpdateProfile };
}
