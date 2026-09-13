import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { doc, setDoc, addDoc, collection, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError } from '../../lib/firebase';
import { OperationType } from '../../types';
import { StockForm } from './StockForm';
import { ModalShell } from './ModalShell';
import { useNotifications } from '../../context/NotificationContext';

interface StockModalProps {
  isOpen: boolean;
  onClose: () => void;
  data?: any;
}

export function StockModal({ isOpen, onClose, data }: StockModalProps) {
  const { t } = useTranslation();
  const { showConfirm, showNotification } = useNotifications();
  const [formData, setFormData] = useState<any>(data || {});
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);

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
      const stockData = { ...formData, updatedAt: serverTimestamp() };
      if (data?.id) await setDoc(doc(db, 'stocks', data.id), stockData, { merge: true });
      else await addDoc(collection(db, 'stocks'), stockData);
      setIsSuccess(true);
      setTimeout(() => { onClose(); setIsSuccess(false); }, 1000);
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue.");
    } finally { setLoading(false); }
  };

  const handleArchive = async () => {
    if (!data?.id) return;
    setLoading(true);
    try {
      await setDoc(doc(db, 'stocks', data.id), { status: 'Archived', updatedAt: serverTimestamp() }, { merge: true });
      setIsSuccess(true);
      setTimeout(() => { onClose(); setIsSuccess(false); }, 1000);
    } catch (err) { handleFirestoreError(err, OperationType.UPDATE, 'stock'); }
    finally { setLoading(false); }
  };

  const confirmDelete = () => {
    showConfirm({
      title: t('confirmDeleteTitle'), message: t('confirmDeleteText'), confirmLabel: t('confirm_delete'), type: 'danger',
      onConfirm: async () => {
        setLoading(true);
        try { await deleteDoc(doc(db, 'stocks', data.id)); showNotification({ message: t('deleteSuccess') }); onClose(); }
        catch (err) { handleFirestoreError(err, OperationType.DELETE, 'stock'); }
        finally { setLoading(false); }
      }
    });
  };

  const isNew = !data?.id;

  return (
    <ModalShell isOpen={isOpen} onClose={handleClose} type="stock"
      title={isNew ? (t('modals.newitem') || "Nouvel Article") : (t('modals.editItem') || "Modifier l'Article")}
      error={error} loading={loading} isSuccess={isSuccess} isFormValid={isDirty} isNew={isNew}
      isWide={false} onSave={handleSubmit} onDelete={confirmDelete} onArchive={handleArchive}>
      <StockForm formData={formData} setFormData={setFormData} />
    </ModalShell>
  );
}
