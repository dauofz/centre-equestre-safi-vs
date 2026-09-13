import { 
  collection, 
  getDocs, 
  writeBatch, 
  doc, 
  serverTimestamp, 
  Timestamp,
  query,
  orderBy,
  limit,
  startAfter,
  where,
  QueryDocumentSnapshot
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { exportToJSON, importFromJSON, importFromCSV } from '../lib/utils';
import { COLLECTIONS as FIRESTORE_COLLECTIONS } from '../constants/firestore';

const COLLECTIONS = [
  FIRESTORE_COLLECTIONS.MEMBERS,
  FIRESTORE_COLLECTIONS.HORSES,
  FIRESTORE_COLLECTIONS.STOCKS,
  FIRESTORE_COLLECTIONS.LESSONS,
  FIRESTORE_COLLECTIONS.TRANSACTIONS,
  FIRESTORE_COLLECTIONS.NEWS,
  FIRESTORE_COLLECTIONS.SHOWCASE_SETTINGS
];

export interface PaginatedResult<T> {
  items: T[];
  lastDoc: QueryDocumentSnapshot | null;
  hasMore: boolean;
}

export async function getPaginatedData<T>(
  collName: string, 
  pageSize: number = 20, 
  lastVisible: QueryDocumentSnapshot | null = null,
  sortBy: string = 'createdAt',
  order: 'asc' | 'desc' = 'desc',
  filters: { field: string, operator: any, value: any }[] = []
): Promise<PaginatedResult<T>> {
  try {
    let q = query(
      collection(db, collName), 
      orderBy(sortBy, order), 
      limit(pageSize)
    );

    filters.forEach(f => {
      q = query(q, where(f.field, f.operator, f.value));
    });

    if (lastVisible) {
      q = query(q, startAfter(lastVisible));
    }

    const snapshot = await getDocs(q);
    const items = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as T));
    const lastDoc = snapshot.docs[snapshot.docs.length - 1] || null;

    return {
      items,
      lastDoc,
      hasMore: snapshot.docs.length === pageSize
    };
  } catch (error) {
    console.error(`Error fetching paginated ${collName}:`, error);
    throw error;
  }
}

export async function exportAllData() {
  try {
    const allData: Record<string, any[]> = {};
    
    for (const collName of COLLECTIONS) {
      const snap = await getDocs(collection(db, collName));
      allData[collName] = snap.docs.map(d => ({
        id: d.id,
        ...d.data()
      }));
    }

    const timestamp = new Date().toISOString().split('T')[0];
    exportToJSON(allData, `ces_backup_${timestamp}`);
    return true;
  } catch (error) {
    console.error('Export failed:', error);
    throw error;
  }
}

export async function importAllData(file: File) {
  try {
    const data = await importFromJSON(file);
    if (!data || typeof data !== 'object') throw new Error('Invalid backup file');

    for (const [collName, items] of Object.entries(data)) {
      if (!Array.isArray(items)) continue;
      
      const batch = writeBatch(db);
      items.forEach((item: any) => {
        const { id, ...rest } = item;
        const docRef = id ? doc(db, collName, id) : doc(collection(db, collName));
        
        // Convert ISO dates back to Timestamps if needed
        const processedData = { ...rest };
        Object.keys(processedData).forEach(key => {
          const val = processedData[key];
          if (typeof val === 'string' && val.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/)) {
            processedData[key] = Timestamp.fromDate(new Date(val));
          }
        });

        batch.set(docRef, {
          ...processedData,
          importedAt: serverTimestamp()
        }, { merge: true });
      });
      await batch.commit();
    }
    return true;
  } catch (error) {
    console.error('Import failed:', error);
    throw error;
  }
}

export async function importCollection(collName: string, file: File) {
  try {
    let items: any[] = [];
    if (file.name.endsWith('.json')) {
      items = await importFromJSON(file);
    } else if (file.name.endsWith('.csv')) {
      items = await importFromCSV(file);
    } else {
      throw new Error('Unsupported file format');
    }

    if (!Array.isArray(items)) {
       if (typeof items === 'object') items = [items];
       else throw new Error('Invalid data format');
    }

    const batch = writeBatch(db);
    items.forEach((item: any) => {
      const { id, ...rest } = item;
      const docRef = id ? doc(db, collName, id) : doc(collection(db, collName));
      
      batch.set(docRef, {
        ...rest,
        updatedAt: serverTimestamp(),
        status: rest.status || 'active'
      }, { merge: true });
    });

    await batch.commit();
    return true;
  } catch (error) {
    console.error(`Import to ${collName} failed:`, error);
    throw error;
  }
}
