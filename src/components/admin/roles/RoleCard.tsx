import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { ShieldCheck, Edit2, Trash2 } from 'lucide-react';
import type { Role } from './types';

interface RoleCardProps {
  role: Role;
  sidebarItems: Array<{ id: string; label: string; icon: React.ComponentType<{ className?: string }> }>;
  onEdit: () => void;
  onDelete: () => void;
}

export const RoleCard: React.FC<RoleCardProps> = ({ role, sidebarItems, onEdit, onDelete }) => {
  const { t } = useTranslation();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-[32px] p-8 border border-olive/5 shadow-sm hover:shadow-md transition-all group relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
        <button
          type="button"
          onClick={onEdit}
          className="p-2 bg-olive/5 text-olive hover:bg-olive hover:text-white rounded-full transition-all"
          aria-label={t('edit')}
        >
          <Edit2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="p-2 bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white rounded-full transition-all"
          aria-label={t('delete')}
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-olive/5 flex items-center justify-center">
          <ShieldCheck className="w-6 h-6 text-gold" />
        </div>
        <h3 className="text-xl font-bold text-olive">{role.name}</h3>
      </div>
      <div>
        <p className="text-[8px] font-black uppercase tracking-widest text-olive/20 mb-3">{t('modulesAccessed')}</p>
        <div className="flex flex-wrap gap-2">
          {role.modules.map(modId => {
            const mod = sidebarItems.find(i => i.id === modId);
            if (!mod) return null;
            const Icon = mod.icon;
            return (
              <div key={modId} className="flex items-center gap-2 px-3 py-1.5 bg-cream/50 rounded-xl border border-olive/5 text-[10px] font-bold text-olive">
                <Icon className="w-3 h-3 text-gold" />
                <span>{mod.label}</span>
              </div>
            );
          })}
          {role.modules.length === 0 && (
            <p className="text-[10px] text-olive/30 italic">{t('noModulesAssigned')}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
};
