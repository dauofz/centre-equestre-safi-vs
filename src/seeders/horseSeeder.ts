import { collection, addDoc, getDocs, query, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';

const SEED_HORSES = [
  {
    name: "Tempête",
    breed: "Selle Français",
    sex: "M",
    birthDate: "2015-05-12",
    height: "172",
    coatColor: "Alezan",
    ownerType: "CES",
    status: "Active",
    healthStatus: "healthy",
    usage: "Sport",
    tags: "CSO, Compétition, Rapide",
    notes: "Cheval de compétition de haut niveau. Demande un cavalier confirmé. Très volontaire à l'obstacle.",
    sire: "Diamant de Semilly",
    dam: "Héroïne du Bois",
    microchip: "250259812345678",
    passportNumber: "FR15123456",
    portraitUrl: "https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&q=80",
    discipline: "Saut d'obstacles",
    level: "Pro 1",
    stableNumber: "Box 12",
    paddockAccess: "Matin",
    dietType: "Sport +",
    dietQuantity: "3L x 3",
    lastVetVisit: "2024-03-15",
    nextVetVisit: "2024-09-15",
    lastFarrier: "2024-04-10",
    nextFarrier: "2024-05-22",
    insuranceNumber: "ASSUR-8877",
    insuranceCompany: "EquiAssur",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "Indigo",
    breed: "Pur-Sang Arabe",
    sex: "G",
    birthDate: "2018-03-24",
    height: "158",
    coatColor: "Gris",
    ownerType: "CES",
    status: "Active",
    healthStatus: "healthy",
    usage: "Club",
    tags: "Endurance, Polyvalent, Calme",
    notes: "Cheval très stable et affectueux. Idéal pour les cours collectifs et les sorties en extérieur.",
    sire: "Al Mourtajez",
    dam: "Désert Rose",
    microchip: "250259887654321",
    passportNumber: "FR18876543",
    portraitUrl: "https://images.unsplash.com/photo-1534073733318-723a39f60f64?auto=format&fit=crop&q=80",
    discipline: "Endurance",
    level: "Club 2",
    stableNumber: "Box 05",
    paddockAccess: "Après-midi",
    dietType: "Club Standard",
    dietQuantity: "2L x 3",
    lastVetVisit: "2024-01-10",
    nextVetVisit: "2024-07-10",
    lastFarrier: "2024-03-28",
    nextFarrier: "2024-05-09",
    insuranceNumber: "ASSUR-1234",
    insuranceCompany: "EquiAssur",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "Sissi",
    breed: "PRE (Pure Race Espagnole)",
    sex: "F",
    birthDate: "2019-06-15",
    height: "162",
    coatColor: "Noir",
    ownerType: "Private",
    owner: "Mme Durand",
    status: "Active",
    healthStatus: "critical",
    usage: "Sport",
    tags: "Dressage, Sensible, Fragile",
    notes: "Jument de propriétaire en pension. Surveiller son tendon antérieur gauche. Très expressive en dressage.",
    sire: "Don Juan de Hus",
    dam: "Sevillana",
    microchip: "250259800112233",
    passportNumber: "ES19001122",
    portraitUrl: "https://images.unsplash.com/photo-1598974357801-cbca100e65d3?auto=format&fit=crop&q=80",
    discipline: "Dressage",
    level: "Amateur 1",
    stableNumber: "Paddock 01",
    paddockAccess: "Libre",
    dietType: "Spécifique Tendon",
    dietQuantity: "2.5L x 3",
    lastVetVisit: "2024-04-20",
    nextVetVisit: "2024-05-01",
    lastFarrier: "2024-04-15",
    nextFarrier: "2024-05-27",
    insuranceNumber: "PRIV-5544",
    insuranceCompany: "AXA Passion",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "Balthazar",
    breed: "Poney D",
    sex: "G",
    birthDate: "2008-04-10",
    height: "145",
    coatColor: "Pie",
    ownerType: "CES",
    status: "Resting",
    healthStatus: "healthy",
    usage: "Loisir",
    tags: "Poney, Enfants, Retraite proche",
    notes: "Le doyen du centre. Parfait pour les baptêmes et les initiations. En pré-retraite progressive.",
    sire: "Prince",
    dam: "Belle",
    microchip: "250259833445566",
    passportNumber: "FR08334455",
    portraitUrl: "https://images.unsplash.com/photo-1601758124277-f00842733d6a?auto=format&fit=crop&q=80",
    discipline: "Initiation",
    level: "Débutant",
    stableNumber: "Box 22",
    paddockAccess: "Retraité",
    dietType: "Senior",
    dietQuantity: "1.5L x 2",
    lastVetVisit: "2023-11-12",
    nextVetVisit: "2024-05-12",
    lastFarrier: "2024-03-05",
    nextFarrier: "2024-05-15",
    insuranceNumber: "ASSUR-9900",
    insuranceCompany: "EquiAssur",
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

export async function seedHorses() {
  try {
    const q = query(collection(db, 'horses'), limit(1));
    const snapshot = await getDocs(q);
    
    // Only seed if the collection is empty
    if (snapshot.empty) {
      // console.log('Seeding horses data...');
      for (const horse of SEED_HORSES) {
        await addDoc(collection(db, 'horses'), horse);
      }
      // console.log('Horses data seeded successfully!');
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error seeding horses:', error);
    return false;
  }
}
