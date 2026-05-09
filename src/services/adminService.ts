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

export const adminService = {
  // Members
  async updateMember(uid: string, data: Partial<Member>) {
    try {
      await setDoc(doc(db, 'members', uid), { ...data, updatedAt: serverTimestamp() }, { merge: true });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `members/${uid}`);
      throw e;
    }
  },

  async deleteMember(uid: string) {
    try {
      await deleteDoc(doc(db, 'members', uid));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `members/${uid}`);
      throw e;
    }
  },

  // Horses
  async updateHorse(id: string, data: Partial<Horse>) {
    try {
      await setDoc(doc(db, 'horses', id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `horses/${id}`);
      throw e;
    }
  },

  async createHorse(data: Partial<Horse>) {
    try {
      const docRef = await addDoc(collection(db, 'horses'), { ...data, createdAt: serverTimestamp() });
      return docRef.id;
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, 'horses');
      throw e;
    }
  },

  // Stock
  async updateStock(id: string, data: Partial<StockItem>) {
    try {
      await setDoc(doc(db, 'stocks', id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `stocks/${id}`);
      throw e;
    }
  },

  async createStock(data: Partial<StockItem>) {
    try {
      const docRef = await addDoc(collection(db, 'stocks'), { ...data, createdAt: serverTimestamp() });
      return docRef.id;
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, 'stocks');
      throw e;
    }
  },

  // Transactions
  async updateTransaction(id: string, data: Partial<TransactionData>) {
    try {
      await setDoc(doc(db, 'transactions', id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `transactions/${id}`);
      throw e;
    }
  },

  async createTransaction(data: Partial<TransactionData>) {
    try {
      const docRef = await addDoc(collection(db, 'transactions'), { ...data, createdAt: serverTimestamp() });
      return docRef.id;
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, 'transactions');
      throw e;
    }
  }
};
