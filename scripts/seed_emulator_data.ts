/**
 * Deterministic Firebase Emulator Seeder
 * Exclusively populates local Auth and Firestore Emulators for testing.
 */
import { initializeApp, deleteApp } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore, Timestamp, FieldValue } from 'firebase-admin/firestore';

const PROJECT_ID = 'centre-equestre-safi';
const DATABASE_ID = 'ai-studio-95c5f956-3fea-4f63-93ca-58d286dec18a';
const EXPECTED_FIRESTORE_HOST = '127.0.0.1:8080';
const EXPECTED_AUTH_HOST = '127.0.0.1:9099';

interface ShowcaseSeedSection {
  id: string;
  type: string;
  order: number;
  isActive: boolean;
  anchorId?: string;
  content: Record<string, any>;
  layout: Record<string, any>;
  effects: Record<string, any>;
  media?: Record<string, any>;
  data?: Record<string, any>;
}

const SEED_SECTIONS: ShowcaseSeedSection[] = [
  {
    id: 'section_hero_fullscreen',
    type: 'hero_fullscreen',
    order: 10,
    isActive: true,
    anchorId: 'hero',
    content: {
      title: {
        fr: 'Centre Équestre de Safi',
        en: 'Safi Equestrian Center',
        es: 'Centro Ecuestre de Safi',
        ar: 'المركز الفروسي لآسفي',
      },
      subtitle: {
        fr: "L'art et la passion équestre d'excellence face à l'océan Atlantique",
        en: 'The art and passion of equestrian excellence facing the Atlantic Ocean',
        es: 'El arte y la pasión ecuestre de excelencia frente al Océano Atlántico',
        ar: 'فن وشغف الفروسية المتميزة المطلة على المحيط الأطلسي',
      },
      badge: {
        fr: 'HARAS & CLUB ÉQUESTRE D’EXCEPTION',
        en: 'EXCEPTIONAL HARAS & EQUESTRIAN CLUB',
        es: 'HARAS Y CLUB ECUESTRE DE EXCEPCIÓN',
        ar: 'نادي ومربط فروسية استثنائي',
      },
      ctaLabel: {
        fr: 'Découvrir nos cours',
        en: 'Discover our lessons',
        es: 'Descubrir nuestras clases',
        ar: 'اكتشف دروسنا',
      },
      ctaLink: '#services',
      cta2Label: {
        fr: 'Nous contacter',
        en: 'Contact us',
        es: 'Contáctenos',
        ar: 'اتصل بنا',
      },
      cta2Link: '#contact',
    },
    layout: {
      bgType: 'dark',
      alignment: 'center',
      containerWidth: 'full',
      spacing: 'large',
    },
    effects: {
      scrollAnimation: 'fade',
      hoverEffect: 'none',
      duration: 1000,
      parallaxSpeed: 0.3,
    },
    media: {
      type: 'image',
      url: '',
      overlay: true,
      overlayOpacity: 0.55,
    },
  },
  {
    id: 'section_values_marquee',
    type: 'values_marquee',
    order: 20,
    isActive: true,
    anchorId: 'valeurs',
    content: {
      title: {
        fr: 'Nos Valeurs Fondatrices',
        en: 'Our Core Values',
        es: 'Nuestros Valores',
        ar: 'قيمنا الأساسية',
      },
      items: [
        {
          id: 'val-1',
          title: { fr: 'PASSION ÉQUESTRE', en: 'EQUESTRIAN PASSION', es: 'PASIÓN ECUESTRE', ar: 'شغف الفروسية' },
          icon: 'horse',
          isHighlighted: true,
        },
        {
          id: 'val-2',
          title: { fr: 'RESPECT DU BIEN-ÊTRE ANIMAL', en: 'ANIMAL WELFARE', es: 'BIENESTAR ANIMAL', ar: 'رفاهية الحيوان' },
          icon: 'heart',
          isHighlighted: false,
        },
        {
          id: 'val-3',
          title: { fr: 'EXCELLENCE & DISCIPLINE', en: 'EXCELLENCE & DISCIPLINE', es: 'EXCELENCIA Y DISCIPLINA', ar: 'التميز والانضباط' },
          icon: 'award',
          isHighlighted: true,
        },
      ],
    },
    data: {
      speed: 35,
      direction: 'left',
      pauseOnHover: true,
      items: [
        { id: 'val-1', label: 'PASSION ÉQUESTRE', icon: 'horse', highlight: true },
        { id: 'val-2', label: 'RESPECT DU BIEN-ÊTRE ANIMAL', icon: 'heart', highlight: false },
        { id: 'val-3', label: 'EXCELLENCE & DISCIPLINE', icon: 'award', highlight: true },
      ],
    },
    layout: {
      bgType: 'light',
      alignment: 'center',
      containerWidth: 'full',
      spacing: 'standard',
    },
    effects: {
      scrollAnimation: 'none',
      hoverEffect: 'none',
      duration: 800,
    },
  },
  {
    id: 'section_bento_services',
    type: 'bento_services',
    order: 30,
    isActive: true,
    anchorId: 'services',
    content: {
      title: {
        fr: 'Nos Prestations Équestres',
        en: 'Our Equestrian Services',
        es: 'Nuestros Servicios Ecuestres',
        ar: 'خدماتنا الفروسية',
      },
      items: [
        {
          id: 'srv-1',
          span: { col: 2, row: 1 },
          title: { fr: 'École d’Équitation', en: 'Riding School', es: 'Escuela de Equitación', ar: 'مدرسة الفروسية' },
          description: { fr: 'Du baby-poney aux galops 7', en: 'From pony club to advanced', es: 'De ponis a avanzados', ar: 'من المبتدئين إلى المستويات المتقدمة' },
          icon: 'Award',
          badge: 'Tous Niveaux',
        },
        {
          id: 'srv-2',
          span: { col: 1, row: 1 },
          title: { fr: 'Pension Équestre', en: 'Horse Boarding', es: 'Pensión Ecuestre', ar: 'إيواء الخيول' },
          description: { fr: 'Boxes spacieux et soins quotidiens', en: 'Spacious boxes and daily care', es: 'Boxes espaciosos', ar: 'إسطبلات واسعة ورعاية يومية' },
          icon: 'Home',
          badge: 'Confort',
        },
      ],
    },
    layout: {
      bgType: 'light',
      alignment: 'center',
      containerWidth: 'standard',
      spacing: 'standard',
    },
    effects: {
      scrollAnimation: 'fade',
      hoverEffect: 'lift',
      duration: 800,
    },
  },
  {
    id: 'section_cta_inactive',
    type: 'cta_dark',
    order: 40,
    isActive: false,
    anchorId: 'contact-draft',
    content: {
      title: {
        fr: 'Section Brouillon Inactive',
        en: 'Draft Inactive Section',
        es: 'Sección Borrador Inactiva',
        ar: 'قسم مسودة غير مفعل',
      },
      subtitle: {
        fr: 'Cette section ne doit pas être visible sur la page publique',
        en: 'This section should not be visible on the public page',
        es: 'Esta sección no debe ser visible en la página pública',
        ar: 'هذا القسم لا ينبغي أن يظهر في الصفحة العامة',
      },
      ctaLabel: {
        fr: 'Bouton Test',
        en: 'Test Button',
        es: 'Botón de Prueba',
        ar: 'زر الاختبار',
      },
      ctaLink: '#test',
    },
    layout: {
      bgType: 'dark',
      alignment: 'center',
      containerWidth: 'standard',
      spacing: 'standard',
    },
    effects: {
      scrollAnimation: 'none',
      hoverEffect: 'none',
      duration: 800,
    },
  },
];

/**
 * 1. Validate environment to ensure we are strictly targeting local emulators.
 */
function validateEmulatorEnvironment(): void {
  const firestoreHost = process.env.FIRESTORE_EMULATOR_HOST;
  const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;

  if (firestoreHost !== EXPECTED_FIRESTORE_HOST) {
    throw new Error(
      `[SECURITY ERROR] FIRESTORE_EMULATOR_HOST must be strictly '${EXPECTED_FIRESTORE_HOST}'. Found: '${firestoreHost}'. Execution aborted.`
    );
  }

  if (authHost !== EXPECTED_AUTH_HOST) {
    throw new Error(
      `[SECURITY ERROR] FIREBASE_AUTH_EMULATOR_HOST must be strictly '${EXPECTED_AUTH_HOST}'. Found: '${authHost}'. Execution aborted.`
    );
  }

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    throw new Error(
      `[SECURITY ERROR] GOOGLE_APPLICATION_CREDENTIALS must not be set when running against local emulators. Execution aborted.`
    );
  }
}

/**
 * 2. Clear Firestore emulator documents via local REST API.
 */
async function clearFirestoreEmulator(): Promise<void> {
  const url = `http://${EXPECTED_FIRESTORE_HOST}/emulator/v1/projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents`;
  const res = await fetch(url, { method: 'DELETE' });
  if (!res.ok) {
    throw new Error(`Failed to clear Firestore emulator: HTTP ${res.status} ${res.statusText}`);
  }
}

/**
 * 3. Clear Auth emulator accounts via local REST API.
 */
async function clearAuthEmulator(): Promise<void> {
  const url = `http://${EXPECTED_AUTH_HOST}/emulator/v1/projects/${PROJECT_ID}/accounts`;
  const res = await fetch(url, { method: 'DELETE' });
  if (!res.ok) {
    throw new Error(`Failed to clear Auth emulator: HTTP ${res.status} ${res.statusText}`);
  }
}

/**
 * 4. Create deterministic test users in Auth emulator.
 */
async function createTestUsers(auth: Auth): Promise<void> {
  await auth.createUser({
    uid: 'admin-e2e-uid',
    email: 'admin@ces-safi.ma',
    displayName: 'Admin E2E',
    emailVerified: true,
    password: 'E2E-admin-password-2026',
  });

  await auth.createUser({
    uid: 'member-e2e-uid',
    email: 'rider@ces-safi.ma',
    displayName: 'Cavalier E2E',
    emailVerified: true,
    password: 'E2E-member-password-2026',
  });
}

/**
 * 5. Seed Firestore members collection.
 */
async function seedMembers(db: Firestore): Promise<void> {
  const now = new Date().toISOString();

  await db.collection('members').doc('admin-e2e-uid').set({
    uid: 'admin-e2e-uid',
    email: 'admin@ces-safi.ma',
    displayName: 'Admin E2E',
    roles: ['admin', 'manager'],
    status: 'active',
    isUnpaid: false,
    preferredLanguage: 'fr',
    createdAt: now,
    updatedAt: now,
  });

  await db.collection('members').doc('member-e2e-uid').set({
    uid: 'member-e2e-uid',
    email: 'rider@ces-safi.ma',
    displayName: 'Cavalier E2E',
    roles: ['rider'],
    status: 'active',
    isUnpaid: false,
    preferredLanguage: 'fr',
    createdAt: now,
    updatedAt: now,
  });
}

/**
 * 6. Seed Firestore site_sections collection.
 */
async function seedShowcaseSections(db: Firestore): Promise<void> {
  const batch = db.batch();
  for (const section of SEED_SECTIONS) {
    const ref = db.collection('site_sections').doc(section.id);
    batch.set(ref, section);
  }
  await batch.commit();
}

/**
 * 7. Seed Firestore invitations collection.
 */
async function seedInvitation(db: Firestore): Promise<void> {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  await db.collection('invitations').doc('test-token-E2E').set({
    id: 'test-token-E2E',
    token: 'test-token-E2E',
    memberUid: 'member-e2e-uid',
    email: 'invitee@ces-safi.ma',
    recipient: {
      name: 'Invité E2E',
      email: 'invitee@ces-safi.ma',
      phone: '+212600000000',
    },
    type: 'activation',
    expiresAt: Timestamp.fromDate(expiresAt),
    status: 'pending',
    role: 'rider',
    roles: ['rider'],
    createdAt: FieldValue.serverTimestamp(),
  });
}

/**
 * 8. Verify seed results and output a safe summary.
 */
async function verifySeed(auth: Auth, db: Firestore): Promise<void> {
  const adminUser = await auth.getUser('admin-e2e-uid');
  if (!adminUser || adminUser.email !== 'admin@ces-safi.ma') {
    throw new Error('Verification failed: admin user not found in Auth emulator.');
  }

  const memberUser = await auth.getUser('member-e2e-uid');
  if (!memberUser || memberUser.email !== 'rider@ces-safi.ma') {
    throw new Error('Verification failed: member user not found in Auth emulator.');
  }

  const adminDoc = await db.collection('members').doc('admin-e2e-uid').get();
  if (!adminDoc.exists || !adminDoc.data()?.roles?.includes('admin')) {
    throw new Error('Verification failed: admin member document invalid in Firestore.');
  }

  const memberDoc = await db.collection('members').doc('member-e2e-uid').get();
  if (!memberDoc.exists || !memberDoc.data()?.roles?.includes('rider')) {
    throw new Error('Verification failed: member document invalid in Firestore.');
  }

  const inviteDoc = await db.collection('invitations').doc('test-token-E2E').get();
  if (!inviteDoc.exists || inviteDoc.data()?.status !== 'pending') {
    throw new Error('Verification failed: invitation document invalid in Firestore.');
  }

  const sectionsSnap = await db.collection('site_sections').orderBy('order', 'asc').get();
  if (sectionsSnap.empty) {
    throw new Error('Verification failed: no showcase sections found in Firestore.');
  }

  const activeHero = sectionsSnap.docs.some(
    (doc) => doc.data().type === 'hero_fullscreen' && doc.data().isActive === true
  );
  if (!activeHero) {
    throw new Error('Verification failed: active hero_fullscreen section not found.');
  }

  const inactiveSection = sectionsSnap.docs.some((doc) => doc.data().isActive === false);
  if (!inactiveSection) {
    throw new Error('Verification failed: inactive section not found.');
  }

  console.log('Firebase Emulator seed completed');
  console.log(`Project: ${PROJECT_ID}`);
  console.log(`Database: ${DATABASE_ID}`);
  console.log('Users seeded: 2');
  console.log('Members seeded: 2');
  console.log('Invitations seeded: 1');
  console.log(`Showcase sections seeded: ${sectionsSnap.size}`);
  console.log(`Active hero found: ${activeHero ? 'yes' : 'no'}`);
  console.log(`Inactive section found: ${inactiveSection ? 'yes' : 'no'}`);
}

/**
 * 9. Main entry point.
 */
async function main(): Promise<void> {
  validateEmulatorEnvironment();

  const app = initializeApp({ projectId: PROJECT_ID });
  const auth = getAuth(app);
  const db = getFirestore(app, DATABASE_ID);

  try {
    await clearFirestoreEmulator();
    await clearAuthEmulator();

    await createTestUsers(auth);
    await seedMembers(db);
    await seedShowcaseSections(db);
    await seedInvitation(db);

    await verifySeed(auth, db);
  } finally {
    await deleteApp(app);
  }
}

main().catch((error) => {
  console.error('Seed script failed:', error);
  process.exit(1);
});
