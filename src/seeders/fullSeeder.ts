import { collection, addDoc, serverTimestamp, Timestamp, doc, setDoc, getDocs, writeBatch, query, limit } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';

/**
 * GÉNÉRATEUR BIG DATA "METABASE COMPLIANT"
 * Complétude 100% sur tous les schémas Firestore.
 */

const FIRST_NAMES = ["Youssef", "Laila", "Omar", "Sami", "Sofia", "Zineb", "Anas", "Ghita", "Mehdi", "Inès", "Karim", "Fatima", "Driss", "Salma", "Hamza", "Rania", "Adnane", "Malika", "Tarik", "Houda", "Yassine", "Kenza", "Amine", "Nour", "Saad"];
const LAST_NAMES = ["Alami", "Bennani", "Tazi", "Mansouri", "Idrissi", "Chraibi", "Tahiri", "Alaoui", "Fassi", "Mejjati", "Zerouali", "Slaoui", "Bouazzaoui", "Kabbaj", "Benjelloun", "Haddad", "Belkhayat", "Amrani", "Zniber", "Filali"];
const HORSE_NAMES = ["Gazal", "Jawhara", "Najm", "Sultan", "Zahra", "Baraka", "Amir", "Rih", "Sherifa", "Buraq", "Kawkab", "Farès", "Zayane", "Mabrouk", "Chahine", "Zomoroda", "Safir", "Zoubeir"];
const BREEDS = ["Arabe", "Barbe", "Arabe-Barbe", "Selle Français", "Anglo-Arabe", "Lusitanien", "Appaloosa", "Poney D"];
const SUPPLIERS = [
  { n: "Agri-Maroc Safi", e: "contact@agrimaroc.ma", p: "+212524660011" },
  { n: "Veto-Soin Atlantique", e: "dr.alami@vetosoin.ma", p: "+212524662233" },
  { n: "Sellerie du Sud", e: "info@selleriesud.ma", p: "+212524664455" },
  { n: "Fourrage du Haouz", e: "vente@fourragehaouz.ma", p: "+212524667788" }
];

const getRandom = (arr: any[]) => arr[Math.floor(Math.random() * arr.length)];
const getRandInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

async function wipeCollection(name: string) {
  const currentUserUid = auth.currentUser?.uid;
  try {
    const collRef = collection(db, name);
    // Silent check if collection exists/allowed
    let snap = await getDocs(query(collRef, limit(200)));
    
    while (snap.size > 0) {
      const batch = writeBatch(db);
      let deletedCount = 0;
      
      snap.docs.forEach(d => {
        // Safe guard for current user
        if (name === 'members' && d.id === currentUserUid) return;
        batch.delete(d.ref);
        deletedCount++;
      });
      
      if (deletedCount > 0) {
        await batch.commit();
      } else {
        break; // Only current user left or nothing deleted
      }
      
      snap = await getDocs(query(collRef, limit(200)));
    }
  } catch (e) {
    // Just skip if permissions or other issues occur during wipe
    console.warn(`Wipe skipped for ${name}:`, e);
  }
}

export async function runFullSeeder(shouldWipe: boolean = false, userRoles: string[] = []) {
  const user = auth.currentUser;
  
  // Autoriser la simulation si admin (role) OU en local
  const isAdminRole = userRoles.includes('admin') || userRoles.includes('manager');
  const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

  const isAllowed = isAdminRole || isLocal;

  if (!isAllowed) {
    console.error("Accès refusé au seeder:", { email: user?.email, roles: userRoles, isLocal });
    throw new Error("Droits insuffisants pour lancer la simulation. Vous devez être administrateur.");
  }

  // console.log(`🔥 Lancement de la Simulation Big Data (Wipe: ${shouldWipe})...`);
  // console.log(`👤 Utilisateur actuel: ${user?.email}, UID: ${user?.uid}, Rôles: ${userRoles.join(', ')}`);

  try {
    if (shouldWipe) {
      // console.log("🧹 Nettoyage intégral en cours...");
      const collectionsToWipe = [
        'horses', 'members', 'transactions', 'stocks', 'lessons', 'bookings',
        'horse_health_records', 'horse_hoof_care', 'horse_alerts', 'horse_events',
        'horse_feeding_plans', 'horse_training_logs', 'news'
      ];
      for (const coll of collectionsToWipe) {
        await wipeCollection(coll);
      }
    }

    // 1. CAVALERIE (30 CHEVAUX)
    // console.log("🐎 Génération de la cavalerie...");
    const horseIds: string[] = [];
    const hBatch = writeBatch(db);
    for (let i = 0; i < 30; i++) {
      const name = `${getRandom(HORSE_NAMES)} ${i + 1}`;
      const status = i < 5 ? 'Injured' : (i < 10 ? 'Resting' : 'Active');
      const healthStatus = i < 5 ? 'critical' : (i < 10 ? 'warning' : 'healthy');
      
      const hId = `horse_${i}_${Date.now()}`;
      const hData: any = {
        id: hId,
        uid: hId,
        name,
        breed: getRandom(BREEDS),
        status,
        healthStatus,
        sex: getRandom(['M', 'F', 'G']),
        birthDate: `20${getRandInt(10, 22).toString().padStart(2, '0')}-04-12`,
        coatColor: getRandom(["Bai", "Alezan", "Gris", "Noir", "Isabelle", "Palomino"]),
        height: getRandInt(145, 175),
        weight: getRandInt(450, 650),
        ownerType: i % 5 === 0 ? 'Private' : 'CES',
        owner: i % 5 === 0 ? getRandom(LAST_NAMES) : 'Club CES',
        usage: getRandom(["Instruction", "Concours CSO", "Dressage", "Loisir"]),
        level: "Club " + getRandInt(1, 3),
        microchip: `604${getRandInt(100000, 999999)}${getRandInt(100000, 999999)}`,
        passportNumber: `PASS-${getRandInt(10000, 99999)}`,
        boxNumber: `BOX-${getRandInt(1, 80)}`,
        archived: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      hBatch.set(doc(db, 'horses', hId), hData);
      horseIds.push(hId);

      if (healthStatus !== 'healthy') {
        const aId = `alert_h_${i}_${Date.now()}`;
        hBatch.set(doc(db, 'horse_alerts', aId), {
          id: aId,
          horseId: hId,
          type: 'health',
          severity: healthStatus === 'critical' ? 'high' : 'medium',
          title: healthStatus === 'critical' ? 'Alerte Santé Critique' : 'Suivi Santé',
          description: healthStatus === 'critical' ? 'Boiterie sévère ou colique suspectée.' : 'Traitement cutané en cours.',
          dueDate: serverTimestamp(),
          isDismissed: false
        });
      }
    }
    await hBatch.commit();

    // 1.5 RÉFÉRENTIEL GALOPS
    // console.log("🏅 Génération du référentiel galops...");
    const galopsBatch = writeBatch(db);
    const initialGalops = [
      { id: 'g1', label: 'Galop 1 (Faris 1)', shortLabel: 'G1', order: 1, description: 'Initiation et équilibre' },
      { id: 'g2', label: 'Galop 2 (Faris 2)', shortLabel: 'G2', order: 2, description: 'Direction et autonomie' },
      { id: 'g3', label: 'Galop 3 (Faris 3)', shortLabel: 'G3', order: 3, description: 'Maîtrise aux trois allures' },
      { id: 'g4', label: 'Galop 4 (Faris 4)', shortLabel: 'G4', order: 4, description: 'Brevet de cavalier' },
    ];
    initialGalops.forEach(g => {
      galopsBatch.set(doc(db, 'galop_levels', g.id), { ...g, active: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    });
    await galopsBatch.commit();

    // 2. MEMBRES (80 MEMBRES)
//    console.log("👥 Génération des membres...");
    const memberIds: string[] = [];
    let mBatch = writeBatch(db);
    for (let i = 0; i < 80; i++) {
      const isNew = i < 20; 
      const isIncomplete = i >= 20 && i < 35;
      const fName = getRandom(FIRST_NAMES);
      const lName = getRandom(LAST_NAMES);
      const mId = `member_${i}_${Date.now()}`;
      
      const memberData: any = {
        id: mId,
        uid: mId,
        displayName: `${fName} ${lName}`,
        email: `${fName.toLowerCase()}.${lName.toLowerCase()}.${getRandInt(100, 999)}@ces-safi.ma`,
        phoneNumber: `+2126${getRandInt(10000000, 99999999)}`,
        roles: ["rider"],
        status: isNew ? 'pending' : 'active',
        galop: getRandInt(0, 7),
        type: i % 3 === 0 ? "minor" : "adult",
        rgpdConsent: !isIncomplete,
        joinDate: isNew ? new Date().toISOString().split('T')[0] : `202${getRandInt(1, 4)}-${getRandInt(1, 12).toString().padStart(2, '0')}-01`,
        archived: false,
        createdAt: Timestamp.fromDate(new Date(Date.now() - getRandInt(0, 31536000000))),
        updatedAt: serverTimestamp()
      };

      mBatch.set(doc(db, 'members', mId), memberData);
      memberIds.push(mId);

      if (i > 0 && i % 40 === 0) {
        await mBatch.commit();
        mBatch = writeBatch(db);
      }
    }
    await mBatch.commit();

    // 3. TRANSACTIONS (200 TRANSACTIONS)
//    console.log("💰 Génération des transactions...");
    let txBatch = writeBatch(db);
    for (let i = 0; i < 200; i++) {
      const isExpense = i % 4 === 0;
      const mIdx = getRandInt(0, memberIds.length - 1);
      const isUnpaid = !isExpense && i % 10 === 0;
      const amount = isExpense ? getRandInt(1000, 15000) : getRandInt(200, 5000);
      
      const date = new Date();
      // Répartir uniformément sur les 18 derniers mois glissants
      const monthsBack = i % 18; // Plus de marge pour les graphiques 12 mois glissants
      date.setMonth(date.getMonth() - monthsBack);
      date.setDate(getRandInt(1, 28));
      if (date > new Date()) date.setDate(1); // Éviter le futur si bord de mois

      const txId = `tx_${i}_${Date.now()}`;
      const memberUid = isExpense ? 'admin' : memberIds[mIdx];
      txBatch.set(doc(db, 'transactions', txId), {
        id: txId,
        uid: txId,
        userId: memberUid, // Keep userId for legacy
        memberUid: memberUid, // Use memberUid for consistency with components
        totalTTC: amount,
        amount: amount,
        type: isExpense ? 'expense' : 'invoice',
        status: isUnpaid ? 'unpaid' : 'paid',
        date: Timestamp.fromDate(date),
        title: isExpense ? `Achat : ${getRandom(SUPPLIERS).n}` : `Prestation ${i} : ${getRandom(['Pension', 'Cours', 'Stage', 'Concours'])}`,
        category: isExpense ? getRandom(['feed', 'equipment', 'vet']) : getRandom(['pension', 'lesson', 'stage']),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      if (i > 0 && i % 40 === 0) {
        await txBatch.commit();
        txBatch = writeBatch(db);
      }
    }
    await txBatch.commit();

    // 4. STOCKS (40 ARTICLES)
//    console.log("📦 Génération du inventaire...");
    const sBatch = writeBatch(db);
    const PRODUCTS = [
      { n: "Foin de Luzerne", u: "Balle", cat: "feed" },
      { n: "Granulés", u: "Sac 25kg", cat: "feed" },
      { n: "Litière", u: "Botte", cat: "equipment" },
      { n: "Vitamines", u: "Flacon 1L", cat: "vet" }
    ];
    for (let i = 0; i < 40; i++) {
      const p = getRandom(PRODUCTS);
      const isCrit = i < 12;
      const sId = `stock_${i}_${Date.now()}`;
      sBatch.set(doc(db, 'stocks', sId), {
        id: sId,
        name: `${p.n} #${i+1}`,
        quantity: isCrit ? getRandInt(0, 5) : getRandInt(40, 300),
        threshold: 25,
        unit: p.u,
        category: p.cat,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }
    await sBatch.commit();

    // 5. PLANNING & ACTIVITÉ (60 LEÇONS)
//    console.log("🗓️ Génération du planning...");
    const lBatch = writeBatch(db);
    for (let i = 0; i < 60; i++) {
      const start = new Date();
      // Répartir sur les 12 derniers mois et 2 mois futurs pour un cockpit complet
      const monthsOffset = (i % 14) - 11;
      start.setMonth(start.getMonth() + monthsOffset);
      start.setDate(getRandInt(1, 28));
      start.setHours(getRandInt(8, 19), 0, 0, 0);
      const end = new Date(start.getTime() + 3600000);
      
      const riders = [];
      const numRiders = getRandInt(2, 8);
      for(let j=0; j<numRiders; j++) riders.push(getRandom(memberIds));

      const lId = `lesson_${i}_${Date.now()}`;
      lBatch.set(doc(db, 'lessons', lId), {
        id: lId,
        title: getRandom(['Mise en selle', 'CSO', 'Dressage', 'Voltige', 'Balade']),
        start: Timestamp.fromDate(start),
        end: Timestamp.fromDate(end),
        riderIds: riders,
        maxRiders: 8,
        level: getRandInt(0, 7),
        createdAt: serverTimestamp()
      });
    }
    await lBatch.commit();

    // console.log("✅ Simulation Big Data Terminée (350+ docs) !");
    return true;
  } catch (error: any) {
    console.error('Erreur Simulation Massive:', error);
    throw error;
  }
}
