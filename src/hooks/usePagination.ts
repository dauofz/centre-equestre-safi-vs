import { useState, useEffect, useCallback } from 'react';
import { QueryDocumentSnapshot } from 'firebase/firestore';
import { getPaginatedData, PaginatedResult } from '../services/dataService';

interface UsePaginationOptions {
  pageSize?: number;
  sortBy?: string;
  order?: 'asc' | 'desc';
}

export function usePagination<T>(collName: string, options: UsePaginationOptions = {}) {
  const { pageSize = 20, sortBy = 'createdAt', order = 'desc' } = options;
  
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot | null>(null);
  const [hasMore, setHasMore] = useState(false);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getPaginatedData<T>(collName, pageSize, null, sortBy, order);
      setItems(result.items);
      setLastDoc(result.lastDoc);
      setHasMore(result.hasMore);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, [collName, pageSize, sortBy, order]);

  const loadMore = useCallback(async () => {
    if (!hasMore || loading || !lastDoc) return;
    
    setLoading(true);
    try {
      const result = await getPaginatedData<T>(collName, pageSize, lastDoc, sortBy, order);
      setItems(prev => [...prev, ...result.items]);
      setLastDoc(result.lastDoc);
      setHasMore(result.hasMore);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, [collName, pageSize, lastDoc, hasMore, loading, sortBy, order]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  return {
    items,
    loading,
    error,
    hasMore,
    loadMore,
    refresh: loadInitial
  };
}
