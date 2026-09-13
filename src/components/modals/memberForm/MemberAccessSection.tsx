import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Lock, Mail } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { HelpIcon, FormSection } from '../shared';

interface AccessSectionProps {
  formData: any;
  onChange: (data: any) => void;
  isMinor: boolean;
}

export const MemberAccessSection: React.FC<AccessSectionProps> = ({ formData, onChange, isMinor }) => {
  const { t } = useTranslation();

  return (
    <FormSection title={t('modals.accessTitle')} icon={Lock} help={t('modals.createAccessHelp')}>
      <div className="bg-olive/5 p-6 md:p-8 rounded-[32px] border border-olive/5 space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h5 className="text-sm font-black text-olive">{t('modals.createAccess')}</h5>
            <p className="text-[10px] text-olive/40 font-bold italic">{t('modals.createAccessHelp')}</p>
          </div>
          <button type="button"
            onClick={() => onChange({ ...formData, createMemberAccess: !formData.createMemberAccess })}
            className={cn("w-14 h-8 rounded-full transition-all relative flex items-center px-1",
              formData.createMemberAccess ? "bg-gold" : "bg-olive/20")}>
            <motion.div animate={{ x: formData.createMemberAccess ? 24 : 0 }}
              className="w-6 h-6 bg-white rounded-full shadow-md" />
          </button>
        </div>
        {formData.createMemberAccess && (
          <div className="p-4 bg-white/60 rounded-2xl border border-gold/10 flex items-start gap-4 animate-in zoom-in-95 duration-300">
            <div className="w-10 h-10 rounded-xl bg-gold/10 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5 text-gold" />
            </div>
            <div className="space-y-1">
              <p className="text-[10px] uppercase font-black text-gold tracking-widest">{t('modals.accessContact')}</p>
              <p className="text-[11px] font-bold text-olive/60 leading-relaxed">
                {isMinor ? t('modals.accessDescMinor') : t('modals.accessDescMajor')}
              </p>
            </div>
          </div>
        )}
      </div>
    </FormSection>
  );
};
