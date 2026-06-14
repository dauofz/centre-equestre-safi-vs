import React from 'react';
import { TransactionData } from '../../../types';
import { ClientIdentitySection } from './ClientIdentitySection';
import { ClientCompanySection } from './ClientCompanySection';
import { ClientCategorySection } from './ClientCategorySection';

interface ClientSectionProps {
  formData: Partial<TransactionData>;
  setFormData: (data: any) => void;
  members: any[];
  horses: any[];
  handleMemberChange: (uid: string) => void;
  handlePostalCodeChange: (code: string, isCompany: boolean) => void;
}

export const ClientSection: React.FC<ClientSectionProps> = ({
  formData,
  setFormData,
  members,
  horses,
  handleMemberChange,
  handlePostalCodeChange
}) => {
  return (
    <div className="bg-white rounded-[32px] p-8 border border-olive/5 shadow-sm space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <ClientIdentitySection
          formData={formData}
          setFormData={setFormData}
          members={members}
          horses={horses}
          handleMemberChange={handleMemberChange}
          handlePostalCodeChange={handlePostalCodeChange}
        />

        <ClientCompanySection
          formData={formData}
          setFormData={setFormData}
          handlePostalCodeChange={handlePostalCodeChange}
        />
      </div>

      <ClientCategorySection
        formData={formData}
        setFormData={setFormData}
        horses={horses}
      />
    </div>
  );
};
