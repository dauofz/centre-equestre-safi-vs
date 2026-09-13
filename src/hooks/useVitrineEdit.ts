import { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNotifications } from '../context/NotificationContext';
import { useLocation } from 'react-router-dom';

export function useVitrineEdit({ isStaff, isAdmin, isSavingAll, dirtySections, onSaveAll }: {
  isStaff: boolean;
  isAdmin: boolean;
  isSavingAll: boolean;
  dirtySections: Set<string>;
  onSaveAll: () => void;
}) {
  const { t } = useTranslation();
  const { showNotification } = useNotifications();
  const location = useLocation();

  const [isEditMode, setIsEditMode] = useState(() => localStorage.getItem('vitrine_edit_mode') === 'true');
  const prevEditMode = useRef(isEditMode);
  const isHome = location.pathname === '/';

  useEffect(() => {
    localStorage.setItem('vitrine_edit_mode', String(isEditMode));
  }, [isEditMode]);

  useEffect(() => {
    if (prevEditMode.current !== isEditMode) {
      showNotification({
        message: isEditMode ? t('editModeEnabled') : t('editModeDisabled'),
        type: isEditMode ? 'success' : 'info',
      });
      prevEditMode.current = isEditMode;
    }
  }, [isEditMode, showNotification, t]);

  const handleToggleEditMode = useCallback(() => {
    setIsEditMode((prev) => !prev);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'KeyE' || !(e.ctrlKey || e.metaKey)) return;
      if (!isHome) return;
      if (!isStaff && !isAdmin) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable) return;
      e.preventDefault();
      handleToggleEditMode();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isHome, isStaff, isAdmin, handleToggleEditMode]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'KeyS' || !e.shiftKey || !(e.ctrlKey || e.metaKey)) return;
      if (!isHome) return;
      if (!isStaff && !isAdmin) return;
      if (dirtySections.size === 0 || isSavingAll) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable) return;
      e.preventDefault();
      onSaveAll();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isHome, isStaff, isAdmin, dirtySections, isSavingAll, onSaveAll]);

  return { isEditMode, handleToggleEditMode, isHome };
}
