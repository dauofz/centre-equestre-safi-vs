import React from 'react';
import { TransactionData } from '../../types';
import { useTransactionForm } from '../../hooks/useTransactionForm';

import { HeaderSection } from './transaction/HeaderSection';
import { ClientSection } from './transaction/ClientSection';
import { LinesSection } from './transaction/LinesSection';
import { PaymentSection } from './transaction/PaymentSection';
import { AttachmentsSection } from './transaction/AttachmentsSection';

interface TransactionFormProps {
  formData: Partial<TransactionData>;
  setFormData: (data: any) => void;
  members: any[];
  horses?: any[];
}

export const TransactionForm: React.FC<TransactionFormProps> = ({
  formData,
  setFormData,
  members,
  horses = []
}) => {
  const {
    handleFileUploaded,
    handlePostalCodeChange,
    addLine,
    removeLine,
    updateLine,
    handleTypeChange,
    handleMemberChange
  } = useTransactionForm(formData, setFormData, members);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-20">
      <HeaderSection 
        formData={formData} 
        setFormData={setFormData} 
        handleTypeChange={handleTypeChange} 
      />

      <ClientSection 
        formData={formData} 
        setFormData={setFormData} 
        members={members} 
        horses={horses}
        handleMemberChange={handleMemberChange}
        handlePostalCodeChange={handlePostalCodeChange}
      />

      <LinesSection 
        formData={formData} 
        setFormData={setFormData} 
        addLine={addLine} 
        removeLine={removeLine} 
        updateLine={updateLine} 
      />

      <PaymentSection 
        formData={formData} 
        setFormData={setFormData} 
      />

      <AttachmentsSection 
        formData={formData} 
        setFormData={setFormData} 
        handleFileUploaded={handleFileUploaded} 
      />
    </div>
  );
};
