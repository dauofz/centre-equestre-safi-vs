import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  getDocs, 
  serverTimestamp,
  increment,
  setDoc,
  getDoc,
  limit
} from 'firebase/firestore';
import { db, auth, handleFirestoreError } from '../lib/firebase';
import { 
  HorseHealthRecord, 
  HorseHoofCare, 
  HorseFeedingPlan, 
  HorseTrainingSession, 
  HorseSkillAssessment, 
  HorseBehaviorNote, 
  HorseCareTask, 
  HorseAlert, 
  HorseDocument, 
  HorseEvent,
  OperationType,
  HorseEventType
} from '../types';

// Collection Names
const COLLECTIONS = {
  HEALTH_RECORDS: 'horse_health_records',
  HOOF_CARE: 'horse_hoof_care',
  FEEDING_PLANS: 'horse_feeding_plans',
  TRAINING_SESSIONS: 'horse_training_sessions',
  SKILL_ASSESSMENTS: 'horse_skill_assessments',
  BEHAVIOR_NOTES: 'horse_behavior_notes',
  CARE_TASKS: 'horse_care_tasks',
  ALERTS: 'horse_alerts',
  DOCUMENTS: 'horse_documents',
  EVENTS: 'horse_events',
  HORSES: 'horses'
};

// --- Helper: Create Event Log ---
async function logHorseEvent(event: Omit<HorseEvent, 'id' | 'authorId' | 'authorName' | 'date'>) {
  const user = auth.currentUser;
  if (!user) return;

  try {
    const eventData = {
      ...event,
      authorId: user.uid,
      authorName: user.displayName || user.email || 'System',
      date: serverTimestamp(),
    };
    await addDoc(collection(db, COLLECTIONS.EVENTS), eventData);
  } catch (error) {
    console.error('Error logging horse event:', error);
  }
}

// --- Health Records ---
export const healthService = {
  async list(horseId: string): Promise<HorseHealthRecord[]> {
    try {
      const q = query(
        collection(db, COLLECTIONS.HEALTH_RECORDS), 
        where('horseId', '==', horseId),
        orderBy('date', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HorseHealthRecord));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTIONS.HEALTH_RECORDS);
      return [];
    }
  },

  async create(data: Omit<HorseHealthRecord, 'id' | 'createdBy' | 'createdAt'>): Promise<string> {
    const user = auth.currentUser;
    if (!user) throw new Error('Unauthorized');

    try {
      const docData = {
        ...data,
        createdBy: user.uid,
        createdAt: serverTimestamp()
      };
      const docRef = await addDoc(collection(db, COLLECTIONS.HEALTH_RECORDS), docData);
      
      // Log event
      await logHorseEvent({
        horseId: data.horseId,
        type: 'health_record_created',
        summary: `Nouveau soin: ${data.title}`,
        relatedDocId: docRef.id,
        severity: data.type === 'treatment' ? 'warning' : 'info'
      });

      // Update horse last check
      await updateDoc(doc(db, COLLECTIONS.HORSES, data.horseId), {
        lastHealthCheck: data.date,
        updatedAt: serverTimestamp()
      });

      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, COLLECTIONS.HEALTH_RECORDS);
      throw error;
    }
  }
};

// --- Hoof Care ---
export const hoofService = {
  async list(horseId: string): Promise<HorseHoofCare[]> {
    try {
      const q = query(
        collection(db, COLLECTIONS.HOOF_CARE), 
        where('horseId', '==', horseId),
        orderBy('date', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HorseHoofCare));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTIONS.HOOF_CARE);
      return [];
    }
  },

  async create(data: Omit<HorseHoofCare, 'id' | 'createdBy' | 'createdAt'>): Promise<string> {
    const user = auth.currentUser;
    if (!user) throw new Error('Unauthorized');

    try {
      const docData = {
        ...data,
        createdBy: user.uid,
        createdAt: serverTimestamp()
      };
      const docRef = await addDoc(collection(db, COLLECTIONS.HOOF_CARE), docData);
      
      await logHorseEvent({
        horseId: data.horseId,
        type: 'hoof_care_recorded',
        summary: `Passage maréchal: ${data.type}`,
        relatedDocId: docRef.id
      });

      await updateDoc(doc(db, COLLECTIONS.HORSES, data.horseId), {
        lastHoofCare: data.date,
        updatedAt: serverTimestamp()
      });

      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, COLLECTIONS.HOOF_CARE);
      throw error;
    }
  }
};

// --- Feeding Plans ---
export const feedingService = {
  async get(horseId: string): Promise<HorseFeedingPlan | null> {
    try {
      const q = query(collection(db, COLLECTIONS.FEEDING_PLANS), where('horseId', '==', horseId), limit(1));
      const snapshot = await getDocs(q);
      if (snapshot.empty) return null;
      return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as HorseFeedingPlan;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.FEEDING_PLANS);
      return null;
    }
  },

  async save(data: Omit<HorseFeedingPlan, 'id' | 'updatedBy' | 'updatedAt'>): Promise<void> {
    const user = auth.currentUser;
    if (!user) throw new Error('Unauthorized');

    try {
      const q = query(collection(db, COLLECTIONS.FEEDING_PLANS), where('horseId', '==', data.horseId), limit(1));
      const snapshot = await getDocs(q);
      
      const docData = {
        ...data,
        updatedBy: user.uid,
        updatedAt: serverTimestamp()
      };

      if (!snapshot.empty) {
        await updateDoc(doc(db, COLLECTIONS.FEEDING_PLANS, snapshot.docs[0].id), docData);
      } else {
        await addDoc(collection(db, COLLECTIONS.FEEDING_PLANS), docData);
      }

      await logHorseEvent({
        horseId: data.horseId,
        type: 'feeding_plan_updated',
        summary: 'Mise à jour de la ration'
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, COLLECTIONS.FEEDING_PLANS);
      throw error;
    }
  }
};

// --- History / Events ---
export const historyService = {
  async list(horseId: string): Promise<HorseEvent[]> {
    try {
      const q = query(
        collection(db, COLLECTIONS.EVENTS), 
        where('horseId', '==', horseId),
        orderBy('date', 'desc'),
        limit(50)
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HorseEvent));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTIONS.EVENTS);
      return [];
    }
  }
};

// --- Alerts ---
export const alertService = {
  async list(horseId?: string): Promise<HorseAlert[]> {
    try {
      let q = query(collection(db, COLLECTIONS.ALERTS), where('isDismissed', '==', false));
      if (horseId) {
        q = query(q, where('horseId', '==', horseId));
      }
      q = query(q, orderBy('dueDate', 'asc'));
      
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HorseAlert));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTIONS.ALERTS);
      return [];
    }
  },

  async create(data: Omit<HorseAlert, 'id' | 'isDismissed'>): Promise<string> {
    try {
      const docData = {
        ...data,
        isDismissed: false,
        createdAt: serverTimestamp()
      };
      const docRef = await addDoc(collection(db, COLLECTIONS.ALERTS), docData);
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, COLLECTIONS.ALERTS);
      throw error;
    }
  },

  async dismiss(alertId: string): Promise<void> {
    try {
      await updateDoc(doc(db, COLLECTIONS.ALERTS, alertId), {
        isDismissed: true,
        dismissedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, COLLECTIONS.ALERTS);
      throw error;
    }
  }
};

// --- Training Sessions ---
export const trainingService = {
  async list(horseId: string): Promise<HorseTrainingSession[]> {
    try {
      const q = query(
        collection(db, COLLECTIONS.TRAINING_SESSIONS), 
        where('horseId', '==', horseId),
        orderBy('date', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HorseTrainingSession));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTIONS.TRAINING_SESSIONS);
      return [];
    }
  },

  async create(data: Omit<HorseTrainingSession, 'id' | 'createdBy' | 'createdAt'>): Promise<string> {
    const user = auth.currentUser;
    if (!user) throw new Error('Unauthorized');

    try {
      const docData = {
        ...data,
        createdBy: user.uid,
        createdAt: serverTimestamp()
      };
      const docRef = await addDoc(collection(db, COLLECTIONS.TRAINING_SESSIONS), docData);
      
      await logHorseEvent({
        horseId: data.horseId,
        type: 'training_session_recorded',
        summary: `Séance ${data.type}: ${data.intensity}`,
        relatedDocId: docRef.id
      });

      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, COLLECTIONS.TRAINING_SESSIONS);
      throw error;
    }
  }
};

// --- Skills ---
export const skillService = {
  async getLatest(horseId: string): Promise<HorseSkillAssessment | null> {
    try {
      const q = query(
        collection(db, COLLECTIONS.SKILL_ASSESSMENTS), 
        where('horseId', '==', horseId),
        orderBy('date', 'desc'),
        limit(1)
      );
      const snapshot = await getDocs(q);
      if (snapshot.empty) return null;
      return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as HorseSkillAssessment;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, COLLECTIONS.SKILL_ASSESSMENTS);
      return null;
    }
  },

  async create(data: Omit<HorseSkillAssessment, 'id' | 'assessedBy'>): Promise<string> {
    const user = auth.currentUser;
    if (!user) throw new Error('Unauthorized');

    try {
      const docData = {
        ...data,
        assessedBy: user.uid,
        createdAt: serverTimestamp()
      };
      const docRef = await addDoc(collection(db, COLLECTIONS.SKILL_ASSESSMENTS), docData);
      
      await logHorseEvent({
        horseId: data.horseId,
        type: 'skill_assessed',
        summary: 'Évaluation des compétences mise à jour',
        relatedDocId: docRef.id
      });

      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, COLLECTIONS.SKILL_ASSESSMENTS);
      throw error;
    }
  }
};

// --- Documents ---
export const documentService = {
  async list(horseId: string): Promise<HorseDocument[]> {
    try {
      const q = query(
        collection(db, COLLECTIONS.DOCUMENTS), 
        where('horseId', '==', horseId),
        orderBy('uploadedAt', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HorseDocument));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTIONS.DOCUMENTS);
      return [];
    }
  },

  async create(data: Omit<HorseDocument, 'id' | 'uploadedAt' | 'uploadedBy'>): Promise<string> {
    const user = auth.currentUser;
    if (!user) throw new Error('Unauthorized');

    try {
      const docData = {
        ...data,
        uploadedBy: user.uid,
        uploadedAt: serverTimestamp()
      };
      const docRef = await addDoc(collection(db, COLLECTIONS.DOCUMENTS), docData);
      
      await logHorseEvent({
        horseId: data.horseId,
        type: 'document_uploaded',
        summary: `Document chargé: ${data.title}`,
        relatedDocId: docRef.id
      });

      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, COLLECTIONS.DOCUMENTS);
      throw error;
    }
  }
};

// --- Behavior Notes ---
export const behaviorService = {
  async list(horseId: string): Promise<HorseBehaviorNote[]> {
    try {
      const q = query(
        collection(db, COLLECTIONS.BEHAVIOR_NOTES), 
        where('horseId', '==', horseId),
        orderBy('date', 'desc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HorseBehaviorNote));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTIONS.BEHAVIOR_NOTES);
      return [];
    }
  },

  async create(data: Omit<HorseBehaviorNote, 'id' | 'createdBy'>): Promise<string> {
    const user = auth.currentUser;
    if (!user) throw new Error('Unauthorized');

    try {
      const docData = {
        ...data,
        createdBy: user.uid,
        createdAt: serverTimestamp()
      };
      const docRef = await addDoc(collection(db, COLLECTIONS.BEHAVIOR_NOTES), docData);
      
      await logHorseEvent({
        horseId: data.horseId,
        type: 'behavior_noted',
        summary: `Note de comportement: ${data.type}`,
        relatedDocId: docRef.id
      });

      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, COLLECTIONS.BEHAVIOR_NOTES);
      throw error;
    }
  }
};

// --- Care Tasks ---
export const taskService = {
  async list(horseId: string): Promise<HorseCareTask[]> {
    try {
      const q = query(
        collection(db, COLLECTIONS.CARE_TASKS), 
        where('horseId', '==', horseId),
        orderBy('dueDate', 'asc')
      );
      const snapshot = await getDocs(q);
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HorseCareTask));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, COLLECTIONS.CARE_TASKS);
      return [];
    }
  },

  async create(data: Omit<HorseCareTask, 'id'>): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, COLLECTIONS.CARE_TASKS), {
        ...data,
        createdAt: serverTimestamp()
      });
      return docRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, COLLECTIONS.CARE_TASKS);
      throw error;
    }
  },

  async complete(taskId: string, horseId: string, title: string): Promise<void> {
    const user = auth.currentUser;
    if (!user) throw new Error('Unauthorized');

    try {
      await updateDoc(doc(db, COLLECTIONS.CARE_TASKS, taskId), {
        status: 'completed',
        completedAt: serverTimestamp(),
        completedBy: user.uid
      });

      await logHorseEvent({
        horseId,
        type: 'care_task_completed',
        summary: `Tâche accomplie: ${title}`,
        relatedDocId: taskId
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, COLLECTIONS.CARE_TASKS);
      throw error;
    }
  }
};
