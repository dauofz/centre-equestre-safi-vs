import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { doc, setDoc, addDoc, collection, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError } from '../../lib/firebase';
import { OperationType } from '../../types';
import { HorseForm } from './HorseForm';
import { ModalShell } from './ModalShell';
import { useNotifications } from '../../context/NotificationContext';
import { getHorseValidationSchema, type HorseFormValues } from '../../lib/validation';

interface HorseModalProps {
  isOpen: boolean;
  onClose: () => void;
  data?: any;
}

export function HorseModal({ isOpen, onClose, data }: HorseModalProps) {
  const { t } = useTranslation();
  const { showConfirm, showNotification } = useNotifications();
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Initialisation de React Hook Form avec validation Zod
  const horseSchema = getHorseValidationSchema(t);
  const methods = useForm<HorseFormValues>({
    resolver: zodResolver(horseSchema) as any,
    defaultValues: {
      name: '',
      breed: '',
      sex: undefined,
      birthDate: '',
      coatColor: '',
      sire: '',
      dam: '',
      microchip: '',
      passportNumber: '',
      status: 'Active',
      ownerType: 'CES',
      healthStatus: 'healthy',
      portraitUrl: '',
      height: undefined,
      notes: '',
      tags: '',
    },
  });

  const {
    reset,
    handleSubmit,
    formState: { isDirty, isValid },
  } = methods;

  // Réinitialiser le formulaire à l'ouverture
  useEffect(() => {
    if (isOpen) {
      setError(null);
      document.body.style.overflow = 'hidden';
      document.body.classList.add('modal-open');

      if (data) {
        reset({
          name: data.name || '',
          breed: data.breed || '',
          sex: data.sex || undefined,
          birthDate: data.birthDate || '',
          coatColor: data.coatColor || '',
          sire: data.sire || '',
          dam: data.dam || '',
          microchip: data.microchip || '',
          passportNumber: data.passportNumber || '',
          status: data.status || 'Active',
          ownerType: data.ownerType || 'CES',
          healthStatus: data.healthStatus || 'healthy',
          portraitUrl: data.portraitUrl || '',
          height: data.height || undefined,
          notes: data.notes || '',
          tags: data.tags || '',
        });
      } else {
        reset({
          name: '',
          breed: '',
          status: 'Active',
          healthStatus: 'healthy',
          ownerType: 'CES',
        });
      }
    }
    return () => {
      document.body.style.overflow = '';
      document.body.classList.remove('modal-open');
    };
  }, [data, isOpen, reset]);

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => methods.setValue(field as any, reader.result as string, { shouldDirty: true });
        reader.readAsDataURL(file);
      }
    },
    [methods]
  );

  const onSubmit = async (formValues: HorseFormValues) => {
    setLoading(true);
    setError(null);
    try {
      const horseData = {
        ...formValues,
        updatedAt: serverTimestamp(),
      };
      if (data?.id) {
        await setDoc(doc(db, 'horses', data.id), horseData, { merge: true });
      } else {
        await addDoc(collection(db, 'horses'), { ...horseData, createdAt: serverTimestamp() });
      }
      setIsSuccess(true);
      setTimeout(() => {
        onClose();
        setIsSuccess(false);
      }, 1000);
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  const handleArchive = async () => {
    if (!data?.id) return;
    setLoading(true);
    try {
      await setDoc(doc(db, 'horses', data.id), { status: 'Archived', updatedAt: serverTimestamp() }, { merge: true });
      setIsSuccess(true);
      setTimeout(() => {
        onClose();
        setIsSuccess(false);
      }, 1000);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'horse');
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = () => {
    showConfirm({
      title: t('confirmDeleteTitle'),
      message: t('confirmDeleteText'),
      confirmLabel: t('confirm_delete'),
      type: 'danger',
      onConfirm: async () => {
        setLoading(true);
        try {
          await deleteDoc(doc(db, 'horses', data.id));
          showNotification({ message: t('deleteSuccess') });
          onClose();
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, 'horse');
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const isNew = !data?.id;
  // Le formulaire est valide si sale (modifié) ET valide (Zod)
  const isFormValid = (isNew || isDirty) && isValid;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={handleClose}
      type="horse"
      title={isNew ? t('modals.newHorse') || 'Nouveau Cheval' : t('modals.editHorse') || 'Édition Cheval'}
      error={error}
      loading={loading}
      isSuccess={isSuccess}
      isFormValid={isFormValid}
      isNew={isNew}
      onSave={handleSubmit(onSubmit)}
      onDelete={confirmDelete}
      onArchive={handleArchive}
    >
      <FormProvider {...methods}>
        <HorseForm
          fileInputRef={fileInputRef as React.RefObject<HTMLInputElement>}
          handleFileChange={handleFileChange}
        />
      </FormProvider>
    </ModalShell>
  );
}
