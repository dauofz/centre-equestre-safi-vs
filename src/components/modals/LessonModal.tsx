import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Ban, AlertTriangle, X } from 'lucide-react';
import { db } from '../../lib/firebase';
import { LessonForm } from './LessonForm';
import { ModalShell } from './ModalShell';
import { useNotifications } from '../../context/NotificationContext';
import { useData } from '../../context/DataContext';
import { PlanningService } from '../../services/planning/planningService';
import { mapFormDataToLessonWriteInput, mapLessonToFormData } from '../../services/planning/lessonFormMapper';

interface LessonModalProps {
  isOpen: boolean;
  onClose: () => void;
  data?: any;
}

export function LessonModal({ isOpen, onClose, data }: LessonModalProps) {
  const { t } = useTranslation();
  const { showNotification } = useNotifications();
  const [formData, setFormData] = useState<any>(data ? mapLessonToFormData(data) : {});
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDirty, setIsDirty] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState<string | null>(null);

  const { membersList } = useData();
  const instructors = membersList.filter((m: any) => m.roles?.includes('instructor') || m.roles?.includes('admin'));

  const isNew = !data?.id;

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setIsCancelling(false);
      setCancelReason('');
      setCancelError(null);
      document.body.style.overflow = 'hidden';
      document.body.classList.add('modal-open');
      const initial = data ? mapLessonToFormData(data) : { type: 'group', sessionType: 'group', discipline: 'dressage', duration: 60, capacity: 8, maxRiders: 8 };
      setFormData(initial);
      setIsDirty(false);
    }
    return () => {
      document.body.style.overflow = '';
      document.body.classList.remove('modal-open');
    };
  }, [data, isOpen]);

  useEffect(() => {
    if (isOpen) {
      if (data) {
        setIsDirty(JSON.stringify(formData) !== JSON.stringify(mapLessonToFormData(data)));
      } else {
        setIsDirty(Object.keys(formData).length > 0 && !!formData.title);
        setError(null);
      }
    }
  }, [formData, data, isOpen]);

  const handleClose = () => {
    onClose();
    setIsDirty(false);
    setIsCancelling(false);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Mapping UI -> LessonWriteInput canonique centralisé
      const lessonInput = mapFormDataToLessonWriteInput(formData);

      // 2. Appel du service canonique (aucun setDoc/addDoc direct)
      await PlanningService.saveLesson(db, data?.id, lessonInput);

      setIsSuccess(true);
      setTimeout(() => {
        onClose();
        setIsSuccess(false);
      }, 1000);
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue lors de l'enregistrement.");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelLesson = async () => {
    const trimmed = cancelReason.trim();
    if (trimmed.length < 3) {
      setCancelError("Le motif d'annulation doit comporter au moins 3 caractères.");
      return;
    }

    setLoading(true);
    setCancelError(null);
    try {
      // Appel du service canonique cancelLesson avec motif obligatoire
      await PlanningService.cancelLesson(db, data.id, trimmed);
      showNotification({ message: t('planning:modals.cancelSuccess', { defaultValue: 'Séance annulée avec succès.' }) });
      setIsSuccess(true);
      setTimeout(() => {
        onClose();
        setIsSuccess(false);
        setIsCancelling(false);
      }, 1000);
    } catch (err: any) {
      setCancelError(err.message || "Une erreur est survenue lors de l'annulation.");
    } finally {
      setLoading(false);
    }
  };

  const footerExtra = !isNew ? (
    <div className="flex items-center">
      <button
        type="button"
        onClick={() => {
          setIsCancelling(true);
          setCancelReason('');
          setCancelError(null);
        }}
        className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-rose-600 hover:bg-rose-50 transition-all border border-rose-200"
      >
        <Ban className="w-3.5 h-3.5" />
        {t('planning:modals.cancelLessonBtn', { defaultValue: "Annuler la séance" })}
      </button>
    </div>
  ) : null;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={handleClose}
      type="lesson"
      title={isNew ? (t('modals.addLesson') || "Nouvelle Séance") : (t('modals.editLesson') || "Modifier la Séance")}
      error={error}
      loading={loading}
      isSuccess={isSuccess}
      isFormValid={isDirty}
      isNew={isNew}
      isWide={false}
      onSave={handleSubmit}
      footerExtra={footerExtra}
    >
      {/* Zone de confirmation d'annulation avec motif obligatoire */}
      {isCancelling && (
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
              onClick={() => setIsCancelling(false)}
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
              onClick={() => setIsCancelling(false)}
              className="px-4 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 rounded-xl"
            >
              {t('common:cancel', { defaultValue: "Abandonner" })}
            </button>
            <button
              type="button"
              disabled={loading || cancelReason.trim().length < 3}
              onClick={handleCancelLesson}
              className="px-5 py-2 text-xs font-black uppercase tracking-wider bg-rose-600 hover:bg-rose-700 text-white rounded-xl disabled:opacity-50 shadow-md transition-all"
            >
              {loading ? t('common:loading', { defaultValue: "Traitement..." }) : t('planning:modals.confirmCancelAction', { defaultValue: "Confirmer l'annulation" })}
            </button>
          </div>
        </div>
      )}

      <LessonForm formData={formData} setFormData={setFormData} instructors={instructors} />
    </ModalShell>
  );
}
