import { useState, useEffect, useCallback } from 'react';

export function useDirtySections() {
  const [dirtySections, setDirtySections] = useState<Set<string>>(new Set());

  const markDirty = useCallback((id: string) => {
    setDirtySections((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const clearDirty = useCallback((id: string) => {
    setDirtySections((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const clearAllDirty = useCallback(() => {
    setDirtySections(new Set());
  }, []);

  useEffect(() => {
    const count = dirtySections.size;
    if (count > 0) {
      localStorage.setItem('vitrine_dirty_count', String(count));
    } else {
      localStorage.removeItem('vitrine_dirty_count');
    }
  }, [dirtySections]);

  useEffect(() => {
    if (dirtySections.size === 0) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [dirtySections]);

  return { dirtySections, markDirty, clearDirty, clearAllDirty };
}
