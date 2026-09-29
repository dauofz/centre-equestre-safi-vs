import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { User as UserIcon, Lock, ShieldAlert } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { doc, setDoc, addDoc, collection, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError } from '../../lib/firebase';
import { OperationType, Horse } from '../../types';
import { MemberForm } from './MemberForm';
import { ModalShell } from './ModalShell';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { useData } from '../../context/DataContext';
import { invitationService } from '../../services/invitationService';
import { HorseForm } from './HorseForm';
import { HorseOwnershipService } from '../../services/horseOwnershipService';

interface MemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  data?: any;
}

export function MemberModal({ isOpen, onClose, data }: MemberModalProps) {
  const { t } = useTranslation();
  const { showConfirm, showNotification } = useNotifications();
  const { roles: customRoles } = useData();
  const [formData, setFormData] = useState<any>(data || {});
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { data: horsesData = [] } = useQuery<Horse[]>({
    queryKey: ['horses'],
    enabled: isOpen,
  });
  const availableHorses = useMemo(
    () => [...horsesData].sort((a, b) => a.name.localeCompare(b.name)),
    [horsesData]
  );

  const [modalTab, setModalTab] = useState<'identity' | 'modules' | 'alerts'>('identity');
  const [isDirty, setIsDirty] = useState(false);
  const [isAddingHorse, setIsAddingHorse] = useState(false);
  const [memberFormBackup, setMemberFormBackup] = useState<any>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const idDocInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setIsAddingHorse(false);
      setMemberFormBackup(null);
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
        setFormData({ roles: ['rider'] });
      }
      setModalTab('identity');
      setIsDirty(false);
    }
    return () => {
      document.body.style.overflow = '';
      document.body.classList.remove('modal-open');
    };
  }, [data, isOpen]);

  useEffect(() => {
    if (isOpen && data) {
      setIsDirty(JSON.stringify(formData) !== JSON.stringify(data));
    } else if (isOpen && !data) {
      setIsDirty(Object.keys(formData).length > 1);
      setError(null);
    }
  }, [formData, data, isOpen]);

  const handleClose = () => { onClose(); setIsDirty(false); };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setFormData({ ...formData, [field]: reader.result as string });
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    if (isAddingHorse) {
      try {
        const horseData = { ...formData, status: formData.status || 'Active' };
        const horseId = await HorseOwnershipService.saveHorse(db, undefined, horseData);
        queryClient.invalidateQueries({ queryKey: ['horses'] });
        setFormData({ ...memberFormBackup, ownedHorses: [...(memberFormBackup.ownedHorses || []), horseId] });
        setIsAddingHorse(false);
        setMemberFormBackup(null);
        showNotification({ message: t('modals.saveSuccess') || 'Cheval ajouté' });
      } catch (err) {
        console.error(err);
        setError("Erreur lors de la création du cheval.");
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      let age = 0;
      if (formData.birthDate) {
        const today = new Date();
        const birthDate = new Date(formData.birthDate);
        age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
      }
      const isMinor = formData.birthDate && age < 18;
      const isStaff = (formData.roles || []).some((r: string) => r !== 'rider' && r !== 'tuteur');

      if (!formData.displayName?.trim()) throw new Error('nameRequired');
      if (!formData.birthDate) throw new Error('birthDateRequired');
      if (formData.galop === undefined || formData.galop === null) throw new Error('galopRequired');
      if (isStaff && !formData.email) throw new Error('emailRequiredForStaff');
      if (!isMinor && !isStaff && !formData.phone?.trim()) throw new Error('emailOrPhoneRequired');

      // Adulte : adresse postale, code postal, ville, pays obligatoires
      if (!isMinor && !isStaff) {
        if (!formData.address?.trim()) throw new Error('addressRequired');
        if (!formData.zipCode?.trim()) throw new Error('zipCodeRequired');
        if (!formData.city?.trim()) throw new Error('cityRequired');
        if (!formData.country?.trim()) throw new Error('countryRequired');
      }
      // Discipline obligatoire pour tous
      if (!formData.discipline?.trim()) throw new Error('disciplineRequired');

      if (isMinor) {
        const t1 = formData.tutor1 || {};
        const t2 = formData.tutor2 || {};
        const hasValidT1 = t1.name?.trim() && t1.phone?.trim() && t1.address?.trim() && t1.zipCode?.trim() && t1.city?.trim() && t1.country?.trim();
        const hasValidT2 = t2.name?.trim() && t2.phone?.trim() && t2.address?.trim() && t2.zipCode?.trim() && t2.city?.trim() && t2.country?.trim();
        if (!hasValidT1 && !hasValidT2) throw new Error('tuteurRequired');
      }

      if (formData.ownershipStatus === 'one') {
        if (!formData.ownedHorses || formData.ownedHorses.length !== 1) throw new Error('horseSelectionInvalid');
      } else if (formData.ownershipStatus === 'many') {
        if (!formData.ownedHorses || formData.ownedHorses.length < 2) throw new Error('horseSelectionInvalid');
      }

      const memberData = {
        ...formData,
        createdAt: formData.createdAt || serverTimestamp(),
        updatedAt: serverTimestamp(),
        status: formData.status || 'active',
        isMinor: !!isMinor,
        age
      };

      const getRecipient = () => isMinor
        ? { name: formData.tutor1?.name || '', email: formData.tutor1?.email || '', phone: formData.tutor1?.phone || '' }
        : { name: formData.displayName || '', email: formData.email || '', phone: formData.phone || '' };

      const memberIdToSave = data?.uid || formData.uid;
      const savedMemberId = await HorseOwnershipService.saveMember(
        db,
        memberIdToSave,
        memberData,
        data?.ownedHorses || []
      );

      if (formData.createMemberAccess) {
        const recipient = getRecipient();
        if (recipient.email) {
          await invitationService.createInvitation(savedMemberId, recipient, formData.roles || ['rider']);
          showNotification({ message: "Invitation d'activation envoyée." });
        } else {
          showNotification({ message: "Email manquant pour l'activation.", type: 'error' });
        }
      }

      queryClient.invalidateQueries({ queryKey: ['horses'] });
      queryClient.invalidateQueries({ queryKey: ['members'] });

      setIsSuccess(true);
      setTimeout(() => { onClose(); setIsSuccess(false); }, 1000);
    } catch (err: any) {
      if (typeof err === 'string') setError(err);
      else if (['nameRequired', 'birthDateRequired', 'galopRequired', 'emailOrPhoneRequired', 'tuteurRequired', 'emailRequiredForStaff', 'horseSelectionInvalid', 'addressRequired', 'zipCodeRequired', 'cityRequired', 'countryRequired', 'disciplineRequired'].includes(err.message)) {
        setError(`modals.${err.message}`);
      } else setError(err.message || "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  const handleArchive = async () => {
    if (!data?.uid) return;
    setLoading(true);
    try {
      await setDoc(doc(db, 'members', data.uid), { status: 'Archived', updatedAt: serverTimestamp() }, { merge: true });
      setIsSuccess(true);
      setTimeout(() => { onClose(); setIsSuccess(false); }, 1000);
    } catch (err) { handleFirestoreError(err, OperationType.UPDATE, 'member'); }
    finally { setLoading(false); }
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
          await HorseOwnershipService.deleteMember(db, data.uid);
          queryClient.invalidateQueries({ queryKey: ['horses'] });
          queryClient.invalidateQueries({ queryKey: ['members'] });
          showNotification({ message: t('deleteSuccess') });
          onClose();
        } catch (err: any) {
          setError(err.message || "Erreur lors de la suppression");
          handleFirestoreError(err, OperationType.DELETE, 'member');
        }
        finally { setLoading(false); }
      }
    });
  };

  const getTitle = (): string => {
    const isNew = !data?.uid;
    if (isAddingHorse) return t('modals.addHorseAction') || "Nouveau Cheval";
    const isStaff = (formData.roles || []).some((r: any) => r !== 'rider' && r !== 'tuteur');
    if (isStaff) return isNew ? (t('modals.newStaffMember') || "Nouveau Membre Staff") : (t('modals.editStaffMember') || "Édition Membre Staff");
    return isNew ? (t('modals.newRider') || "Nouvel Adhérent") : (t('modals.editRider') || "Édition Adhérent");
  };

  const checkValidity = (): boolean => {
    if (!isAddingHorse) {
      if (!isDirty) return false;
      if (!formData.displayName?.trim()) return false;
      if (!formData.birthDate) return false;
      if (formData.galop === undefined || formData.galop === null) return false;

      let age = 0;
      if (formData.birthDate) {
        const today = new Date();
        const birthDate = new Date(formData.birthDate);
        age = today.getFullYear() - birthDate.getFullYear();
        if (today.getMonth() < birthDate.getMonth() || (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())) age--;
      }
      const isMinor = age < 18;
      const isStaff = (formData.roles || []).some((r: string) => r !== 'rider' && r !== 'tuteur');

      if (isStaff && !formData.email) return false;
      if (!isMinor && !isStaff && !formData.phone?.trim()) return false;

      // Adulte : adresse, code postal, ville, pays obligatoires
      if (!isMinor && !isStaff) {
        if (!formData.address?.trim()) return false;
        if (!formData.zipCode?.trim()) return false;
        if (!formData.city?.trim()) return false;
        if (!formData.country?.trim()) return false;
      }
      // Discipline obligatoire pour tous
      if (!formData.discipline?.trim()) return false;

      if (isMinor) {
        const t1 = formData.tutor1 || {};
        const t2 = formData.tutor2 || {};
        const hasValidT1 = t1.name?.trim() && t1.phone?.trim() && t1.address?.trim() && t1.zipCode?.trim() && t1.city?.trim() && t1.country?.trim();
        const hasValidT2 = t2.name?.trim() && t2.phone?.trim() && t2.address?.trim() && t2.zipCode?.trim() && t2.city?.trim() && t2.country?.trim();
        if (!hasValidT1 && !hasValidT2) return false;
      }

      if (formData.ownershipStatus === 'one') {
        if (!formData.ownedHorses || formData.ownedHorses.length !== 1) return false;
      } else if (formData.ownershipStatus === 'many') {
        if (!formData.ownedHorses || formData.ownedHorses.length < 2) return false;
      }

      return true;
    }
    if (isAddingHorse) {
      if (!isDirty) return false;
      if (!formData.name?.trim()) return false;
      return true;
    }
    return isDirty;
  };

  const isNew = !data?.uid;
  const tabs = !isAddingHorse
    ? [
        { id: 'identity', label: t('modals.identite'), icon: UserIcon },
        { id: 'modules', label: t('modals.accesGroupes'), icon: Lock, hidden: !(formData.roles || []).some((r: any) => r !== 'rider' && r !== 'tuteur') },
        { id: 'alerts', label: t('modals.alerts'), icon: ShieldAlert, hidden: !(formData.roles || []).some((r: any) => r !== 'rider' && r !== 'tuteur') },
      ]
    : undefined;

  const footerExtra = isAddingHorse ? (
    <button
      type="button"
      onClick={() => { setIsAddingHorse(false); setFormData(memberFormBackup); setMemberFormBackup(null); setError(null); }}
      className="text-[10px] font-black uppercase tracking-widest text-olive/40 hover:text-olive transition-all"
    >
      {t('modals.cancel')} ({t('modals.backToMember')})
    </button>
  ) : undefined;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={handleClose}
      type="member"
      title={getTitle()}
      error={error}
      loading={loading}
      isSuccess={isSuccess}
      isFormValid={checkValidity()}
      isNew={isNew}
      tabs={tabs}
      activeTab={modalTab}
      onTabChange={(tabId) => setModalTab(tabId as any)}
      footerExtra={footerExtra}
      onSave={handleSubmit}
      onDelete={confirmDelete}
      onArchive={handleArchive}
    >
      {isAddingHorse ? (
        <HorseForm formData={formData} setFormData={setFormData} fileInputRef={fileInputRef as React.RefObject<HTMLInputElement>} handleFileChange={handleFileChange} />
      ) : (
        <MemberForm
          formData={formData}
          setFormData={setFormData}
          modalTab={modalTab}
          error={error}
          handleFileChange={handleFileChange}
          fileInputRef={fileInputRef as React.RefObject<HTMLInputElement>}
          idDocInputRef={idDocInputRef as React.RefObject<HTMLInputElement>}
          customRoles={customRoles}
          onOpenHorseForm={() => { setMemberFormBackup(formData); setFormData({ status: 'Active' }); setIsAddingHorse(true); setError(null); }}
        />
      )}
    </ModalShell>
  );
}

