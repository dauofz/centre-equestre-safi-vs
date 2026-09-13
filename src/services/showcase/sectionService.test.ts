import { describe, it, expect, vi, beforeEach } from 'vitest';
import { sectionService } from './sectionService';
import type { ShowcaseSection } from '../../types/showcase';

// ─── Hoisted mocks (defined before vi.mock to survive hoisting) ─────────────

const { mockBatch, mockDocRef } = vi.hoisted(() => {
  const batch = {
    update: vi.fn(),
    set: vi.fn(),
    commit: vi.fn(),
  };
  const docRef = vi.fn((_db: any, _collection: string, id?: string) => ({
    id: id || 'auto-id',
    path: `${_collection}/${id || 'auto-id'}`,
  }));
  return { mockBatch: batch, mockDocRef: docRef };
});

const mockHandleFirestoreError = vi.hoisted(() => vi.fn());

// ─── Mocks ───────────────────────────────────────────────────────────────────

vi.mock('firebase/firestore', () => ({
  writeBatch: vi.fn(() => mockBatch),
  doc: mockDocRef,
  setDoc: vi.fn(),
  addDoc: vi.fn(),
  deleteDoc: vi.fn(),
  serverTimestamp: vi.fn(() => ({ seconds: Date.now() / 1000, nanoseconds: 0 })),
  collection: vi.fn((_db: any, path: string) => path),
}));

vi.mock('../../lib/firebase', () => ({
  db: { app: {}, firestore: {} },
  handleFirestoreError: (...args: any[]) => mockHandleFirestoreError(...args),
}));

// ─── Sample Data ────────────────────────────────────────────────────────────

const mockSection: ShowcaseSection = {
  id: 'sec-1',
  type: 'hero_fullscreen',
  order: 10,
  isActive: true,
  visibility: 'all',
  content: {
    title: { fr: 'Titre', en: 'Title', es: '', ar: '' },
  },
  layout: { bgType: 'dark', alignment: 'center', containerWidth: 'full', spacing: 'large' },
  effects: { scrollAnimation: 'fade', hoverEffect: 'none', duration: 800 },
  metadata: {
    createdAt: { seconds: 1000, nanoseconds: 0 } as any,
    updatedAt: { seconds: 2000, nanoseconds: 0 } as any,
  },
};

const sectionsMock: ShowcaseSection[] = [
  mockSection,
  { ...mockSection, id: 'sec-2', type: 'heritage_split', order: 20 },
  { ...mockSection, id: 'sec-3', type: 'bento_services', order: 30 },
];

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('sectionService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── reorderSections ────────────────────────────────────────────────────

  describe('reorderSections', () => {
    it('creates a batch write and updates order for each section', async () => {
      await sectionService.reorderSections(sectionsMock);

      const { writeBatch } = await import('firebase/firestore');
      expect(writeBatch).toHaveBeenCalledOnce();
      expect(mockBatch.update).toHaveBeenCalledTimes(3);

      expect(mockBatch.update).toHaveBeenNthCalledWith(
        1, expect.objectContaining({ id: 'sec-1' }), { order: 10 },
      );
      expect(mockBatch.update).toHaveBeenNthCalledWith(
        2, expect.objectContaining({ id: 'sec-2' }), { order: 20 },
      );
      expect(mockBatch.update).toHaveBeenNthCalledWith(
        3, expect.objectContaining({ id: 'sec-3' }), { order: 30 },
      );
      expect(mockBatch.commit).toHaveBeenCalledOnce();
    });

    it('calculates order based on index: (idx + 1) * 10', async () => {
      const twoSections = sectionsMock.slice(0, 2);
      await sectionService.reorderSections(twoSections);

      expect(mockBatch.update).toHaveBeenNthCalledWith(1, expect.anything(), { order: 10 });
      expect(mockBatch.update).toHaveBeenNthCalledWith(2, expect.anything(), { order: 20 });
    });

    it('calls handleFirestoreError and re-throws on failure', async () => {
      const error = new Error('Firestore write failed');
      mockBatch.commit.mockRejectedValueOnce(error);

      await expect(sectionService.reorderSections(sectionsMock)).rejects.toThrow(error);
      expect(mockHandleFirestoreError).toHaveBeenCalled();
    });
  });

  // ── saveSection ──────────────────────────────────────────────────────────

  describe('saveSection', () => {
    it('calls setDoc with merged data when section has an id', async () => {
      const { setDoc } = await import('firebase/firestore');
      await sectionService.saveSection(mockSection);

      expect(setDoc).toHaveBeenCalledOnce();
      const [docRef, data, options] = (setDoc as any).mock.calls[0];

      expect(docRef).toEqual(expect.objectContaining({ id: 'sec-1' }));
      expect(data).toMatchObject({
        id: 'sec-1',
        type: 'hero_fullscreen',
        content: expect.any(Object),
      });
      expect(data.metadata).toMatchObject({ author: 'admin', updatedAt: expect.any(Object) });
      expect(options).toEqual({ merge: true });
    });

    it('calls addDoc when section has no id (new section)', async () => {
      const { addDoc, setDoc } = await import('firebase/firestore');
      const newSection = { ...mockSection, id: '' as any };
      await sectionService.saveSection(newSection);

      expect(addDoc).toHaveBeenCalledOnce();
      expect(setDoc).not.toHaveBeenCalled();
    });

    it('strips undefined values from section data', async () => {
      const sectionWithUndefined = { ...mockSection, extraField: undefined, anotherField: undefined };
      await sectionService.saveSection(sectionWithUndefined);

      const { setDoc } = await import('firebase/firestore');
      const savedData = (setDoc as any).mock.calls[0][1];
      expect(savedData).not.toHaveProperty('extraField');
      expect(savedData).not.toHaveProperty('anotherField');
    });

    it('preserves createdAt from section.metadata.createdAt', async () => {
      await sectionService.saveSection(mockSection);

      const { setDoc } = await import('firebase/firestore');
      const savedData = (setDoc as any).mock.calls[0][1];

      // createdAt should come from section.metadata.createdAt, not serverTimestamp
      expect(savedData.metadata.createdAt).toEqual({ seconds: 1000, nanoseconds: 0 });
    });

    it('uses serverTimestamp for createdAt when section has no metadata', async () => {
      const { serverTimestamp } = await import('firebase/firestore');
      const { metadata, ...sectionNoMeta } = mockSection;
      await sectionService.saveSection(sectionNoMeta as ShowcaseSection);

      expect(serverTimestamp).toHaveBeenCalled();
    });

    it('calls handleFirestoreError and re-throws on failure', async () => {
      const { setDoc } = await import('firebase/firestore');
      const error = new Error('Permission denied');
      (setDoc as any).mockRejectedValueOnce(error);

      await expect(sectionService.saveSection(mockSection)).rejects.toThrow();
      expect(mockHandleFirestoreError).toHaveBeenCalled();
    });
  });

  // ── deleteSection ────────────────────────────────────────────────────────

  describe('deleteSection', () => {
    it('calls deleteDoc with the correct document reference', async () => {
      const { deleteDoc } = await import('firebase/firestore');
      await sectionService.deleteSection('sec-1');

      expect(deleteDoc).toHaveBeenCalledOnce();
      expect(deleteDoc).toHaveBeenCalledWith(expect.objectContaining({ id: 'sec-1' }));
    });

    it('calls handleFirestoreError and re-throws on failure', async () => {
      const { deleteDoc } = await import('firebase/firestore');
      const error = new Error('Delete failed');
      (deleteDoc as any).mockRejectedValueOnce(error);

      await expect(sectionService.deleteSection('sec-1')).rejects.toThrow(error);
      expect(mockHandleFirestoreError).toHaveBeenCalled();
    });
  });

  // ── toggleSectionActive ────────────────────────────────────────────────────

  describe('toggleSectionActive', () => {
    it('calls setDoc with isActive flag and updatedAt metadata', async () => {
      const { setDoc, serverTimestamp } = await import('firebase/firestore');
      await sectionService.toggleSectionActive('sec-1', false);

      expect(setDoc).toHaveBeenCalledOnce();
      const [docRef, data, options] = (setDoc as any).mock.calls[0];

      expect(docRef).toEqual(expect.objectContaining({ id: 'sec-1' }));
      expect(data).toMatchObject({ isActive: false, metadata: { updatedAt: expect.any(Object) } });
      expect(options).toEqual({ merge: true });
      expect(serverTimestamp).toHaveBeenCalled();
    });

    it('toggles to true when called with true', async () => {
      await sectionService.toggleSectionActive('sec-1', true);

      const { setDoc } = await import('firebase/firestore');
      const data = (setDoc as any).mock.calls[0][1];
      expect(data.isActive).toBe(true);
    });

    it('calls handleFirestoreError and re-throws on failure', async () => {
      const { setDoc } = await import('firebase/firestore');
      const error = new Error('Toggle failed');
      (setDoc as any).mockRejectedValueOnce(error);

      await expect(sectionService.toggleSectionActive('sec-1', true)).rejects.toThrow(error);
      expect(mockHandleFirestoreError).toHaveBeenCalled();
    });
  });

  // ── saveAllSections ──────────────────────────────────────────────────────

  describe('saveAllSections', () => {
    it('saves all sections in a single batch', async () => {
      const { writeBatch } = await import('firebase/firestore');
      await sectionService.saveAllSections(sectionsMock);

      expect(writeBatch).toHaveBeenCalledOnce();
      expect(mockBatch.set).toHaveBeenCalledTimes(3);
      expect(mockBatch.commit).toHaveBeenCalledOnce();
    });

    it('writes each section with metadata and merge: true', async () => {
      await sectionService.saveAllSections(sectionsMock);

      for (const call of mockBatch.set.mock.calls) {
        const [, data, options] = call;
        expect(data).toMatchObject({ metadata: { author: 'admin', updatedAt: expect.any(Object) } });
        expect(options).toEqual({ merge: true });
      }
    });

    it('skips sections without an id with a warning', async () => {
      const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const sectionsWithMissingId = [
        sectionsMock[0],
        { ...sectionsMock[1], id: '' as any },
        sectionsMock[2],
      ];

      await sectionService.saveAllSections(sectionsWithMissingId);

      expect(mockBatch.set).toHaveBeenCalledTimes(2);
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        '⚠️ saveAllSections skipped a section without id:',
        'heritage_split',
      );
      consoleWarnSpy.mockRestore();
    });

    it('strips undefined values before saving', async () => {
      const sectionsWithUndefined = [{ ...sectionsMock[0], nullableField: undefined }];
      await sectionService.saveAllSections(sectionsWithUndefined);

      const savedData = mockBatch.set.mock.calls[0][1];
      expect(savedData).not.toHaveProperty('nullableField');
    });

    it('preserves createdAt from section.metadata.createdAt in saveAllSections', async () => {
      await sectionService.saveAllSections(sectionsMock);

      const savedData = mockBatch.set.mock.calls[0][1];
      expect(savedData.metadata.createdAt).toEqual({ seconds: 1000, nanoseconds: 0 });
    });

    it('calls handleFirestoreError and re-throws on failure', async () => {
      const error = new Error('Batch write failed');
      mockBatch.commit.mockRejectedValueOnce(error);

      await expect(sectionService.saveAllSections(sectionsMock)).rejects.toThrow(error);
      expect(mockHandleFirestoreError).toHaveBeenCalled();
    });
  });
});