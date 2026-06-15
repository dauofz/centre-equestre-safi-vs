import {
  writeBatch,
  doc,
  setDoc,
  addDoc,
  deleteDoc,
  serverTimestamp,
  collection,
} from 'firebase/firestore';
import { db, handleFirestoreError } from '../../lib/firebase';
import { COLLECTIONS } from '../../constants/showcase';
import { ShowcaseSection } from '../../types/showcase';
import { OperationType } from '../../types';

/**
 * Firestore service for showcase site_sections operations.
 * Encapsulates all direct Firestore calls to keep hooks and components
 * free from database coupling.
 */
export const sectionService = {
  /**
   * Batch-update the order of multiple sections (used after drag & drop).
   */
  async reorderSections(sections: ShowcaseSection[]): Promise<void> {
    try {
      const batch = writeBatch(db);
      sections.forEach((section, idx) => {
        const docRef = doc(db, COLLECTIONS.SITE_SECTIONS, section.id);
        batch.update(docRef, { order: (idx + 1) * 10 });
      });
      await batch.commit();
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, COLLECTIONS.SITE_SECTIONS);
      throw e;
    }
  },

  /**
   * Save a section. If it has an `id`, updates it; otherwise creates a new document.
   * Returns the saved section data.
   */
  async saveSection(section: ShowcaseSection): Promise<ShowcaseSection> {
    try {
      const sectionData: any = {
        ...section,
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

      return sectionData;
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

        const sectionData: Record<string, any> = {
          ...section,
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
};
