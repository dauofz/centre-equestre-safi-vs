import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { doc, setDoc, addDoc, collection, getDocs, query, orderBy, limit, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError } from '../../lib/firebase';
import { OperationType } from '../../types';
import { TransactionForm } from './TransactionForm';
import { ModalShell } from './ModalShell';
import { useNotifications } from '../../context/NotificationContext';
import { useData } from '../../context/DataContext';
import { useHorsesList } from '../../hooks/queries';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  data?: any;
}

export function TransactionModal({ isOpen, onClose, data }: TransactionModalProps) {
  const { t } = useTranslation();
  const { showConfirm, showNotification } = useNotifications();
  const [formData, setFormData] = useState<any>(data || {});
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const { membersList } = useData();
  const availableHorses = useHorsesList();

  const { data: nextOrderNumber } = useQuery({
    queryKey: ['transactions', 'nextOrderNumber'],
    queryFn: async () => {
      const q = query(collection(db, 'transactions'), orderBy('orderNumber', 'desc'), limit(1));
      const snap = await getDocs(q);
      if (snap.empty) return 1;
      return (Number(snap.docs[0].data().orderNumber) || 0) + 1;
    },
    enabled: isOpen && !data,
    staleTime: 0, // toujours refetch à chaque ouverture de modale
  });

  useEffect(() => {
    if (isOpen) {
      setError(null);
      document.body.style.overflow = 'hidden';
      document.body.classList.add('modal-open');
      if (data) {
        const flattened = { ...data };
        if (data.companyDetails) {
          flattened.companyName = data.companyDetails.name;
          flattened.taxId = data.companyDetails.taxId;
          flattened.companyAddress = data.companyDetails.address;
          flattened.companyIban = data.companyDetails.iban;
          flattened.companyBank = data.companyDetails.bank;
          flattened.companyCountry = data.companyDetails.country;
          flattened.companyType = data.companyDetails.type;
          flattened.companyEmail = data.companyDetails.email;
          flattened.companyPhone = data.companyDetails.phone;
          flattened.companyWhatsapp = data.companyDetails.isWhatsapp;
          flattened.isCompany = true;
        }
        setFormData(flattened);
      } else {
        setFormData({ type: '', category: '', title: '', lines: [], totalTTC: 0, amountPaid: 0, status: 'pending', isCompany: false });
      }
      setIsDirty(false);
    }
    return () => {
      document.body.style.overflow = '';
      document.body.classList.remove('modal-open');
    };
  }, [data, isOpen]);

  useEffect(() => {
    if (nextOrderNumber && !data) {
      setFormData((prev: any) => ({ ...prev, orderNumber: nextOrderNumber }));
    }
  }, [nextOrderNumber, data]);

  useEffect(() => {
    if (isOpen) {
      if (data) setIsDirty(JSON.stringify(formData) !== JSON.stringify(data));
      else { setIsDirty(formData.lines?.length > 0); setError(null); }
    }
  }, [formData, data, isOpen]);

  const handleClose = () => { onClose(); setIsDirty(false); };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      const errors: string[] = [];
      if (!formData.title?.trim()) errors.push(t('modals.errorTitleRequired'));
      if (!formData.type) errors.push(t('modals.errorTypeRequired'));
      if (!formData.category) errors.push(t('modals.errorCategoryRequired'));

      if (formData.type !== 'payment') {
        if (!formData.lines || formData.lines.length === 0) {
          errors.push(t('modals.errorLinesRequired'));
        } else {
          formData.lines.forEach((line: any, idx: number) => {
            if (!line.designation?.trim()) errors.push(`${t('modals.errorDesignationRequired')} (${idx + 1})`);
            if (line.unitPrice === undefined || line.unitPrice === null || isNaN(line.unitPrice) || line.unitPrice < 0) errors.push(`${t('modals.errorPriceInvalid')} (${idx + 1})`);
            if (line.quantity === undefined || line.quantity === null || isNaN(line.quantity) || line.quantity <= 0) errors.push(`${t('modals.errorQuantityInvalid')} (${idx + 1})`);
          });
        }
      }

      if (formData.isCompany) {
        if (!formData.companyName?.trim()) errors.push(t('modals.errorCompanyNameRequired'));
        if (!formData.companyAddress?.trim()) errors.push(t('modals.errorCompanyAddressRequired'));
      } else {
        if (!formData.memberUid && !formData.userId && !formData.supplier?.trim()) {
          errors.push(formData.type === 'expense' ? t('modals.errorSupplierRequired') : t('modals.errorMemberRequired'));
        }
      }

      if (errors.length > 0) { setError(errors.join("\n")); setLoading(false); return; }

      const transData = {
        ...formData,
        userId: formData.userId || formData.memberUid || null,
        memberUid: formData.memberUid || formData.userId || null,
        amount: Number(formData.totalTTC || 0),
        updatedAt: serverTimestamp(),
        status: formData.status || 'pending'
      };

      if (data?.id) await setDoc(doc(db, 'transactions', data.id), transData, { merge: true });
      else await addDoc(collection(db, 'transactions'), { ...transData, createdAt: serverTimestamp() });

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
        try { await deleteDoc(doc(db, 'transactions', data.id)); showNotification({ message: t('deleteSuccess') }); onClose(); }
        catch (err) { handleFirestoreError(err, OperationType.DELETE, 'transaction'); }
        finally { setLoading(false); }
      }
    });
  };

  const isNew = !data?.id;

  const footerExtra = (
    <div className="flex flex-col gap-0.5">
      <span className="text-[8px] font-black uppercase text-olive/30 tracking-[0.2em]">{t('modals.total')}</span>
      <span className="text-xl md:text-3xl font-black text-olive">{(formData.totalTTC || 0).toLocaleString()} <span className="text-[10px] md:text-sm text-olive/40 font-serif italic select-none">MAD</span></span>
    </div>
  );

  return (
    <ModalShell isOpen={isOpen} onClose={handleClose} type="transaction"
      title={isNew ? (t('modals.addTransaction') || "Nouvelle Transaction") : (t('modals.editTransaction') || "Modifier la Transaction")}
      error={error} loading={loading} isSuccess={isSuccess} isFormValid={isDirty} isNew={isNew}
      footerExtra={footerExtra} onSave={handleSubmit} onDelete={confirmDelete}>
      <TransactionForm formData={formData} setFormData={setFormData} members={membersList} horses={availableHorses} />
    </ModalShell>
  );
}
