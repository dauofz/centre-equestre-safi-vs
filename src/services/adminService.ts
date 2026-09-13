import { 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  deleteDoc, 
  serverTimestamp, 
  writeBatch
} from 'firebase/firestore';
import { db, handleFirestoreError } from '../lib/firebase';
import { OperationType, Horse, Member, StockItem, TransactionData } from '../types';
import { COLLECTIONS } from '../constants/firestore';

export const adminService = {
  async updateMember(uid: string, data: Partial<Member>) {
    try {
      await setDoc(doc(db, COLLECTIONS.MEMBERS, uid), { ...data, updatedAt: serverTimestamp() }, { merge: true });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `${COLLECTIONS.MEMBERS}/${uid}`);
      throw e;
    }
  },

  async deleteMember(uid: string) {
    try {
      await deleteDoc(doc(db, COLLECTIONS.MEMBERS, uid));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `${COLLECTIONS.MEMBERS}/${uid}`);
      throw e;
    }
  },

  async updateHorse(id: string, data: Partial<Horse>) {
    try {
      await setDoc(doc(db, COLLECTIONS.HORSES, id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `${COLLECTIONS.HORSES}/${id}`);
      throw e;
    }
  },

  async createHorse(data: Partial<Horse>) {
    try {
      const docRef = await addDoc(collection(db, COLLECTIONS.HORSES), { ...data, createdAt: serverTimestamp() });
      return docRef.id;
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, COLLECTIONS.HORSES);
      throw e;
    }
  },

  async updateStock(id: string, data: Partial<StockItem>) {
    try {
      await setDoc(doc(db, COLLECTIONS.STOCKS, id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `${COLLECTIONS.STOCKS}/${id}`);
      throw e;
    }
  },

  async createStock(data: Partial<StockItem>) {
    try {
      const docRef = await addDoc(collection(db, COLLECTIONS.STOCKS), { ...data, createdAt: serverTimestamp() });
      return docRef.id;
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, COLLECTIONS.STOCKS);
      throw e;
    }
  },

  async updateTransaction(id: string, data: Partial<TransactionData>) {
    try {
      await setDoc(doc(db, COLLECTIONS.TRANSACTIONS, id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `${COLLECTIONS.TRANSACTIONS}/${id}`);
      throw e;
    }
  },

  async createTransaction(data: Partial<TransactionData>) {
    try {
      const docRef = await addDoc(collection(db, COLLECTIONS.TRANSACTIONS), { ...data, createdAt: serverTimestamp() });
      return docRef.id;
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, COLLECTIONS.TRANSACTIONS);
      throw e;
    }
  }
};
