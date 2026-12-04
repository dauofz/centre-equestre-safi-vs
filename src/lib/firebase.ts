import { initializeApp } from 'firebase/app';
import { getAuth, setPersistence, browserLocalPersistence, connectAuthEmulator, type User } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer, enableIndexedDbPersistence, connectFirestoreEmulator } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfigJSON from '@/firebase-applet-config.json';
import { OperationType } from '../types';
import { DOC_PATHS } from '../constants/firestore';

const firebaseConfig = {
  apiKey: firebaseConfigJSON.apiKey,
  authDomain: firebaseConfigJSON.authDomain,
  projectId: firebaseConfigJSON.projectId,
  storageBucket: firebaseConfigJSON.storageBucket,
  messagingSenderId: firebaseConfigJSON.messagingSenderId,
  appId: firebaseConfigJSON.appId,
  measurementId: firebaseConfigJSON.measurementId
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfigJSON.firestoreDatabaseId);
export const storage = getStorage(app);

const useFirebaseEmulators = import.meta.env.VITE_USE_EMULATORS === 'true';

if (useFirebaseEmulators) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', {
    disableWarnings: true,
  });

  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}

// Enable offline persistence for better UX
if (typeof window !== 'undefined') {
  enableIndexedDbPersistence(db).catch((err) => {
    if (err.code === 'failed-precondition') {
      console.warn('Persistence failed: Multiple tabs open');
    } else if (err.code === 'unimplemented') {
      console.warn('Persistence failed: Browser not supported');
    }
  });
}

// Set persistence to Local to survive refresh
setPersistence(auth, browserLocalPersistence).catch(err => console.error('Persistence error:', err));

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null = null) {
  const err = error as any;
  if (err?.code === 'permission-denied' || (err instanceof Error && err.message.toLowerCase().includes('permission'))) {
    const user = auth.currentUser;
    const errInfo: FirestoreErrorInfo = {
      error: err instanceof Error ? err.message : String(err),
      authInfo: {
        userId: user?.uid,
        email: user?.email,
        emailVerified: user?.emailVerified,
        isAnonymous: user?.isAnonymous,
        tenantId: user?.tenantId,
        providerInfo: user?.providerData?.map(provider => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || []
      },
      operationType,
      path
    };
    // Log the detailed error for debugging
    console.warn('Firestore Permission Denied:', errInfo);
    // Include full info in the error message for the agent to see
    throw new Error(JSON.stringify(errInfo));
  }
  throw error;
}

// Test connection strictly as per integration instructions
async function testConnection() {
  auth.onAuthStateChanged((user) => {
    if (user) {
      // console.log('[Firebase] User is signed in:', user.email, user.uid);
    } else {
      // console.log('[Firebase] No user signed in');
    }
  });

  try {
    await getDocFromServer(doc(db, DOC_PATHS.CONNECTION_TEST));
    // console.log('[Firebase] Connection test: Success');
  } catch (error: any) {
    if (error instanceof Error && (error.message.includes('the client is offline') || error.message.includes('unavailable'))) {
      console.error("Please check your Firebase configuration. The Firestore client reports as offline.");
    } else if (error.code === 'permission-denied') {
      console.warn('[Firebase] Connection test: Permission Denied (this is expected if rules are strict)');
    } else {
      console.error('[Firebase] Connection test failed:', error);
    }
  }
}

testConnection();
