import React from 'react';
import { AnimatePresence } from 'motion/react';
import { useMemberForm } from '../../hooks/useMemberForm';
import { IdentityTab } from './member/IdentityTab';
import { ModulesTab } from './member/ModulesTab';
import { AlertsTab } from './member/AlertsTab';

interface MemberFormProps {
  formData: any;
  setFormData: (data: any) => void;
  modalTab: 'identity' | 'modules' | 'alerts';
  error: string | null;
  handleFileChange: (e: React.ChangeEvent<HTMLInputElement>, field: string) => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  idDocInputRef: React.RefObject<HTMLInputElement>;
  customRoles?: any[];
  onOpenHorseForm?: () => void;
}

export const MemberForm: React.FC<MemberFormProps> = ({
  formData,
  setFormData,
  modalTab,
  error,
  customRoles = [],
  onOpenHorseForm
}) => {
  const {
    isMinor,
    horseSearch,
    setHorseSearch,
    handleZipChange,
    handleGalopSelect,
    filteredHorses,
    galopLevels,
    availableHorses
  } = useMemberForm(formData, setFormData);

  return (
    <AnimatePresence mode="wait">
      {modalTab === 'identity' && (
        <IdentityTab 
          formData={formData}
          setFormData={setFormData}
          isMinor={isMinor}
          error={error}
          handleZipChange={handleZipChange}
          handleGalopSelect={handleGalopSelect}
          horseSearch={horseSearch}
          setHorseSearch={setHorseSearch}
          filteredHorses={filteredHorses}
          galopLevels={galopLevels}
          availableHorses={availableHorses}
          onOpenHorseForm={onOpenHorseForm}
        />
      )}

      {modalTab === 'modules' && (
        <ModulesTab 
          formData={formData}
          setFormData={setFormData}
          customRoles={customRoles}
        />
      )}

      {modalTab === 'alerts' && (
        <AlertsTab />
      )}
    </AnimatePresence>
  );
};
