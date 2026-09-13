import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { doc, setDoc, addDoc, collection, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError } from '../../lib/firebase';
import { OperationType } from '../../types';
import { LessonForm } from './LessonForm';
import { ModalShell } from './ModalShell';
import { useNotifications } from '../../context/NotificationContext';
import { useData } from '../../context/DataContext';

interface LessonModalProps {
  isOpen: boolean;
  onClose: () => void;
  data?: any;
}

export function LessonModal({ isOpen, onClose, data }: LessonModalProps) {
  const { t } = useTranslation();
  const { showConfirm, showNotification } = useNotifications();
  const [formData, setFormData] = useState<any>(data || {});
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const { membersList } = useData();
  const instructors = membersList.filter((m: any) => m.roles?.includes('instructor') || m.roles?.includes('admin'));

  useEffect(() => {
    if (isOpen) {
      setError(null);
      document.body.style.overflow = 'hidden';
      document.body.classList.add('modal-open');
      setFormData(data ? { ...data } : {});
      setIsDirty(false);
    }
    return () => {
      document.body.style.overflow = '';
      document.body.classList.remove('modal-open');
    };
  }, [data, isOpen]);

  useEffect(() => {
    if (isOpen) {
      if (data) setIsDirty(JSON.stringify(formData) !== JSON.stringify(data));
      else { setIsDirty(Object.keys(formData).length > 0); setError(null); }
    }
  }, [formData, data, isOpen]);

  const handleClose = () => { onClose(); setIsDirty(false); };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      const lessonData = { ...formData, updatedAt: serverTimestamp() };
      if (data?.id) await setDoc(doc(db, 'lessons', data.id), lessonData, { merge: true });
      else await addDoc(collection(db, 'lessons'), lessonData);
      setIsSuccess(true);
      setTimeout(() => { onClose(); setIsSuccess(false); }, 1000);
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue.");
    } finally { setLoading(false); }
  };

  const confirmDelete = () => {
    showConfirm({
      title: t('confirmDeleteTitle'), message: t('confirmDeleteText'), confirmLabel: t('confirm_delete'), type: 'danger',
      onConfirm: async () => {
        setLoading(true);
        try { await deleteDoc(doc(db, 'lessons', data.id)); showNotification({ message: t('deleteSuccess') }); onClose(); }
        catch (err) { handleFirestoreError(err, OperationType.DELETE, 'lesson'); }
        finally { setLoading(false); }
      }
    });
  };

  const isNew = !data?.id;

  return (
    <ModalShell isOpen={isOpen} onClose={handleClose} type="lesson"
      title={isNew ? (t('modals.addLesson') || "Nouvelle Séance") : (t('modals.editLesson') || "Modifier la Séance")}
      error={error} loading={loading} isSuccess={isSuccess} isFormValid={isDirty} isNew={isNew}
      isWide={false} onSave={handleSubmit} onDelete={confirmDelete}>
      <LessonForm formData={formData} setFormData={setFormData} instructors={instructors} />
    </ModalShell>
  );
}
