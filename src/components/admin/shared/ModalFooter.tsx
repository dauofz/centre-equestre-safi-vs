import React from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, Share2 } from 'lucide-react';
import { Button } from '../../ui/Button';
import { cn } from '../../../lib/utils';

interface ModalFooterProps {
  type: string;
  isNew: boolean;
  isAddingHorse: boolean;
  loading: boolean;
  isSuccess: boolean;
  isFormValid: boolean;
  formData: any;
  onClose: () => void;
  onConfirmDelete: () => void;
  onArchive: () => void;
  onBackToMember?: () => void;
}

export const ModalFooter: React.FC<ModalFooterProps> = ({
  type, isNew, isAddingHorse, loading, isSuccess, isFormValid, formData,
  onClose, onConfirmDelete, onArchive, onBackToMember
}) => {
  const { t } = useTranslation();

  return (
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
              <>
                <button type="button" onClick={onConfirmDelete} className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-rose-500 hover:bg-rose-50 transition-all">
                  <AlertTriangle className="w-3 h-3" /> {t('modals.delete')}
                </button>
                <button type="button" onClick={onArchive} className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-olive/40 hover:text-olive hover:bg-olive/5 transition-all">
                  <Share2 className="w-3 h-3" /> {t('modals.archive')}
                </button>
              </>
            )}
            {isAddingHorse && onBackToMember && (
              <button type="button" onClick={onBackToMember} className="text-[10px] font-black uppercase tracking-widest text-olive/40 hover:text-olive transition-all">
                {t('modals.cancel')} ({t('modals.backToMember')})
              </button>
            )}
          </div>
        )}
      </div>
      <div className="flex items-center gap-4">
        <button type="button" onClick={onClose} className="hidden md:block text-[10px] font-black uppercase tracking-widest text-olive/40 hover:text-gold transition-colors px-4 py-2">
          {t('modals.cancel')}
        </button>
        <Button type="submit" form="management-form" disabled={loading || isSuccess || !isFormValid} className={cn("flex-1 md:flex-none md:px-12 py-5 md:py-6 rounded-full bg-olive hover:bg-gold text-white text-[10px] font-black uppercase tracking-widest shadow-2xl transition-all", (isSuccess) && "bg-green-600", (!isFormValid && !loading) && "opacity-20 grayscale pointer-events-none")}>
          {loading ? t('modals.saving') : isSuccess ? t('modals.success') : t('modals.save')}
        </Button>
      </div>
    </div>
  );
};
