import { 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  serverTimestamp, 
} from 'firebase/firestore';
import { db, handleFirestoreError } from '../lib/firebase';
import { OperationType, Horse, Member, StockItem, TransactionData } from '../types';
import { COLLECTIONS } from '../constants/firestore';
import { HorseOwnershipService } from './horseOwnershipService';

export const adminService = {
  async updateMember(uid: string, data: Partial<Member>) {
    try {
      await HorseOwnershipService.saveMember(db, uid, data as any);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `${COLLECTIONS.MEMBERS}/${uid}`);
      throw e;
    }
  },

  async deleteMember(uid: string) {
    try {
      await HorseOwnershipService.deleteMember(db, uid);
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `${COLLECTIONS.MEMBERS}/${uid}`);
      throw e;
    }
  },

  async updateHorse(id: string, data: Partial<Horse>) {
    try {
      await HorseOwnershipService.saveHorse(db, id, data as any);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `${COLLECTIONS.HORSES}/${id}`);
      throw e;
    }
  },

  async createHorse(data: Partial<Horse>) {
    try {
      return await HorseOwnershipService.saveHorse(db, undefined, data as any);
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
