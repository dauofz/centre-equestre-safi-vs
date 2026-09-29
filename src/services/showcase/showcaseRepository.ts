import {
  writeBatch,
  doc,
  setDoc,
  addDoc,
  deleteDoc,
  serverTimestamp,
  collection,
  query,
  orderBy,
  onSnapshot,
  getDocs,
} from 'firebase/firestore';
import { db, handleFirestoreError } from '../../lib/firebase';
import { COLLECTIONS } from '../../constants/showcase';
import { ShowcaseSection } from '../../types/showcase';
import { OperationType } from '../../types';
import type { Unsubscribe } from 'firebase/firestore';
import { sanitizeSectionForFirestore } from './sectionMediaNormalizer';

/**
 * Repository encapsulating all Firestore access for the showcase module.
 */
export const showcaseRepository = {
  /**
   * Get all sections (ordered).
   */
  async getSections(): Promise<ShowcaseSection[]> {
    const q = query(collection(db, COLLECTIONS.SITE_SECTIONS), orderBy('order', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as ShowcaseSection[];
  },

  /**
   * Reorder sections in batch.
   */
  async reorderSections(sections: ShowcaseSection[]): Promise<void> {
    try {
      const batch = writeBatch(db);
      sections.forEach((section, index) => {
        if (!section.id) return;
        const ref = doc(db, COLLECTIONS.SITE_SECTIONS, section.id);
        batch.update(ref, {
          order: (index + 1) * 10,
        });
      });
      await batch.commit();
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, COLLECTIONS.SITE_SECTIONS);
      throw e;
    }
  },

  /**
   * Subscribe to real-time updates of sections.
   * @param onUpdate Callback called with the latest snapshot.
   * @returns Unsubscribe function.
   */
  subscribeSections(onUpdate: (sections: ShowcaseSection[]) => void): () => void {
    const q = query(collection(db, COLLECTIONS.SITE_SECTIONS), orderBy('order', 'asc'));
    const unsub = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as ShowcaseSection[];
      onUpdate(data);
    });
    return unsub;
  },

  /**
   * Save a section. If it has an `id`, updates it; otherwise creates a new document.
   * Returns nothing (void).
   */
  async saveSection(section: ShowcaseSection): Promise<void> {
    try {
      const sanitized = sanitizeSectionForFirestore(section);
      const sectionData: any = {
        ...sanitized,
        metadata: {
          createdAt: section.metadata?.createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
          author: 'admin',
        },
      };

      // Strip undefined values to avoid Firestore errors
      Object.keys(sectionData).forEach((key: string) => {
        if (sectionData[key] === undefined) delete sectionData[key];
      });

      // Check document size (Firestore limit is 1MB)
      const docSize = new TextEncoder().encode(JSON.stringify(sectionData)).length;
      if (docSize > 1048576) {
        throw new Error(`Document trop volumineux (${Math.round(docSize / 1024)} KB). La taille maximale Firestore est 1 MB. Supprimez les images lourdes ou utilisez des URLs externes.`);
      }

      if (section.id) {
        await setDoc(
          doc(db, COLLECTIONS.SITE_SECTIONS, section.id),
          sectionData,
          { merge: true },
        );
      } else {
        await addDoc(collection(db, COLLECTIONS.SITE_SECTIONS), sectionData);
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, COLLECTIONS.SITE_SECTIONS);
      throw e;
    }
  },

  /**
   * Delete a section by its document ID.
   */
  async deleteSection(id: string): Promise<void> {
    try {
      await deleteDoc(doc(db, COLLECTIONS.SITE_SECTIONS, id));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `${COLLECTIONS.SITE_SECTIONS}/${id}`);
      throw e;
    }
  },

  /**
   * Toggle the `isActive` flag on a section.
   */
  async toggleSectionActive(id: string, isActive: boolean): Promise<void> {
    try {
      await setDoc(
        doc(db, COLLECTIONS.SITE_SECTIONS, id),
        {
          isActive,
          metadata: {
            updatedAt: serverTimestamp(),
          },
        },
        { merge: true },
      );
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `${COLLECTIONS.SITE_SECTIONS}/${id}`);
      throw e;
    }
  },

  /**
   * Save ALL sections in a single atomic batch write.
   * Validates that every section has an `id` before committing.
   */
  async saveAllSections(sections: ShowcaseSection[]): Promise<void> {
    try {
      const batch = writeBatch(db);

      sections.forEach((section) => {
        if (!section.id) {
          console.warn('⚠️ saveAllSections skipped a section without id:', section.type);
          return;
        }

        const sanitized = sanitizeSectionForFirestore(section);
        const sectionData: Record<string, any> = {
          ...sanitized,
          metadata: {
            createdAt: section.metadata?.createdAt || serverTimestamp(),
            updatedAt: serverTimestamp(),
            author: 'admin',
          },
        };

        // Strip undefined values to avoid Firestore errors
        Object.keys(sectionData).forEach((key: string) => {
          if (sectionData[key] === undefined) delete sectionData[key];
        });

        const docRef = doc(db, COLLECTIONS.SITE_SECTIONS, section.id);
        batch.set(docRef, sectionData, { merge: true });
      });

      await batch.commit();
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, COLLECTIONS.SITE_SECTIONS);
      throw e;
    }
  },

  /**
   * Remove all sections from the collection.
   */
  async clear(): Promise<void> {
    const snap = await (await import('firebase/firestore')).getDocs(
      query(collection(db, COLLECTIONS.SITE_SECTIONS))
    );
    const batch = writeBatch(db);
    (snap.docs || snap).forEach((doc: any) => batch.delete(doc.ref));
    await batch.commit();
  },

  /**
   * Seed the showcase with default sections (used by seed.ts).
   * @param sections Array of section data without IDs.
   */
  async seedSections(sections: Omit<ShowcaseSection, 'id'>[]): Promise<void> {
    const batch = writeBatch(db);
    sections.forEach((section) => {
      const newDocRef = doc(collection(db, COLLECTIONS.SITE_SECTIONS));
      batch.set(newDocRef, {
        ...section,
        visibility: 'all',
        metadata: {
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          author: 'system',
        },
      });
    });
    await batch.commit();
  },
};