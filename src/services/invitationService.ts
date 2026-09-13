import { 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  serverTimestamp, 
  query, 
  where, 
  getDocs,
  Timestamp
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { v4 as uuidv4 } from 'uuid';
import { COLLECTIONS } from '../constants/firestore';

export interface Invitation {
  id: string;
  memberUid: string;
  recipient: {
    name: string;
    email: string;
    phone?: string;
  };
  type: 'activation';
  expiresAt: Timestamp;
  status: 'pending' | 'used' | 'expired';
  roles?: string[];
  createdAt: any;
}

export const invitationService = {
  async createInvitation(memberUid: string, recipient: { name: string; email: string; phone?: string }, roles: string[] = ['rider']) {
    const token = uuidv4();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const invitation: Partial<Invitation> = {
      memberUid,
      recipient,
      type: 'activation',
      expiresAt: Timestamp.fromDate(expiresAt),
      status: 'pending',
      roles,
      createdAt: serverTimestamp()
    };

    await setDoc(doc(db, COLLECTIONS.INVITATIONS, token), invitation);
    
    if (import.meta.env.DEV) {
      const url = `${window.location.origin}/member/activate/${token}`;
      console.log('--- LOCAL DEV: ACTIVATION URL ---');
      console.log(url);
      console.log('---------------------------------');
    }

    await setDoc(doc(db, COLLECTIONS.MEMBERS, memberUid), { 
      status: 'invited', 
      updatedAt: serverTimestamp() 
    }, { merge: true });

    return { token, invitation };
  },

  async getInvitation(token: string) {
    const docSnap = await getDocs(query(collection(db, COLLECTIONS.INVITATIONS), where('__name__', '==', token)));
    if (docSnap.empty) return null;
    return { id: docSnap.docs[0].id, ...docSnap.docs[0].data() } as Invitation;
  },

  async markAsUsed(token: string) {
    await setDoc(doc(db, COLLECTIONS.INVITATIONS, token), { 
      status: 'used', 
      updatedAt: serverTimestamp() 
    }, { merge: true });
  }
};
