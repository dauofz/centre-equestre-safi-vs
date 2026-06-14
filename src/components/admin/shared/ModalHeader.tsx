import React from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';

interface ModalHeaderProps {
  type: string;
  isNew: boolean;
  isAddingHorse: boolean;
  formData: any;
  onClose: () => void;
}

export const ModalHeader: React.FC<ModalHeaderProps> = ({ type, isNew, isAddingHorse, formData, onClose }) => {
  const { t } = useTranslation();

  const HorseIcon = () => <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>;
  const UserIcon = () => <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
  const PackageIcon = () => <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16.5 9.4l-9-5.19M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>;
  const CalendarIcon = () => <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;
  const DollarIcon = () => <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>;

  const getIcon = () => {
    if (isAddingHorse || type === 'horse') return <HorseIcon />;
    if (type === 'member') return <UserIcon />;
    if (type === 'stock') return <PackageIcon />;
    if (type === 'lesson') return <CalendarIcon />;
    return <DollarIcon />;
  };

  const getTitle = () => {
    if (isAddingHorse) return t('modals.addHorseAction') || "Nouveau Cheval";
    if (type === 'member') {
      const isStaff = (formData.roles || []).some((r: any) => r !== 'rider' && r !== 'tuteur');
      if (isStaff) return isNew ? (t('modals.newStaffMember') || "Nouveau Membre Staff") : (t('modals.editStaffMember') || "Édition Membre Staff");
      return isNew ? (t('modals.newRider') || "Nouvel Adhérent") : (t('modals.editRider') || "Édition Adhérent");
    }
    if (type === 'horse') return isNew ? (t('modals.newHorse') || "Nouveau Cheval") : (t('modals.editHorse') || "Édition Cheval");
    if (type === 'stock') return isNew ? (t('modals.newitem') || "Nouvel Article") : (t('modals.editItem') || "Modifier l'Article");
    if (type === 'lesson') return isNew ? (t('modals.addLesson') || "Nouvelle Séance") : (t('modals.editLesson') || "Modifier la Séance");
    return isNew ? (t('modals.addTransaction') || "Nouvelle Transaction") : (t('modals.editTransaction') || "Modifier la Transaction");
  };

  return (
    <div className="bg-olive p-6 md:p-8 text-cream flex justify-between items-center shrink-0">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
          {getIcon()}
        </div>
        <div>
          <h3 className="text-lg md:text-xl font-serif italic text-white uppercase tracking-widest">
            {getTitle()}
          </h3>
        </div>
      </div>
      <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
        <X className="w-6 h-6" />
      </button>
    </div>
  );
};
