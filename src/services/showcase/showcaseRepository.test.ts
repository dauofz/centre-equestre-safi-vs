import { describe, it, expect, vi, beforeEach } from 'vitest';
import { showcaseRepository } from './showcaseRepository';
import type { ShowcaseSection } from '../../types/showcase';

// ─── Hoisted mocks (defined before vi.mock to survive hoisting) ─────────────

const { mockBatch, mockDocRef, mockQuery, mockCollection, mockOnSnapshot } = vi.hoisted(() => {
  const batch = {
    update: vi.fn(),
    set: vi.fn(),
    commit: vi.fn(),
    delete: vi.fn(),
  };
  const docRef = vi.fn((_db: any, _collection: string, id?: string) => ({
    id: id || 'auto-id',
    path: `${_collection}/${id || 'auto-id'}`,
  }));
  const queryInst = vi.fn((_collection: any, ...constraints: any[]) => ({
    // For orderBy we just return the query instance itself
  }));
  const collectionInst = vi.fn((_db: any, path: string) => path);
  const onSnapshotFn = vi.fn((_query: any, callback: (snap: any) => void) => {
    // Simulate an immediate snapshot with empty data
    callback({ docs: [] });
    return () => {}; // unsubscribe
  });
  return { mockBatch: batch, mockDocRef: docRef, mockQuery: queryInst, mockCollection: collectionInst, mockOnSnapshot: onSnapshotFn };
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
  collection: mockCollection,
  query: mockQuery,
  orderBy: vi.fn((field: string, direction: string) => ({ field, direction })),
  onSnapshot: mockOnSnapshot,
  getDocs: vi.fn(),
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

describe('showcaseRepository', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('saveSection', () => {
    it('calls setDoc when section has an id', async () => {
      await showcaseRepository.saveSection(mockSection);

      const { setDoc } = await import('firebase/firestore');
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

    it('calls addDoc when section has no id', async () => {
      const { addDoc, setDoc } = await import('firebase/firestore');
      const newSection = { ...mockSection, id: '' as any };
      await showcaseRepository.saveSection(newSection);

      expect(addDoc).toHaveBeenCalledOnce();
      expect(setDoc).not.toHaveBeenCalled();
    });
  });

  describe('getSections', () => {
    it('returns mapped sections from snapshot', async () => {
      // Mock the snapshot.get to return our data
      const { getDocs } = await import('firebase/firestore');
      (getDocs as any).mockResolvedValueOnce({
        docs: sectionsMock.map(sec => ({
          id: sec.id,
          data: () => sec,
        })),
      });

      const result = await showcaseRepository.getSections();
      expect(result).toHaveLength(3);
      expect(result[0]).toMatchObject(mockSection);
      expect(result[1]).toMatchObject(sectionsMock[1]);
      expect(result[2]).toMatchObject(sectionsMock[2]);
    });
  });

  describe('subscribeSections', () => {
    it('calls onSnapshot and returns unsubscribe', async () => {
      const callback = vi.fn();
      const unsubscribe = showcaseRepository.subscribeSections(callback);
      expect(unsubscribe).toBeTypeOf('function');

      const { onSnapshot } = await import('firebase/firestore');
      expect(onSnapshot).toHaveBeenCalledOnce();
      // The callback should have been invoked with an empty snapshot (as mocked)
      expect(callback).toHaveBeenCalledWith([]);

      // Call unsubscribe to ensure it's a function
      unsubscribe();
    });
  });

  describe('deleteSection', () => {
    it('calls deleteDoc with correct ref', async () => {
      await showcaseRepository.deleteSection('sec-1');

      const { deleteDoc } = await import('firebase/firestore');
      expect(deleteDoc).toHaveBeenCalledOnce();
      expect(deleteDoc).toHaveBeenCalledWith(expect.objectContaining({ id: 'sec-1' }));
    });
  });

  describe('toggleSectionActive', () => {
    it('calls setDoc with isActive and updatedAt', async () => {
      await showcaseRepository.toggleSectionActive('sec-1', false);

      const { setDoc } = await import('firebase/firestore');
      expect(setDoc).toHaveBeenCalledOnce();
      const [docRef, data, options] = (setDoc as any).mock.calls[0];

      expect(docRef).toEqual(expect.objectContaining({ id: 'sec-1' }));
      expect(data).toMatchObject({ isActive: false, metadata: { updatedAt: expect.any(Object) } });
      expect(options).toEqual({ merge: true });
    });
  });

  describe('saveAllSections', () => {
    it('writes each section in a batch', async () => {
      await showcaseRepository.saveAllSections(sectionsMock);

      const { writeBatch } = await import('firebase/firestore');
      expect(writeBatch).toHaveBeenCalledOnce();
      expect(mockBatch.set).toHaveBeenCalledTimes(3);
      expect(mockBatch.commit).toHaveBeenCalledOnce();
    });

    it('skips sections without id', async () => {
      const consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const sectionsWithMissingId = [
        sectionsMock[0],
        { ...sectionsMock[1], id: '' as any },
        sectionsMock[2],
      ];

      await showcaseRepository.saveAllSections(sectionsWithMissingId);

      expect(mockBatch.set).toHaveBeenCalledTimes(2);
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        '⚠️ saveAllSections skipped a section without id:',
        'heritage_split',
      );
      consoleWarnSpy.mockRestore();
    });
  });

  describe('clear', () => {
    it('deletes all documents', async () => {
      // Mock getDocs to return two docs
      const { getDocs, writeBatch } = await import('firebase/firestore');
      (getDocs as any).mockResolvedValueOnce({
        docs: [
          { ref: { id: 'doc1' } },
          { ref: { id: 'doc2' } },
        ],
      });

      await showcaseRepository.clear();

      expect(getDocs).toHaveBeenCalledOnce();
      expect(writeBatch).toHaveBeenCalledOnce();
      expect(mockBatch.delete).toHaveBeenCalledTimes(2);
      expect(mockBatch.commit).toHaveBeenCalledOnce();
    });
  });

  describe('seedSections', () => {
    it('writes each section with visibility and metadata', async () => {
      const sectionsToSeed = [
        { type: 'hero_fullscreen', order: 10, isActive: true, content: {}, layout: {}, effects: {} },
        { type: 'values_marquee', order: 20, isActive: false, content: {}, layout: {}, effects: {}, data: {} },
      ];

      await showcaseRepository.seedSections(sectionsToSeed as any);

      const { writeBatch } = await import('firebase/firestore');
      expect(writeBatch).toHaveBeenCalledOnce();
      expect(mockBatch.set).toHaveBeenCalledTimes(2);
      expect(mockBatch.commit).toHaveBeenCalledOnce();

      // Check first call data includes visibility and metadata
      const firstCallData = mockBatch.set.mock.calls[0][1];
      expect(firstCallData).toMatchObject({
        visibility: 'all',
        metadata: { author: 'system', createdAt: expect.any(Object), updatedAt: expect.any(Object) },
      });
    });
  });
});