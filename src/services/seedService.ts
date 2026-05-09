import { collection, addDoc, getDocs, query, limit, serverTimestamp, doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const seedHorseTrackingData = async () => {
  // 1. Get some horses first
  const horsesSnapshot = await getDocs(query(collection(db, 'horses'), limit(3)));
  if (horsesSnapshot.empty) {
    console.log('No horses found to seed tracking data. Please create horses first.');
    return;
  }

  const horseIds = horsesSnapshot.docs.map(d => d.id);

  const now = new Date();
  
  for (const horseId of horseIds) {
    // Add health record
    await addDoc(collection(db, 'horse_health_records'), {
      horseId,
      date: serverTimestamp(),
      type: 'vaccine',
      title: 'Vaccin annuel (Grippe/Tétanos)',
      practitioner: 'Dr. Martin',
      nextDueDate: new Date(now.getFullYear() + 1, now.getMonth(), now.getDate()),
      createdBy: 'system',
      createdAt: serverTimestamp()
    });

    // Add hoof care
    await addDoc(collection(db, 'horse_hoof_care'), {
      horseId,
      date: serverTimestamp(),
      type: 'shoeing',
      farrier: 'Jean Maréchal',
      nextDueDate: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000), // +45 days
      createdBy: 'system',
      createdAt: serverTimestamp()
    });

    // Add feeding plan
    const feedingRef = collection(db, 'horse_feeding_plans');
    await addDoc(feedingRef, {
      horseId,
      morning: '2L Granulés + Foin',
      midday: 'Foin',
      evening: '2L Granulés + Pomme',
      supplements: 'Electrolytes en été',
      updatedBy: 'system',
      updatedAt: serverTimestamp()
    });

    // Add some alerts
    await addDoc(collection(db, 'horse_alerts'), {
      horseId,
      type: 'health',
      severity: 'medium',
      title: 'Rappel Vaccin Proche',
      description: 'Le vaccin annuel arrive à échéance dans 15 jours.',
      dueDate: new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000),
      isDismissed: false
    });

    // Update horse meta
    await updateDoc(doc(db, 'horses', horseId), {
      lastHealthCheck: serverTimestamp(),
      lastHoofCare: serverTimestamp(),
      updatedAt: serverTimestamp()
    });

    // Add events
    await addDoc(collection(db, 'horse_events'), {
      horseId,
      type: 'horse_status_changed',
      date: serverTimestamp(),
      summary: 'Dossier de suivi activé',
      authorId: 'system',
      authorName: 'System'
    });
  }

  console.log('Seed tracking data completed for', horseIds.length, 'horses.');
};
