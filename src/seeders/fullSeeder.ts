import { collection, addDoc, getDocs, query, limit, serverTimestamp, doc, setDoc, Timestamp, writeBatch, where } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { seedHorses } from './horseSeeder';

const SEED_MEMBERS = [
  { 
    displayName: "Ahmed Benani", 
    email: "ahmed.benani@example.com", 
    phoneNumber: "+212611223344", 
    roles: ["instructor"], 
    status: "active", 
    galop: 7, 
    birthDate: "1985-06-15",
    address: "Résidence Al Mohammadi, Safi",
    cin: "G123456",
    licenseNumber: "LIC-2024-001",
    modules: ["dashboard", "members", "horses", "planning", "stocks", "comm"],
    preferredLanguage: "fr",
    insuranceNumber: "INS-9988-77",
    joinDate: "2023-01-01",
    gender: "male",
    emergencyContact: "Yasmine Benani (+212600000000)",
    createdAt: serverTimestamp() 
  },
  { 
    displayName: "Sara Mansouri", 
    email: "sara.m@example.com", 
    phoneNumber: "+212655667788", 
    roles: ["rider"], 
    status: "active", 
    galop: 4, 
    isUnpaid: true, 
    type: "adult",
    birthDate: "1998-11-22",
    address: "Quartier Plateau, Safi",
    cin: "G654321",
    licenseNumber: "LIC-2024-055",
    level: "Club 2",
    preferredDays: ["Wednesday", "Saturday"],
    medicalNotes: "Asthme léger",
    createdAt: serverTimestamp() 
  },
  { 
    displayName: "Karim Tazi", 
    email: "karim.tazi@example.com", 
    phoneNumber: "+212699001122", 
    roles: ["rider"], 
    status: "active", 
    galop: 2, 
    type: "minor",
    birthDate: "2012-03-10",
    address: "Avenue Moulay Youssef, Safi",
    tutorName: "Mohamed Tazi",
    tutorPhone: "+212611002233",
    tutorEmail: "m.tazi@example.com",
    tutor1: { name: "Mohamed Tazi", phone: "+212611002233", email: "m.tazi@example.com", relation: "Père" },
    riderObjective: "Loisir et passage de galops",
    createdAt: serverTimestamp() 
  },
  { 
    displayName: "Yassine Alaoui", 
    email: "y.alaoui@example.com", 
    phoneNumber: "+212612345678", 
    roles: ["rider"], 
    status: "active", 
    galop: 5, 
    type: "adult",
    birthDate: "1995-01-12",
    address: "Hay Anas, Safi",
    cin: "G998877",
    insuranceNumber: "INS-1122-33",
    joinDate: "2024-02-15",
    createdAt: serverTimestamp() 
  },
  { 
    displayName: "Fatima Zahra", 
    email: "f.zahra@example.com", 
    phoneNumber: "+212687654321", 
    roles: ["rider"], 
    status: "active", 
    galop: 6, 
    type: "adult",
    birthDate: "2000-05-30",
    address: "Lotissement Al Amal, Safi",
    cin: "G554433",
    insuranceNumber: "INS-4455-66",
    joinDate: "2024-03-01",
    createdAt: serverTimestamp() 
  },
  { 
    displayName: "Mehdi Benjelloun", 
    email: "m.benjelloun@example.com", 
    phoneNumber: "+212654321098", 
    roles: ["secretary"], 
    status: "active", 
    galop: 1, 
    birthDate: "1992-09-08",
    address: "Cité de l'Océan, Safi",
    cin: "G112233",
    modules: ["dashboard", "members", "finances", "planning", "stocks", "comm"],
    preferredLanguage: "ar",
    gender: "male",
    emergencyContact: "Mina Benjelloun (+212611111111)",
    createdAt: serverTimestamp() 
  }
];

const SEED_STOCKS = [
  { 
    name: "Granulés Performance", 
    quantity: 5, 
    threshold: 10, 
    unit: "Sacs", 
    status: "active", 
    category: "feeding", 
    supplier: "AgriMaroc", 
    price: 250,
    reference: "GRN-PERF-01",
    storageLocation: "Hangar A",
    expiryDate: "2026-12-31",
    minOrderQuantity: 10
  },
  { 
    name: "Foin de Crau", 
    quantity: 50, 
    threshold: 20, 
    unit: "Balles", 
    status: "active", 
    category: "feeding", 
    supplier: "Fermes de Safi", 
    price: 45,
    reference: "FOIN-CRAU-46",
    storageLocation: "Hangar B"
  },
  { 
    name: "Vitamines B12", 
    quantity: 2, 
    threshold: 5, 
    unit: "Flacons", 
    status: "active", 
    category: "health", 
    supplier: "PharmaVeto", 
    price: 180,
    reference: "VIT-B12",
    storageLocation: "Infirmerie"
  },
  { 
    name: "Litière Copeaux", 
    quantity: 12, 
    threshold: 15, 
    unit: "Bottes", 
    status: "active", 
    category: "equipment", 
    supplier: "Bois Nature", 
    price: 65,
    reference: "LIT-COP-05"
  }
];

const SEED_NEWS = [
  { 
    title: "Inscriptions Concours de Safi 2026", 
    content: "Les inscriptions pour le grand concours annuel de saut d'obstacles sont désormais ouvertes. Tous les niveaux sont les bienvenus.", 
    authorName: "Direction", 
    showOnHome: true, 
    pinned: true, 
    category: "concours",
    image: "https://images.unsplash.com/photo-1598974357801-cbca100e65d3?auto=format&fit=crop&q=80",
    createdAt: serverTimestamp() 
  },
  { 
    title: "Nouveau : Séance de Yoga Équestre", 
    content: "Venez découvrir la complicité avec votre cheval autrement chaque dimanche matin à 10h00.", 
    authorName: "Ahmed", 
    showOnHome: true, 
    pinned: false, 
    category: "bien-être",
    image: "https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&q=80",
    createdAt: serverTimestamp() 
  },
  { 
    title: "Stage de Dressage", 
    content: "Stage intensif de 3 jours avec un expert international en juillet. Places limitées.", 
    authorName: "Direction", 
    showOnHome: true, 
    pinned: false, 
    category: "stage",
    image: "https://images.unsplash.com/photo-1534073733318-723a39f60f64?auto=format&fit=crop&q=80",
    createdAt: serverTimestamp() 
  }
];

export async function runFullSeeder() {
  console.log('Starting full data seeding...');

  try {
    // 0. Seed Horses
    await seedHorses();

    // 1. Seed Members
    for (const m of SEED_MEMBERS) {
      const q = query(collection(db, 'members'), where('email', '==', m.email));
      const snap = await getDocs(q);
      if (snap.empty) await addDoc(collection(db, 'members'), m);
    }

    // 2. Seed Stocks
    const stocksSnap = await getDocs(query(collection(db, 'stocks'), limit(1)));
    if (stocksSnap.empty) {
      for (const s of SEED_STOCKS) await addDoc(collection(db, 'stocks'), s);
    }

    // 3. Seed News
    const newsSnap = await getDocs(query(collection(db, 'news'), limit(1)));
    if (newsSnap.empty) {
      for (const n of SEED_NEWS) await addDoc(collection(db, 'news'), n);
    }

    // 4. Get Data for cross-referencing
    const horsesSnap = await getDocs(collection(db, 'horses'));
    const membersSnap = await getDocs(collection(db, 'members'));
    const horseIds = horsesSnap.docs.map(d => d.id);
    const memberIds = membersSnap.docs.map(d => d.id);
    const instructorId = membersSnap.docs.find(d => d.data().roles?.includes('instructor'))?.id || memberIds[0];

    if (horseIds.length > 0 && memberIds.length > 0) {
      // 5. Seed Lessons
      const lessonsSnap = await getDocs(query(collection(db, 'lessons'), limit(1)));
      if (lessonsSnap.empty) {
        const today = new Date();
        for (let i = -7; i <= 14; i++) {
          const start = new Date(today);
          start.setDate(today.getDate() + i);
          start.setHours(9 + (i % 8), 0, 0);
          const horseIdx = ((i % horseIds.length) + horseIds.length) % horseIds.length;
          const riderIdx = ((i % memberIds.length) + memberIds.length) % memberIds.length;

          await addDoc(collection(db, 'lessons'), {
            title: `Cours Galop ${Math.abs(i) % 7 + 1}`,
            level: Math.abs(i) % 7 + 1,
            start: Timestamp.fromDate(start),
            duration: 60,
            instructorId,
            horseId: horseIds[horseIdx],
            capacity: 8,
            riderIds: [memberIds[riderIdx]],
            status: i < 0 ? 'completed' : 'scheduled',
            createdAt: serverTimestamp()
          });
        }
      }

      // 6. Seed Transactions (History)
      const transSnap = await getDocs(query(collection(db, 'transactions'), limit(1)));
      if (transSnap.empty) {
        const types = ['invoice', 'expense', 'payment'];
        const now = new Date();
        for (let monthOffset = 0; monthOffset < 12; monthOffset++) {
          const date = new Date(now.getFullYear(), monthOffset, 15);
          if (date > now) continue;
          const count = 3 + (monthOffset % 3);
          for (let i = 0; i < count; i++) {
            const type = types[i % 3];
            const amount = type === 'expense' ? 200 + (i * 50) : 500 + (monthOffset * 100);
            const isCompany = i === 0; // Make some entries company-based
            
            await addDoc(collection(db, 'transactions'), {
              userId: memberIds[i % memberIds.length],
              memberUid: memberIds[i % memberIds.length],
              amount: amount,
              totalTTC: amount,
              orderNumber: monthOffset * 10 + i,
              type,
              status: i % 4 === 0 ? 'pending' : 'paid',
              paymentMethod: 'cash',
              date: Timestamp.fromDate(date),
              issueDate: date.toISOString().split('T')[0],
              description: `Règlement ${type} - Période ${monthOffset + 1}`,
              title: isCompany ? `Facture Corporate - ${monthOffset + 1}` : `Règlement ${type} - Période ${monthOffset + 1}`,
              category: type === 'expense' ? 'equipment' : 'lesson',
              isCompany: isCompany,
              companyDetails: isCompany ? {
                name: "Société Equestre de Safi",
                taxId: "ICE-123456789",
                address: "ZI Oukacha, Safi",
                country: "Maroc",
                type: "national"
              } : null,
              lines: [
                { id: `seed-line-${monthOffset}-${i}`, designation: isCompany ? 'Abonnement Annuel' : 'Service équestre', quantity: 1, unitPrice: amount, tvaRate: 20, total: amount }
              ],
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp()
            });
          }
        }
      }
      
      // 7. Seed Archives
      const archSnap = await getDocs(query(collection(db, 'members'), where('status', '==', 'archived'), limit(1)));
      if (archSnap.empty) {
        await addDoc(collection(db, 'members'), { 
          displayName: "Ancien Adhérent Test", 
          email: "archive@test.com", 
          roles: ["rider"], 
          status: "archived", 
          archived: true, 
          birthDate: "1980-01-01",
          cin: "G000000",
          createdAt: serverTimestamp() 
        });
      }

      // 8. Seed Staff (if missing)
      const staffSnap = await getDocs(query(collection(db, 'members'), where('roles', 'array-contains', 'manager'), limit(1)));
      if (staffSnap.empty) {
        await addDoc(collection(db, 'members'), { 
          displayName: "Gérant Test", 
          email: "manager@test.com", 
          roles: ["manager"], 
          status: "active", 
          birthDate: "1975-05-05",
          cin: "G777777",
          modules: ["dashboard", "members", "finances", "planning", "stocks", "comm", "config"],
          createdAt: serverTimestamp() 
        });
      }

      // 9. Seed Tracking
      const { seedHorseTrackingData } = await import('../services/seedService');
      await seedHorseTrackingData();
    }
  } catch (error: any) {
    console.error('Seeding error:', error);
    throw error;
  }
}
