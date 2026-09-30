import React, { useState, useEffect, useMemo, Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { X, Save, User as UserIcon, Trophy as HorseIcon, Package, Calendar, DollarSign, ShieldAlert, Lock, Check, AlertTriangle, Share2, Loader2 } from 'lucide-react';
import { Button } from './ui/Button';
import { cn } from '../lib/utils';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { doc, getDoc, setDoc, addDoc, collection, getDocs, query, orderBy, limit, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError } from '../lib/firebase';
import { OperationType, Horse } from '../types';
import { ModalHeader } from './admin/shared/ModalHeader';
import { ModalFooter } from './admin/shared/ModalFooter';

const MemberForm = lazy(() => import('./modals/MemberForm').then(m => ({ default: m.MemberForm })));
const StockForm = lazy(() => import('./modals/StockForm').then(m => ({ default: m.StockForm })));
const TransactionForm = lazy(() => import('./modals/TransactionForm').then(m => ({ default: m.TransactionForm })));
const LessonForm = lazy(() => import('./modals/LessonForm').then(m => ({ default: m.LessonForm })));
const HorseForm = lazy(() => import('./modals/HorseForm').then(m => ({ default: m.HorseForm })));

import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useData } from '../context/DataContext';
import { invitationService } from '../services/invitationService';
import { HorseOwnershipService } from '../services/horseOwnershipService';
import { PlanningService } from '../services/planning/planningService';
import { mapFormDataToLessonWriteInput, mapLessonToFormData } from '../services/planning/lessonFormMapper';

interface ManagementModalsProps {
  type: 'member' | 'horse' | 'transaction' | 'stock' | 'lesson';
  isOpen: boolean;
  onClose: () => void;
  data?: any;
}

export default function ManagementModals({ type, isOpen, onClose, data }: ManagementModalsProps) {
  const { t } = useTranslation();
  const { member: currentUser } = useAuth();
  const { showConfirm, showNotification } = useNotifications();
  const { roles: customRoles } = useData();
  const [formData, setFormData] = useState<any>(data || {});
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAddingHorse, setIsAddingHorse] = useState(false);
  const [memberFormBackup, setMemberFormBackup] = useState<any>(null);
  const [isCancellingLesson, setIsCancellingLesson] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const isMemberOrLesson = type === 'member' || type === 'lesson';
  const needsHorses = type === 'member' || type === 'lesson' || type === 'transaction';

  const { data: horsesData = [] } = useQuery<Horse[]>({
    queryKey: ['horses'],
    enabled: isOpen && (isMemberOrLesson || needsHorses),
  });
  const { data: membersData = [] } = useQuery<any[]>({
    queryKey: ['members'],
    enabled: isOpen && (type === 'transaction' || type === 'lesson' || type === 'horse' || isAddingHorse),
  });

  const { data: nextOrderNumber } = useQuery({
    queryKey: ['transactions', 'nextOrderNumber'],
    queryFn: async () => {
      const q = query(collection(db, 'transactions'), orderBy('orderNumber', 'desc'), limit(1));
      const snap = await getDocs(q);
      if (snap.empty) return 1;
      return (Number(snap.docs[0].data().orderNumber) || 0) + 1;
    },
    enabled: isOpen && !data && type === 'transaction',
    staleTime: 0, // toujours refetch à chaque ouverture de modale
  });

  const availableHorses = useMemo(
    () => [...horsesData].sort((a, b) => a.name.localeCompare(b.name)),
    [horsesData]
  );
  const members = useMemo(() => membersData, [membersData]);
  const instructors = useMemo(
    () => membersData.filter((m: any) => m.roles?.includes('instructor') || m.roles?.includes('admin')),
    [membersData]
  );

  const [modalTab, setModalTab] = useState<'identity' | 'modules' | 'alerts'>('identity');
  const [isDirty, setIsDirty] = useState(false);
  
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const idDocInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setIsAddingHorse(false);
      setMemberFormBackup(null);
      setIsCancellingLesson(false);
      setCancelReason('');
      setCancelError(null);
      document.body.style.overflow = 'hidden';
      document.body.classList.add('modal-open');
      if (data) {
        if (type === 'lesson') {
          setFormData(mapLessonToFormData(data));
        } else {
          // Flatten nested objects for form compatibility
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
        }
      } else {
        if (type === 'transaction') {
          setFormData({ 
            type: '', 
            category: '', 
            title: '',
            lines: [],
            totalTTC: 0,
            amountPaid: 0,
            status: 'pending',
            isCompany: false
          });
        } else if (type === 'horse') {
          setFormData({ status: 'Active', healthStatus: 'healthy', ownerType: 'CES' });
        } else {
          setFormData({ roles: ['rider'] });
        }
      }
      setModalTab('identity');
      setIsDirty(false);

    }
    return () => {
      document.body.style.overflow = '';
      document.body.classList.remove('modal-open');
    };
  }, [data, isOpen, type]);

  // Appliquer le prochain orderNumber quand le résultat arrive
  useEffect(() => {
    if (nextOrderNumber && !data && type === 'transaction') {
      setFormData((prev: any) => ({ ...prev, orderNumber: nextOrderNumber }));
    }
  }, [nextOrderNumber, data, type]);

  // Track dirty state
  useEffect(() => {
    if (isOpen && data) {
      const isDifferent = JSON.stringify(formData) !== JSON.stringify(data);
      setIsDirty(isDifferent);
    } else if (isOpen && !data) {
      // For new entries, it's dirty if formData is not empty/default
      const hasContent = type === 'transaction' 
        ? (formData.lines?.length > 0) // Only dirty if lines added or title changed significantly
        : Object.keys(formData).length > 1; 
      setIsDirty(hasContent);
      // Automatically clear error when opening
      setError(null);
    }
  }, [formData, data, isOpen, type]);

  const handleClose = () => {
    onClose();
    setIsDirty(false);
    setIsCancellingLesson(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, [field]: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Sub-form logic: if we are adding a horse from a member form
    if (isAddingHorse) {
      try {
        const ownerUid = memberFormBackup?.uid || memberFormBackup?.id || null;
        const ownerName = memberFormBackup?.displayName || null;
        const horseData = { 
          ...formData, 
          ownerType: 'Private',
          ownerId: ownerUid,
          owner: ownerName,
          updatedAt: serverTimestamp(),
          status: formData.status || 'Active'
        };
        const docRef = await addDoc(collection(db, 'horses'), { ...horseData, createdAt: serverTimestamp() });
        const newHorseId = docRef.id;
        
        queryClient.invalidateQueries({ queryKey: ['horses'] });
        queryClient.invalidateQueries({ queryKey: ['members'] });
        
        // Go back to member form
        const prevOwned = memberFormBackup?.ownedHorses || [];
        const nextOwned = [...prevOwned, newHorseId];
        const nextStatus = nextOwned.length > 1 ? 'many' : 'one';

        setFormData({
          ...memberFormBackup,
          ownershipStatus: memberFormBackup?.ownershipStatus === 'none' ? nextStatus : (memberFormBackup?.ownershipStatus || nextStatus),
          ownedHorses: nextOwned
        });
        setIsAddingHorse(false);
        setMemberFormBackup(null);
        showNotification({ message: t('modals.saveSuccess') || 'Cheval ajouté et rattaché' });
      } catch (err) {
        console.error(err);
        setError("Erreur lors de la création du cheval.");
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      if (type === 'member') {
        let age = 0;
        if (formData.birthDate) {
          const today = new Date();
          const birthDate = new Date(formData.birthDate);
          age = today.getFullYear() - birthDate.getFullYear();
          const m = today.getMonth() - birthDate.getMonth();
          if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
          }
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
        
        const memberIdToSave = data?.uid || formData.uid;
        const savedMemberId = await HorseOwnershipService.saveMember(
          db,
          memberIdToSave,
          memberData,
          data?.ownedHorses || []
        );

        if (formData.createMemberAccess) {
          const recipient = isMinor ? {
            name: formData.tutor1?.name || formData.tutor1Name || '',
            email: formData.tutor1?.email || formData.tutor1Email || '',
            phone: formData.tutor1?.phone || formData.tutor1Phone || ''
          } : {
            name: formData.displayName || '',
            email: formData.email || '',
            phone: formData.phone || ''
          };

          if (recipient.email) {
            await invitationService.createInvitation(savedMemberId, recipient, formData.roles || ['rider']);
            showNotification({ message: "Invitation d'activation envoyée." });
          } else {
            showNotification({ message: "Email manquant pour l'activation.", type: 'error' });
          }
        }

        queryClient.invalidateQueries({ queryKey: ['horses'] });
        queryClient.invalidateQueries({ queryKey: ['members'] });
      } else if (type === 'transaction') {
        const parseDate = (val: any) => {
          if (!val) return new Date();
          if (val.toDate) return val.toDate();
          return new Date(val);
        };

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
              if (line.unitPrice === undefined || line.unitPrice === null || isNaN(line.unitPrice) || line.unitPrice < 0) {
                errors.push(`${t('modals.errorPriceInvalid')} (${idx + 1})`);
              }
              if (line.quantity === undefined || line.quantity === null || isNaN(line.quantity) || line.quantity <= 0) {
                errors.push(`${t('modals.errorQuantityInvalid')} (${idx + 1})`);
              }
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

        if (errors.length > 0) {
          setError(errors.join("\n"));
          setLoading(false);
          return;
        }

        const transData = {
          ...formData,
          userId: formData.userId || formData.memberUid || null,
          memberUid: formData.memberUid || formData.userId || null,
          amount: Number(formData.totalTTC || 0),
          updatedAt: serverTimestamp(),
          status: formData.status || 'pending'
        };

        if (data?.id) {
          await setDoc(doc(db, 'transactions', data.id), transData, { merge: true });
        } else {
          await addDoc(collection(db, 'transactions'), { ...transData, createdAt: serverTimestamp() });
        }
      } else if (type === 'stock') {
        const stockData = { ...formData, updatedAt: serverTimestamp() };
        if (data?.id) await setDoc(doc(db, 'stocks', data.id), stockData, { merge: true });
        else await addDoc(collection(db, 'stocks'), stockData);
      } else if (type === 'lesson') {
        const lessonInput = mapFormDataToLessonWriteInput(formData);
        await PlanningService.saveLesson(db, data?.id, lessonInput);
      } else if (type === 'horse') {
        const horseData = { ...formData, status: formData.status || 'Active' };
        await HorseOwnershipService.saveHorse(
          db,
          data?.id,
          horseData,
          data?.ownerId
        );

        queryClient.invalidateQueries({ queryKey: ['horses'] });
        queryClient.invalidateQueries({ queryKey: ['members'] });
      }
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
    if (type === 'lesson') {
      // Les séances ne supportent pas l'archivage direct : rediriger vers l'annulation avec motif
      setIsCancellingLesson(true);
      setCancelReason('');
      setCancelError(null);
      return;
    }
    if (!data?.id && !data?.uid) return;
    setLoading(true);
    try {
      const coll = type === 'member' ? 'members' : type === 'horse' ? 'horses' : type === 'stock' ? 'stocks' : 'transactions';
      await setDoc(doc(db, coll, data.id || data.uid), { status: 'Archived', updatedAt: serverTimestamp() }, { merge: true });
      setIsSuccess(true);
      setTimeout(() => { onClose(); setIsSuccess(false); }, 1000);
    } catch (err) { handleFirestoreError(err, OperationType.UPDATE, type); }
    finally { setLoading(false); }
  };

  const handleExecuteCancelLesson = async () => {
    const trimmed = cancelReason.trim();
    if (trimmed.length < 3) {
      setCancelError("Le motif d'annulation doit comporter au moins 3 caractères.");
      return;
    }

    setLoading(true);
    setCancelError(null);
    try {
      await PlanningService.cancelLesson(db, data?.id || data?.uid, trimmed);
      showNotification({ message: t('planning:modals.cancelSuccess', { defaultValue: 'Séance annulée avec succès.' }) });
      setIsSuccess(true);
      setTimeout(() => {
        onClose();
        setIsSuccess(false);
        setIsCancellingLesson(false);
      }, 1000);
    } catch (err: any) {
      setCancelError(err.message || "Une erreur est survenue lors de l'annulation.");
    } finally {
      setLoading(false);
    }
  };

  const confirmDelete = () => {
    if (type === 'lesson') {
      setIsCancellingLesson(true);
      setCancelReason('');
      setCancelError(null);
      return;
    }

    showConfirm({
      title: t('confirmDeleteTitle'),
      message: t('confirmDeleteText'),
      confirmLabel: t('confirm_delete'),
      type: 'danger',
      onConfirm: async () => {
        setLoading(true);
        try {
          if (type === 'horse') {
            await HorseOwnershipService.deleteHorse(db, data.id || data.uid);
          } else if (type === 'member') {
            await HorseOwnershipService.deleteMemberWithHorses(db, data.id || data.uid);
          } else {
            const coll = type === 'stock' ? 'stocks' : 'transactions';
            await deleteDoc(doc(db, coll, data.id || data.uid));
          }
          queryClient.invalidateQueries({ queryKey: ['horses'] });
          queryClient.invalidateQueries({ queryKey: ['members'] });
          showNotification({ message: t('deleteSuccess') });
          onClose();
        } catch (err) { handleFirestoreError(err, OperationType.DELETE, type); }
        finally { setLoading(false); }
      }
    });
  };

  const renderForm = () => {
    const commonProps = { formData, setFormData };
    const formFallback = (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-olive animate-spin" />
      </div>
    );
    
    const formContent = (() => {
      if (isAddingHorse) return <HorseForm {...commonProps} members={members} fileInputRef={fileInputRef as React.RefObject<HTMLInputElement>} handleFileChange={handleFileChange} />;
      switch (type) {
        case 'member': return <MemberForm {...commonProps} modalTab={modalTab} error={error} handleFileChange={handleFileChange} fileInputRef={fileInputRef as React.RefObject<HTMLInputElement>} idDocInputRef={idDocInputRef as React.RefObject<HTMLInputElement>} customRoles={customRoles} onOpenHorseForm={() => { setMemberFormBackup(formData); setFormData({ status: 'Active', ownerType: 'Private' }); setIsAddingHorse(true); setError(null); }} />;
        case 'horse': return <HorseForm {...commonProps} members={members} fileInputRef={fileInputRef as React.RefObject<HTMLInputElement>} handleFileChange={handleFileChange} />;
        case 'stock': return <StockForm {...commonProps} />;
        case 'transaction': return <TransactionForm {...commonProps} members={members} horses={availableHorses} />;
        case 'lesson': return <LessonForm {...commonProps} instructors={instructors} />;
        default: return null;
      }
    })();
    
    return <Suspense fallback={formFallback}>{formContent}</Suspense>;
  };

  if (!isOpen) return null;
  const isNew = !data?.uid && !data?.id;

  const checkValidity = () => {
    if (type === 'member' && !isAddingHorse) {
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

    if (type === 'horse' || isAddingHorse) {
      if (!isDirty) return false;
      if (!formData.name?.trim()) return false;
      return true;
    }

    return isDirty;
  };

  const isFormValid = checkValidity();

  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[10000] flex items-center justify-center p-4 md:p-6 bg-olive/40 backdrop-blur-md" onClick={handleClose}>
        <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} onClick={(e) => e.stopPropagation()} className={cn("bg-cream w-full rounded-[40px] shadow-2xl border border-white/50 overflow-hidden flex flex-col max-h-[90vh]", (type !== 'lesson') ? "max-w-6xl md:max-w-[1200px]" : "max-w-2xl")}>
          <ModalHeader
            type={type}
            isNew={isNew}
            isAddingHorse={isAddingHorse}
            formData={formData}
            onClose={handleClose}
          />

          {type === 'member' && !isAddingHorse && (
            <div className="flex border-b border-olive/10 px-6 gap-6 overflow-x-auto no-scrollbar bg-white/50 shrink-0">
              {[{ id: 'identity', label: t('modals.identite'), icon: UserIcon }, { id: 'modules', label: t('modals.accesGroupes'), icon: Lock, hidden: !(formData.roles || []).some((r: any) => r !== 'rider' && r !== 'tuteur') }, { id: 'alerts', label: t('modals.alerts'), icon: ShieldAlert, hidden: !(formData.roles || []).some((r: any) => r !== 'rider' && r !== 'tuteur') }].filter(t => !t.hidden).map(tTab => (
                <button key={tTab.id} type="button" onClick={() => setModalTab(tTab.id as any)} className={cn("py-4 flex items-center gap-2 border-b-2 transition-all text-[9px] font-black uppercase tracking-widest whitespace-nowrap", modalTab === tTab.id ? "border-gold text-gold" : "border-transparent text-olive/30 hover:text-olive/60")}>
                  <tTab.icon className="w-3 h-3" />{tTab.label}
                </button>
              ))}
            </div>
          )}

          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <div className="p-6 md:p-8">
              {error && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mb-6 p-5 rounded-[24px] bg-rose-50 border-2 border-rose-100 flex items-start gap-4 text-rose-700 shadow-sm">
                  <ShieldAlert className="w-6 h-6 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-[11px] font-black uppercase tracking-[0.1em]">{t('modals.error')}</p>
                    <p className="text-xs font-bold leading-relaxed whitespace-pre-line opacity-80">{error.startsWith('modals.') ? t(error) : error}</p>
                  </div>
                </motion.div>
              )}

              {/* Dialogue d'annulation de séance avec saisie réelle du motif */}
              {isCancellingLesson && (
                <div className="mb-6 p-5 rounded-3xl bg-rose-50 border-2 border-rose-200 space-y-4">
                  <div className="flex items-center justify-between text-rose-800">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-rose-600" />
                      <h4 className="font-bold text-sm uppercase tracking-wide">
                        {t('planning:modals.cancelConfirmTitle', { defaultValue: "Annuler cette séance" })}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsCancellingLesson(false)}
                      className="p-1 hover:bg-rose-100 rounded-full text-rose-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-rose-700">
                    {t('planning:modals.cancelWarning', { defaultValue: "L'annulation est définitive mais conserve l'historique des cavaliers inscrits. Veuillez indiquer un motif obligatoire (≥ 3 caractères)." })}
                  </p>

                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-rose-800/80">
                      {t('planning:modals.cancelReasonLabel', { defaultValue: "Motif d'annulation *" })}
                    </label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      placeholder={t('planning:modals.cancelReasonPlaceholder', { defaultValue: "Ex : Météo défavorable, indisponibilité moniteur..." })}
                      className="w-full bg-white rounded-xl border border-rose-300 focus:ring-2 focus:ring-rose-500 py-2.5 px-3 text-sm font-semibold text-rose-950"
                      value={cancelReason}
                      onChange={e => {
                        setCancelReason(e.target.value);
                        if (cancelError && e.target.value.trim().length >= 3) {
                          setCancelError(null);
                        }
                      }}
                    />
                    {cancelError && (
                      <p className="text-xs text-rose-600 font-bold">{cancelError}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsCancellingLesson(false)}
                      className="px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 rounded-xl"
                    >
                      {t('common:cancel', { defaultValue: "Abandonner" })}
                    </button>
                    <button
                      type="button"
                      disabled={loading || cancelReason.trim().length < 3}
                      onClick={handleExecuteCancelLesson}
                      className="px-5 py-2 text-xs font-black uppercase tracking-wider bg-rose-600 hover:bg-rose-700 text-white rounded-xl disabled:opacity-50 shadow-md transition-all"
                    >
                      {loading ? t('common:loading', { defaultValue: "Traitement..." }) : t('planning:modals.confirmCancelAction', { defaultValue: "Confirmer l'annulation" })}
                    </button>
                  </div>
                </div>
              )}
              <form id="management-form" noValidate onSubmit={handleSubmit} className="space-y-8">{renderForm()}</form>
            </div>
          </div>

          <ModalFooter
            type={type}
            isNew={isNew}
            isAddingHorse={isAddingHorse}
            loading={loading}
            isSuccess={isSuccess}
            isFormValid={isFormValid}
            formData={formData}
            onClose={handleClose}
            onConfirmDelete={confirmDelete}
            onArchive={handleArchive}
            onBackToMember={isAddingHorse ? () => {
              setIsAddingHorse(false);
              setFormData(memberFormBackup);
              setMemberFormBackup(null);
              setError(null);
            } : undefined}
          />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
