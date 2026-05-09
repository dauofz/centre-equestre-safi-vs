import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { X, Save, User as UserIcon, Trophy as HorseIcon, Package, Calendar, DollarSign, ShieldAlert, Lock, Check, AlertTriangle, Share2 } from 'lucide-react';
import { Button } from './ui/Button';
import { cn } from '../lib/utils';
import { doc, setDoc, addDoc, collection, getDocs, query, orderBy, limit, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError } from '../lib/firebase';
import { OperationType, Horse } from '../types';
import { useAllLanguages } from '../hooks/useAllLanguages';
import { MemberForm } from './modals/MemberForm';
import { StockForm } from './modals/StockForm';
import { TransactionForm } from './modals/TransactionForm';
import { LessonForm } from './modals/LessonForm';
import { HorseForm } from './modals/HorseForm';

import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';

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
  const [formData, setFormData] = useState<any>(data || {});
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { allLangs } = useAllLanguages();

  const [availableHorses, setAvailableHorses] = useState<Horse[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [instructors, setInstructors] = useState<any[]>([]);
  const [modalTab, setModalTab] = useState<'identity' | 'modules' | 'alerts' | 'horses'>('identity');
  const [isDirty, setIsDirty] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const idDocInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setError(null);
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
          // Fetch max orderNumber for sequential ID
          const q = query(collection(db, 'transactions'), orderBy('orderNumber', 'desc'), limit(1));
          getDocs(q).then(snap => {
            let nextNum = 1;
            if (!snap.empty) {
              const lastTrans = snap.docs[0].data();
              nextNum = (Number(lastTrans.orderNumber) || 0) + 1;
            }
            setFormData((prev: any) => ({ ...prev, orderNumber: nextNum }));
          });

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
        } else {
          setFormData({ roles: ['rider'] });
        }
      }
      setModalTab('identity');
      setIsDirty(false);
      if (type === 'member' || type === 'lesson') fetchHorses();
      if (type === 'transaction' || type === 'lesson') {
        fetchMembers();
        fetchHorses(); // Need horses for transaction too
      }
    }
    return () => {
      document.body.style.overflow = '';
      document.body.classList.remove('modal-open');
    };
  }, [data, isOpen, type]);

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

  const fetchMembers = async () => {
    try {
      const q = query(collection(db, 'members'), orderBy('displayName'));
      const snapshot = await getDocs(q);
      const membersList = snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() }));
      setMembers(membersList);
      setInstructors(membersList.filter((m: any) => m.roles?.includes('instructor') || m.roles?.includes('admin')));
    } catch (error) {
      console.error("Error fetching members:", error);
    }
  };

  const fetchHorses = async () => {
    try {
      const q = query(collection(db, 'horses'), orderBy('name'));
      const snapshot = await getDocs(q);
      const horsesList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Horse[];
      setAvailableHorses(horsesList);
    } catch (error) {
      console.error("Error fetching horses:", error);
    }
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

  const toggleHorse = (horseId: string) => {
    const currentOwned = formData.ownedHorses || [];
    const newOwned = Array.isArray(currentOwned) 
      ? (currentOwned.includes(horseId)
          ? currentOwned.filter((id: string) => id !== horseId)
          : [...currentOwned, horseId])
      : [horseId];
    setFormData({ ...formData, ownedHorses: newOwned });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (type === 'member') {
        const isMinor = formData.birthDate && new Date().getFullYear() - new Date(formData.birthDate).getFullYear() < 18;
        if (!isMinor && !formData.email && !formData.phone) throw new Error('emailOrPhoneRequired');
        if (isMinor && !formData.tutor1?.name) throw new Error('tuteurRequired');

        const memberData = {
          ...formData,
          createdAt: formData.createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
          status: formData.status || 'active',
          isMinor: !!isMinor
        };
        if (data?.uid) {
          await setDoc(doc(db, 'members', data.uid), memberData, { merge: true });
        } else {
          await addDoc(collection(db, 'members'), memberData);
        }
      } else if (type === 'transaction') {
        const parseDate = (val: any) => {
          if (!val) return new Date();
          if (val.toDate) return val.toDate();
          return new Date(val);
        };

        // VALIDATION BLOQUANTE
        const errors: string[] = [];
        if (!formData.title?.trim()) errors.push("L'intitulé est obligatoire.");
        if (!formData.type) errors.push("La nature de l'opération est obligatoire.");
        if (!formData.category) errors.push("Le domaine (catégorie) est obligatoire.");
        
        // Lines are only mandatory for non-payment types
        if (formData.type !== 'payment') {
          if (!formData.lines || formData.lines.length === 0) {
            errors.push("Vous devez ajouter au moins une ligne financière.");
          } else {
            formData.lines.forEach((line: any, idx: number) => {
              if (!line.designation?.trim()) errors.push(`Désignation manquante à la ligne ${idx + 1}.`);
              if (line.unitPrice === undefined || line.unitPrice === null || isNaN(line.unitPrice) || line.unitPrice < 0) {
                errors.push(`Montant/Prix invalide à la ligne ${idx + 1}.`);
              }
              if (line.quantity === undefined || line.quantity === null || isNaN(line.quantity) || line.quantity <= 0) {
                errors.push(`Quantité invalide à la ligne ${idx + 1}.`);
              }
            });
          }
        }

        // Tiers validation
        if (formData.isCompany) {
          if (!formData.companyName?.trim()) errors.push("La raison sociale est obligatoire pour une entreprise.");
          if (!formData.companyAddress?.trim()) errors.push("L'adresse du siège est obligatoire.");
          if (formData.companyWhatsapp && !formData.phone?.trim()) {
            errors.push("Le numéro de téléphone WhatsApp est obligatoire.");
          }
        } else {
          // Flexible tier validation: Member UID OR manual Supplier/Client name
          if (!formData.memberUid && !formData.userId && !formData.supplier?.trim()) {
            if (formData.type === 'expense') {
              errors.push("Le nom du fournisseur est obligatoire.");
            } else {
              errors.push("Vous devez sélectionner un membre ou saisir un nom de client.");
            }
          }
          if (formData.isWhatsapp && !formData.phone?.trim()) {
            errors.push("Le téléphone est obligatoire si WhatsApp est activé.");
          }
        }

        if (errors.length > 0) {
          setError(errors.join("\n"));
          setLoading(false);
          return;
        }

        const issueDateRaw = formData.issueDate || (formData.date ? parseDate(formData.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]);
        const dateObj = formData.issueDate ? new Date(formData.issueDate) : parseDate(formData.date);

        // Calculate transaction number
        let nextNum = 1;
        if (!data?.id) {
          try {
            const qCount = query(collection(db, 'transactions'));
            const snap = await getDocs(qCount);
            nextNum = snap.size + 1;
          } catch (e) {
            console.error(e);
          }
        }

        const transData = {
          ...formData,
          userId: formData.userId || formData.memberUid || null,
          memberUid: formData.memberUid || formData.userId || null,
          orderNumber: data?.orderNumber || nextNum,
          amount: Number(formData.totalTTC || formData.amount || 0),
          totalTTC: Number(formData.totalTTC || 0),
          amountPaid: Number(formData.amountPaid || 0),
          relatedTransactionId: formData.relatedTransactionId || null,
          creatorName: formData.creatorName || currentUser?.displayName || 'Système',
          updatedBy: currentUser?.uid || 'system',
          updatedByName: currentUser?.displayName || 'Système',
          isCompany: formData.isCompany || false,
          companyDetails: formData.isCompany ? {
            name: formData.companyName || '',
            taxId: formData.taxId || '',
            address: formData.companyAddress || '',
            iban: formData.companyIban || '',
            bank: formData.companyBank || '',
            country: formData.companyCountry || 'Maroc',
            type: formData.companyType || 'national',
            email: formData.companyEmail || '',
            phone: formData.companyPhone || '',
            isWhatsapp: formData.companyWhatsapp || false
          } : null,
          phone: formData.phone || null,
          isWhatsapp: formData.isWhatsapp || false,
          attachmentName: formData.attachmentName || null,
          attachmentSize: formData.attachmentSize || null,
          date: dateObj,
          issueDate: issueDateRaw,
          updatedAt: serverTimestamp(),
          status: formData.status || 'pending'
        };

        // Remove flattened fields before saving to keep Firestore clean
        const saveableData = { ...transData };
        delete (saveableData as any).companyName;
        delete (saveableData as any).taxId;
        delete (saveableData as any).companyAddress;
        delete (saveableData as any).companyIban;
        delete (saveableData as any).companyBank;
        delete (saveableData as any).companyCountry;
        delete (saveableData as any).companyType;
        delete (saveableData as any).companyEmail;
        delete (saveableData as any).companyPhone;
        delete (saveableData as any).companyWhatsapp;
        delete (saveableData as any).isCompany;

        if (data?.id) {
          await setDoc(doc(db, 'transactions', data.id), saveableData, { merge: true });
        } else {
          await addDoc(collection(db, 'transactions'), { ...saveableData, createdAt: serverTimestamp() });
        }
      } else if (type === 'stock') {
        const stockData = {
          ...formData,
          quantity: Number(formData.quantity || 0),
          threshold: Number(formData.threshold || 0),
          updatedAt: serverTimestamp(),
        };
        if (data?.id) {
          await setDoc(doc(db, 'stocks', data.id), stockData, { merge: true });
        } else {
          await addDoc(collection(db, 'stocks'), stockData);
        }
      } else if (type === 'lesson') {
        const lessonData = {
          ...formData,
          start: formData.date && formData.time ? new Date(`${formData.date}T${formData.time}`) : new Date(),
          capacity: Number(formData.capacity || 10),
          updatedAt: serverTimestamp(),
        };
        if (data?.id) {
          await setDoc(doc(db, 'lessons', data.id), lessonData, { merge: true });
        } else {
          await addDoc(collection(db, 'lessons'), lessonData);
        }
      } else if (type === 'horse') {
        const horseData = { 
          ...formData, 
          updatedAt: serverTimestamp(),
          status: formData.status || 'Active'
        };
        if (data?.id) {
          await setDoc(doc(db, 'horses', data.id), horseData, { merge: true });
        } else {
          await addDoc(collection(db, 'horses'), { ...horseData, createdAt: serverTimestamp() });
        }
      }
      setIsSuccess(true);
      setTimeout(() => {
        onClose();
        setIsSuccess(false);
      }, 1000);
    } catch (err: any) {
      if (typeof err === 'string') {
        setError(err);
      } else if (['emailOrPhoneRequired', 'tuteurRequired'].includes(err.message)) {
        setError(err.message);
      } else if (err.message && !err.message.includes('{')) {
        // This handles our joined validation errors if they were still thrown as Error
        setError(err.message);
      } else {
        handleFirestoreError(err, OperationType.WRITE, `${type}s`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleArchive = async () => {
    if (!data?.id && !data?.uid) return;
    setLoading(true);
    try {
      const collectionName = type === 'member' ? 'members' : type === 'horse' ? 'horses' : type === 'stock' ? 'stocks' : type === 'transaction' ? 'transactions' : 'lessons';
      const docRef = doc(db, collectionName, data.id || data.uid);
      await setDoc(docRef, { status: 'Archived', updatedAt: new Date() }, { merge: true });
      setIsSuccess(true);
      setTimeout(() => {
        onClose();
        setIsSuccess(false);
      }, 1000);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, type);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!data?.id && !data?.uid) return;
    setLoading(true);
    try {
      const collectionName = type === 'member' ? 'members' : type === 'horse' ? 'horses' : type === 'stock' ? 'stocks' : type === 'transaction' ? 'transactions' : 'lessons';
      const docRef = doc(db, collectionName, data.id || data.uid);
      await deleteDoc(docRef);
      showNotification({ message: t('deleteSuccess') || 'Supprimé avec succès' });
      onClose();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, type);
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
      onConfirm: handleDelete
    });
  };

  const renderForm = () => {
    const commonProps = { formData, setFormData };
    switch (type) {
      case 'member':
        return (
          <MemberForm 
            {...commonProps}
            modalTab={modalTab}
            error={error}
            handleFileChange={handleFileChange}
            fileInputRef={fileInputRef as React.RefObject<HTMLInputElement>}
            idDocInputRef={idDocInputRef as React.RefObject<HTMLInputElement>}
            allLangs={allLangs}
            availableHorses={availableHorses}
            toggleHorse={toggleHorse}
          />
        );
      case 'horse':
        return <HorseForm {...commonProps} fileInputRef={fileInputRef as React.RefObject<HTMLInputElement>} handleFileChange={handleFileChange} />;
      case 'stock':
        return <StockForm {...commonProps} />;
      case 'transaction':
        return <TransactionForm {...commonProps} members={members} horses={availableHorses} />;
      case 'lesson':
        return <LessonForm {...commonProps} instructors={instructors} />;
      default:
        return null;
    }
  };

  if (!isOpen) return null;

  const isNew = !data?.uid && !data?.id;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[10000] flex items-center justify-center p-4 md:p-6 bg-olive/40 backdrop-blur-md"
        onClick={handleClose}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          className={cn(
            "bg-cream w-full rounded-[40px] shadow-2xl border border-white/50 overflow-hidden flex flex-col max-h-[90vh]",
            (type === 'stock' || type === 'member' || type === 'horse' || type === 'transaction') ? "max-w-6xl md:max-w-[1200px]" : "max-w-2xl"
          )}
        >
          {/* Header */}
          <div className="bg-olive p-6 md:p-8 text-cream flex justify-between items-center shrink-0 md:sticky md:top-0 md:z-[100] shadow-md md:shadow-none">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                {type === 'member' ? <UserIcon className="w-6 h-6" /> : 
                 type === 'horse' ? <HorseIcon className="w-6 h-6" /> : 
                 type === 'stock' ? <Package className="w-6 h-6" /> :
                 type === 'lesson' ? <Calendar className="w-6 h-6" /> :
                 <DollarSign className="w-6 h-6" />}
              </div>
              <div>
                <h3 className="text-lg md:text-xl font-serif italic text-white uppercase tracking-widest">
                  {type === 'member' ? (isNew ? t('modals.newRider') : t('modals.editRider')) :
                   type === 'horse' ? (isNew ? t('modals.newHorse') : t('modals.editHorse')) :
                   type === 'stock' ? (isNew ? t('modals.newitem') : t('editItem')) :
                   type === 'lesson' ? (isNew ? t('addLesson') : t('editLesson')) :
                   (isNew ? t('addTransaction') : t('editTransaction'))}
                </h3>
                {type === 'transaction' && formData.type && (
                  <span className="text-[8px] font-black uppercase tracking-[0.2em] text-white/40 block mt-1">
                    {formData.type === 'invoice' ? 'Facture Client' : formData.type === 'payment' ? 'Paiement / Encaissement' : 'Dépense Fournisseur'}
                  </span>
                )}
              </div>
            </div>
            <button onClick={handleClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>

          {type === 'member' && (
            <div className="flex border-b border-olive/10 px-6 gap-6 overflow-x-auto no-scrollbar bg-white/50 shrink-0">
              {[
                { id: 'identity', label: t('identite'), icon: UserIcon },
                { id: 'modules', label: t('accesModules'), icon: Lock, hidden: !(formData.roles || []).some((r: any) => r !== 'rider') },
                { id: 'alerts', label: t('alerts'), icon: ShieldAlert, hidden: !(formData.roles || []).some((r: any) => r !== 'rider') },
                { id: 'horses', label: t('proprietes'), icon: HorseIcon }
              ].filter(t => !t.hidden).map(tTab => (
                <button
                  key={tTab.id}
                  type="button"
                  onClick={() => setModalTab(tTab.id as any)}
                  className={cn(
                    "py-4 flex items-center gap-2 border-b-2 transition-all text-[9px] font-black uppercase tracking-widest whitespace-nowrap",
                    modalTab === tTab.id ? "border-gold text-gold" : "border-transparent text-olive/30 hover:text-olive/60"
                  )}
                >
                  <tTab.icon className="w-3 h-3" />
                  {tTab.label}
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
                    <p className="text-[11px] font-black uppercase tracking-[0.1em]">{t('error') || 'Erreur de validation'}</p>
                    <p className="text-xs font-bold leading-relaxed whitespace-pre-line opacity-80">{error.startsWith('modals.') ? t(error) : error}</p>
                  </div>
                </motion.div>
              )}
              <form id="management-form" noValidate onSubmit={handleSubmit} className="space-y-8">
                {renderForm()}
              </form>
            </div>
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 z-[100] px-4 py-4 md:p-8 bg-white/95 backdrop-blur-sm border-t border-olive/5 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 md:gap-6 shrink-0 shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
            <div className="flex items-center justify-between md:justify-start gap-6">
              {type === 'transaction' ? (
                <div className="flex flex-col gap-0.5">
                  <span className="text-[8px] font-black uppercase text-olive/30 tracking-[0.2em]">{t('total') || 'Total TTC'}</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl md:text-3xl font-black text-olive">{(formData.totalTTC || 0).toLocaleString()} <span className="text-[10px] md:text-sm text-olive/40 font-serif italic select-none">MAD</span></span>
                    {formData.type === 'invoice' && formData.amountPaid < formData.totalTTC && (
                      <span className="text-[10px] font-bold text-rose-500 italic">Reste: {(formData.totalTTC - formData.amountPaid).toLocaleString()}</span>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  {!isNew && (
                    <>
                      <button type="button" onClick={confirmDelete} className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-rose-500 hover:bg-rose-50 transition-all">
                        <AlertTriangle className="w-3 h-3" /> {t('delete')}
                      </button>
                      <button type="button" onClick={handleArchive} className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-olive/40 hover:text-olive hover:bg-olive/5 transition-all">
                        <Share2 className="w-3 h-3" /> {t('archive')}
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
            <div className="flex items-center gap-4">
              <button 
                type="button" 
                onClick={handleClose} 
                className="hidden md:block text-[10px] font-black uppercase tracking-widest text-olive/40 hover:text-gold transition-colors px-4 py-2"
              >
                {t('cancel')}
              </button>
              <Button 
                type="submit" 
                form="management-form" 
                disabled={loading || isSuccess || 
                  (type === 'transaction' && (
                    !formData.title?.trim() ||
                    (!formData.lines || formData.lines.length === 0) && formData.type !== 'payment' ||
                    (!formData.memberUid && !formData.userId && !formData.supplier && !formData.companyName)
                  )) ||
                  (type === 'member' && !formData.displayName?.trim()) ||
                  (type === 'horse' && !formData.name?.trim())
                }
                className={cn(
                  "flex-1 md:flex-none md:px-12 py-5 md:py-6 rounded-full bg-olive hover:bg-gold text-white text-[10px] font-black uppercase tracking-widest shadow-2xl transition-all",
                  isSuccess && "bg-green-600"
                )}
              >
                {loading ? t('saving') : isSuccess ? t('publishedSuccessfully') : t('save')}
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
