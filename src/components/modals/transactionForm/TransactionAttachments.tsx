import React from 'react';
import { useTranslation } from 'react-i18next';
import { FileText } from 'lucide-react';
import { HelpIcon } from '../../modals/shared';
import { AssetUpload } from '../../ui/AssetUpload';

interface AttachmentsProps {
  notes?: string;
  attachmentUrl?: string;
  attachmentName?: string;
  onChange: (data: any) => void;
}

export const TransactionAttachments: React.FC<AttachmentsProps> = ({ notes, attachmentUrl, attachmentName, onChange }) => {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {/* Notes */}
      <div className="bg-white rounded-[32px] p-8 border border-olive/5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <FileText className="w-3.5 h-3.5 text-gold" />
          <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 underline decoration-gold/30">
            {t('modals.internalNotes')}
          </label>
          <HelpIcon text={t('modals.internalNotesHelp') || "Commentaires internes pour l'équipe."} />
        </div>
        <textarea
          placeholder={t('modals.internalNotesPlaceholder') || "Précisions ou notes internes..."}
          className="w-full bg-[#FAFAF8] rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-6 font-medium text-olive min-h-[120px] text-sm leading-relaxed"
          value={notes || ''}
          onChange={e => onChange({ notes: e.target.value })}
        />
      </div>

      {/* Attachment */}
      <div className="bg-white rounded-[32px] p-8 border border-olive/5 shadow-sm space-y-4">
        <AssetUpload
          label={t('modals.attachJustificatif') || "Joindre un justificatif"}
          value={attachmentUrl}
          onUpload={(url) => onChange({ attachmentUrl: url, attachmentName: url ? 'Pièce jointe' : undefined })}
          helperText={t('modals.justificatifHelp') || 'Facture fournisseur, reçu ou ticket de caisse.'}
        />
      </div>
    </div>
  );
};
