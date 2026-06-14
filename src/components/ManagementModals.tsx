import React, { useState, useEffect, useMemo, Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { X, Save, User as UserIcon, Trophy as HorseIcon, Package, Calendar, DollarSign, ShieldAlert, Lock, Check, AlertTriangle, Share2, Loader2 } from 'lucide-react';
import { Button } from './ui/Button';
import { cn } from '../lib/utils';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { doc, setDoc, addDoc, collection, getDocs, query, orderBy, limit, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError } from '../lib/firebase';
import { OperationType, Horse } from '../types';

const MemberForm = lazy(() => import('./modals/MemberForm').then(m => ({ default: m.MemberForm })));
const StockForm = lazy(() => import('./modals/StockForm').then(m => ({ default: m.StockForm })));
const TransactionForm = lazy(() => import('./modals/TransactionForm').then(m => ({ default: m.TransactionForm })));
const LessonForm = lazy(() => import('./modals/LessonForm').then(m => ({ default: m.LessonForm })));
const HorseForm = lazy(() => import('./modals/HorseForm').then(m => ({ default: m.HorseForm })));

import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useData } from '../context/DataContext';
import { invitationService } from '../services/invitationService';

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
  const queryClient = useQueryClient();
  const isMemberOrLesson = type === 'member' || type === 'lesson';
  const needsHorses = type === 'member' || type === 'lesson' || type === 'transaction';

  const { data: horsesData = [] } = useQuery<Horse[]>({
    queryKey: ['horses'],
    enabled: isOpen && (isMemberOrLesson || needsHorses),
  });
  const { data: membersData = [] } = useQuery<any[]>({
    queryKey: ['members'],
    enabled: isOpen && (type === 'transaction' || type === 'lesson'),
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
        const horseData = { 
          ...formData, 
          updatedAt: serverTimestamp(),
          status: formData.status || 'Active'
        };
        const docRef = await addDoc(collection(db, 'horses'), { ...horseData, createdAt: serverTimestamp() });
        const newHorseId = docRef.id;
        
        queryClient.invalidateQueries({ queryKey: ['horses'] });
        
        // Go back to member form
        setFormData({
          ...memberFormBackup,
          ownedHorses: [...(memberFormBackup.ownedHorses || []), newHorseId]
        });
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
        
        if (data?.uid || formData.uid) {
          const uid = data?.uid || formData.uid;
          await setDoc(doc(db, 'members', uid), memberData, { merge: true });
          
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
              await invitationService.createInvitation(uid, recipient, formData.roles || ['rider']);
              showNotification({ message: "Invitation d'activation envoyée." });
            } else {
              showNotification({ message: "Email manquant pour l'activation.", type: 'error' });
            }
          }
        } else {
          const docRef = await addDoc(collection(db, 'members'), memberData);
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
              await invitationService.createInvitation(docRef.id, recipient, formData.roles || ['rider']);
              showNotification({ message: "Invitation d'activation envoyée." });
            }
          }
        }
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
        const lessonData = { ...formData, updatedAt: serverTimestamp() };
        if (data?.id) await setDoc(doc(db, 'lessons', data.id), lessonData, { merge: true });
        else await addDoc(collection(db, 'lessons'), lessonData);
      } else if (type === 'horse') {
        const horseData = { ...formData, updatedAt: serverTimestamp(), status: formData.status || 'Active' };
        if (data?.id) await setDoc(doc(db, 'horses', data.id), horseData, { merge: true });
        else await addDoc(collection(db, 'horses'), { ...horseData, createdAt: serverTimestamp() });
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
    if (!data?.id && !data?.uid) return;
    setLoading(true);
    try {
      const coll = type === 'member' ? 'members' : type === 'horse' ? 'horses' : type === 'stock' ? 'stocks' : type === 'transaction' ? 'transactions' : 'lessons';
      await setDoc(doc(db, coll, data.id || data.uid), { status: 'Archived', updatedAt: serverTimestamp() }, { merge: true });
      setIsSuccess(true);
      setTimeout(() => { onClose(); setIsSuccess(false); }, 1000);
    } catch (err) { handleFirestoreError(err, OperationType.UPDATE, type); }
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
          const coll = type === 'member' ? 'members' : type === 'horse' ? 'horses' : type === 'stock' ? 'stocks' : type === 'transaction' ? 'transactions' : 'lessons';
          await deleteDoc(doc(db, coll, data.id || data.uid));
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
      if (isAddingHorse) return <HorseForm {...commonProps} fileInputRef={fileInputRef as React.RefObject<HTMLInputElement>} handleFileChange={handleFileChange} />;
      switch (type) {
        case 'member': return <MemberForm {...commonProps} modalTab={modalTab} error={error} handleFileChange={handleFileChange} fileInputRef={fileInputRef as React.RefObject<HTMLInputElement>} idDocInputRef={idDocInputRef as React.RefObject<HTMLInputElement>} customRoles={customRoles} onOpenHorseForm={() => { setMemberFormBackup(formData); setFormData({ status: 'Active' }); setIsAddingHorse(true); setError(null); }} />;
        case 'horse': return <HorseForm {...commonProps} fileInputRef={fileInputRef as React.RefObject<HTMLInputElement>} handleFileChange={handleFileChange} />;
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
          <div className="bg-olive p-6 md:p-8 text-cream flex justify-between items-center shrink-0">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                {isAddingHorse || type === 'horse' ? <HorseIcon className="w-6 h-6" /> : type === 'member' ? <UserIcon className="w-6 h-6" /> : type === 'stock' ? <Package className="w-6 h-6" /> : type === 'lesson' ? <Calendar className="w-6 h-6" /> : <DollarSign className="w-6 h-6" />}
              </div>
              <div>
                <h3 className="text-lg md:text-xl font-serif italic text-white uppercase tracking-widest">
                  {isAddingHorse 
                    ? (t('modals.addHorseAction') || "Nouveau Cheval")
                    : type === 'member' 
                      ? ((formData.roles || []).some((r: any) => r !== 'rider' && r !== 'tuteur') 
                        ? (isNew ? (t('modals.newStaffMember') || "Nouveau Membre Staff") : (t('modals.editStaffMember') || "Édition Membre Staff")) 
                        : (isNew ? (t('modals.newRider') || "Nouvel Adhérent") : (t('modals.editRider') || "Édition Adhérent"))) 
                      : type === 'horse' 
                        ? (isNew ? (t('modals.newHorse') || "Nouveau Cheval") : (t('modals.editHorse') || "Édition Cheval")) 
                        : type === 'stock' 
                          ? (isNew ? (t('modals.newitem') || "Nouvel Article") : (t('modals.editItem') || "Modifier l'Article")) 
                          : type === 'lesson' 
                            ? (isNew ? (t('modals.addLesson') || "Nouvelle Séance") : (t('modals.editLesson') || "Modifier la Séance")) 
                            : (isNew ? (t('modals.addTransaction') || "Nouvelle Transaction") : (t('modals.editTransaction') || "Modifier la Transaction"))}
                </h3>
              </div>
            </div>
            <button onClick={handleClose} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X className="w-6 h-6" /></button>
          </div>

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
              <form id="management-form" noValidate onSubmit={handleSubmit} className="space-y-8">{renderForm()}</form>
            </div>
          </div>

          <div className="sticky bottom-0 z-[100] px-4 py-4 md:p-8 bg-white/95 backdrop-blur-sm border-t border-olive/5 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 md:gap-6 shrink-0 shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
            <div className="flex items-center justify-between md:justify-start gap-6">
              {type === 'transaction' ? (
                <div className="flex flex-col gap-0.5">
                  <span className="text-[8px] font-black uppercase text-olive/30 tracking-[0.2em]">{t('modals.total')}</span>
                  <span className="text-xl md:text-3xl font-black text-olive">{(formData.totalTTC || 0).toLocaleString()} <span className="text-[10px] md:text-sm text-olive/40 font-serif italic select-none">MAD</span></span>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  {!isNew && !isAddingHorse && (
                    <><button type="button" onClick={confirmDelete} className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-rose-500 hover:bg-rose-50 transition-all"><AlertTriangle className="w-3 h-3" /> {t('modals.delete')}</button>
                    <button type="button" onClick={handleArchive} className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-olive/40 hover:text-olive hover:bg-olive/5 transition-all"><Share2 className="w-3 h-3" /> {t('modals.archive')}</button></>
                  )}
                  {isAddingHorse && <button type="button" onClick={() => { setIsAddingHorse(false); setFormData(memberFormBackup); setMemberFormBackup(null); setError(null); }} className="text-[10px] font-black uppercase tracking-widest text-olive/40 hover:text-olive transition-all">{t('modals.cancel')} ({t('modals.backToMember')})</button>}
                </div>
              )}
            </div>
            <div className="flex items-center gap-4">
              <button type="button" onClick={handleClose} className="hidden md:block text-[10px] font-black uppercase tracking-widest text-olive/40 hover:text-gold transition-colors px-4 py-2">{t('modals.cancel')}</button>
              <Button type="submit" form="management-form" disabled={loading || isSuccess || !isFormValid} className={cn("flex-1 md:flex-none md:px-12 py-5 md:py-6 rounded-full bg-olive hover:bg-gold text-white text-[10px] font-black uppercase tracking-widest shadow-2xl transition-all", (isSuccess) && "bg-green-600", (!isFormValid && !loading) && "opacity-20 grayscale pointer-events-none")}>
                {loading ? t('modals.saving') : isSuccess ? t('modals.success') : t('modals.save')}
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
