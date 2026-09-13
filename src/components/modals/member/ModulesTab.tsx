import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { ShieldCheck, Check, Users } from 'lucide-react';
import { cn } from '../../../lib/utils';

interface ModulesTabProps {
  formData: any;
  setFormData: (data: any) => void;
  customRoles: any[];
}

export const ModulesTab: React.FC<ModulesTabProps> = ({
  formData,
  setFormData,
  customRoles
}) => {
  const { t } = useTranslation();

  return (
    <motion.div 
      key="modules"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
      className="space-y-6"
    >
      <div className="p-6 bg-gold/[0.02] rounded-[32px] border border-gold/10 space-y-6 shadow-pill backdrop-blur-sm">
        <div className="flex justify-between items-center">
          <div>
            <h5 className="text-lg font-serif italic text-gold">{t('modals.selectGroups')}</h5>
            <p className="text-[9px] uppercase font-black text-gold/40 tracking-widest">{t('modals.selectGroupsDesc')}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {customRoles.map(role => {
            const isActive = (formData.roles || []).includes(role.name);
            
            return (
              <button
                key={role.id}
                type="button"
                onClick={() => {
                  const current = formData.roles || [];
                  const next = current.includes(role.name) 
                    ? current.filter((r: string) => r !== role.name) 
                    : [...current, role.name];
                  setFormData({...formData, roles: next});
                }}
                className={cn(
                  "relative flex flex-col items-center gap-3 p-6 rounded-3xl border transition-all",
                  isActive 
                    ? 'bg-white text-gold border-gold shadow-lg shadow-gold/5' 
                    : 'bg-white/40 text-olive/20 border-transparent hover:border-gold/10'
                )}
              >
                <ShieldCheck className={cn("w-6 h-6", isActive ? 'opacity-100' : 'opacity-20')} />
                <span className="text-[10px] font-black uppercase tracking-widest text-center">{role.name}</span>
                {isActive && (
                  <div className="absolute top-2 right-2 w-4 h-4 bg-gold rounded-full flex items-center justify-center shadow-sm">
                    <Check className="w-2.5 h-2.5 text-white" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {customRoles.length === 0 && (
          <div className="py-12 text-center space-y-2">
            <Users className="w-8 h-8 text-olive/10 mx-auto" />
            <p className="text-xs text-olive/40 font-bold italic">{t('modals.noGroupsAvailable')}</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};
