import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { X, User as UserIcon, Trophy as HorseIcon, Package, Calendar, DollarSign, ShieldAlert, Lock, AlertTriangle, Share2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';

export interface ModalTab {
  id: string;
  label: string;
  icon: React.ElementType;
  hidden?: boolean;
}

export interface ModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'member' | 'horse' | 'transaction' | 'stock' | 'lesson';
  title: string;
  error?: string | null;
  loading: boolean;
  isSuccess: boolean;
  isFormValid: boolean;
  isNew: boolean;
  isWide?: boolean;
  children: React.ReactNode;
  tabs?: ModalTab[];
  activeTab?: string;
  onTabChange?: (tabId: string) => void;
  footerExtra?: React.ReactNode;
  onSave?: () => void;
  onDelete?: () => void;
  onArchive?: () => void;
  formId?: string;
}

const TYPE_ICONS: Record<string, React.ElementType> = {
  member: UserIcon,
  horse: HorseIcon,
  stock: Package,
  lesson: Calendar,
  transaction: DollarSign,
};

export function ModalShell({
  isOpen,
  onClose,
  type,
  title,
  error,
  loading,
  isSuccess,
  isFormValid,
  isNew,
  isWide = true,
  children,
  tabs,
  activeTab,
  onTabChange,
  footerExtra,
  onSave,
  onDelete,
  onArchive,
  formId = 'management-form',
}: ModalShellProps) {
  const { t } = useTranslation();
  const Icon = TYPE_ICONS[type] || DollarSign;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[10000] flex items-center justify-center p-4 md:p-6 bg-olive/40 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          onClick={(e) => e.stopPropagation()}
          className={cn(
            "bg-cream w-full rounded-[40px] shadow-2xl border border-white/50 overflow-hidden flex flex-col max-h-[90vh]",
            isWide ? "max-w-6xl md:max-w-[1200px]" : "max-w-2xl"
          )}
        >
          {/* Header */}
          <div className="bg-olive p-6 md:p-8 text-cream flex justify-between items-center shrink-0">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg md:text-xl font-serif italic text-white uppercase tracking-widest">
                  {title}
                </h3>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-full transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Tabs */}
          {tabs && tabs.length > 0 && (
            <div className="flex border-b border-olive/10 px-6 gap-6 overflow-x-auto no-scrollbar bg-white/50 shrink-0">
              {tabs
                .filter((tab) => !tab.hidden)
                .map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onTabChange?.(tab.id)}
                    className={cn(
                      "py-4 flex items-center gap-2 border-b-2 transition-all text-[9px] font-black uppercase tracking-widest whitespace-nowrap",
                      activeTab === tab.id
                        ? "border-gold text-gold"
                        : "border-transparent text-olive/30 hover:text-olive/60"
                    )}
                  >
                    <tab.icon className="w-3 h-3" />
                    {tab.label}
                  </button>
                ))}
            </div>
          )}

          {/* Content */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <div className="p-6 md:p-8">
              {error && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mb-6 p-5 rounded-[24px] bg-rose-50 border-2 border-rose-100 flex items-start gap-4 text-rose-700 shadow-sm"
                >
                  <ShieldAlert className="w-6 h-6 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-[11px] font-black uppercase tracking-[0.1em]">
                      {t('modals.error')}
                    </p>
                    <p className="text-xs font-bold leading-relaxed whitespace-pre-line opacity-80">
                      {error.startsWith('modals.') ? t(error) : error}
                    </p>
                  </div>
                </motion.div>
              )}
              <form id={formId} noValidate onSubmit={(e) => { e.preventDefault(); onSave?.(); }} className="space-y-8">
                {children}
              </form>
            </div>
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 z-[100] px-4 py-4 md:p-8 bg-white/95 backdrop-blur-sm border-t border-olive/5 flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 md:gap-6 shrink-0 shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
            <div className="flex items-center justify-between md:justify-start gap-6">
              {footerExtra}
              {!isNew && type !== 'transaction' && onDelete && onArchive && (
                <>
                  <button
                    type="button"
                    onClick={onDelete}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-rose-500 hover:bg-rose-50 transition-all"
                  >
                    <AlertTriangle className="w-3 h-3" /> {t('modals.delete')}
                  </button>
                  <button
                    type="button"
                    onClick={onArchive}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-olive/40 hover:text-olive hover:bg-olive/5 transition-all"
                  >
                    <Share2 className="w-3 h-3" /> {t('modals.archive')}
                  </button>
                </>
              )}
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={onClose}
                className="hidden md:block text-[10px] font-black uppercase tracking-widest text-olive/40 hover:text-gold transition-colors px-4 py-2"
              >
                {t('modals.cancel')}
              </button>
              <Button
                type="submit"
                form={formId}
                disabled={loading || isSuccess || !isFormValid}

                className={cn(
                  "flex-1 md:flex-none md:px-12 py-5 md:py-6 rounded-full bg-olive hover:bg-gold text-white text-[10px] font-black uppercase tracking-widest shadow-2xl transition-all",
                  isSuccess && "bg-green-600",
                  !isFormValid && !loading && "opacity-20 grayscale pointer-events-none"
                )}
              >
                {loading ? t('modals.saving') : isSuccess ? t('modals.success') : t('modals.save')}
              </Button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
