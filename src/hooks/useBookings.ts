import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { COLLECTIONS } from '../constants/firestore';

export function useBookings(onRequireLogin: () => void) {
  const { user } = useAuth();
  const { showNotification } = useNotifications();

  const handleBooking = async (lessonId: string) => {
    if (!user) {
      onRequireLogin();
      return;
    }
    try {
      const lessonRef = doc(db, COLLECTIONS.LESSONS, lessonId);
      await updateDoc(lessonRef, {
        riderIds: arrayUnion(user.uid)
      });
      showNotification({ message: 'Réservation confirmée' });
    } catch (e) {
      console.error("Booking error:", e);
      showNotification({ message: 'Erreur lors de la réservation', type: 'error' });
    }
  };

  const handleCancelBooking = async (lessonId: string) => {
    if (!user) return;
    try {
      const lessonRef = doc(db, COLLECTIONS.LESSONS, lessonId);
      await updateDoc(lessonRef, {
        riderIds: arrayRemove(user.uid)
      });
      showNotification({ message: 'Réservation annulée' });
    } catch (e) {
      console.error("Cancel booking error:", e);
      showNotification({ message: 'Erreur lors de l\'annulation', type: 'error' });
    }
  };

  return { handleBooking, handleCancelBooking };
}
