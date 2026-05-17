import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';

export function useProfileUpdate() {
  const { user } = useAuth();

  const handleUpdateProfile = async (data: any) => {
    if (!user) return;
    try {
      const memberRef = doc(db, 'members', user.uid);
      await updateDoc(memberRef, {
        ...data,
        updatedAt: serverTimestamp()
      });
    } catch (e) {
      console.error("Profile update error:", e);
    }
  };

  return { handleUpdateProfile };
}
