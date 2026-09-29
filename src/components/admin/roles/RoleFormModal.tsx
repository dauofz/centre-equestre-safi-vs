import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import {
  Shield,
  CheckCircle2,
  Lock,
  LayoutDashboard,
  AlertTriangle,
  DollarSign,
  Users,
  Activity,
  Calendar,
  Package,
  BarChart3,
} from 'lucide-react';
import { Button } from '../../ui/Button';
import { RoleToggleGrid } from './RoleToggleGrid';
import type { Role } from './types';

interface RoleFormModalProps {
  editingRole: Partial<Role> | null;
  sidebarItems: Array<{ id: string; label: string; icon: React.ComponentType<{ className?: string }> }>;
  saving: boolean;
  onSave: (e: React.FormEvent) => void;
  onChange: (role: Partial<Role> | null) => void;
  onClose: () => void;
}

const DASHBOARDS = [
  { id: 'revenue', labelKey: 'revenue', icon: DollarSign },
  { id: 'members', labelKey: 'activeMembers', icon: Users },
  { id: 'horses', labelKey: 'horseParc', icon: Activity },
  { id: 'occupancy', labelKey: 'occupancyRate', icon: Calendar },
  { id: 'stockAlerts', labelKey: 'stockAlerts', icon: Package },
  { id: 'attendance', labelKey: 'prochainesSeances', icon: BarChart3 },
];

export const RoleFormModal: React.FC<RoleFormModalProps> = ({
  editingRole,
  sidebarItems,
  saving,
  onSave,
  onChange,
  onClose,
}) => {
  const { t } = useTranslation();

  const toggleModule = (modId: string) => {
    const current = editingRole?.modules || [];
    const next = current.includes(modId)
      ? current.filter(m => m !== modId)
      : [...current, modId];
    onChange({ ...editingRole, modules: next });
  };

  const toggleDashboard = (dashId: string) => {
    const current = editingRole?.dashboards || [];
    const next = current.includes(dashId)
      ? current.filter(d => d !== dashId)
      : [...current, dashId];
    onChange({ ...editingRole, dashboards: next });
  };

  const dashboardItems = DASHBOARDS.map(d => ({
    id: d.id,
    label: t(d.labelKey),
    icon: d.icon,
  }));

  const moduleItems = sidebarItems.map(item => ({
    id: item.id,
    label: item.label,
    icon: item.icon,
  }));

  return (
    <div className="fixed inset-0 z-[10001] flex items-center justify-center p-4 bg-olive/40 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-cream w-full max-w-4xl rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="bg-olive p-8 text-cream flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Shield className="w-8 h-8 text-gold" />
            <h3 className="text-2xl font-serif italic">
              {editingRole?.id ? t('editRole') : t('createRole')}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center transition-all"
          >
            <CheckCircle2 className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={onSave} className="flex-1 overflow-y-auto p-10 space-y-8">
          <div className="grid grid-cols-1 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 ml-4">
                {t('roleName')}
              </label>
              <input
                required
                value={editingRole?.name || ''}
                onChange={e => onChange({ ...editingRole, name: e.target.value })}
                placeholder={t('roleNamePlaceholder') || 'Ex : Comptable, Moniteur Senior...'}
                className="w-full bg-white rounded-3xl border-none focus:ring-2 focus:ring-gold py-4 px-6 text-olive font-bold"
              />
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h4 className="text-sm font-black uppercase tracking-widest text-olive flex items-center gap-2">
                <Lock className="w-4 h-4 text-gold" /> {t('modulesAccessed')}
              </h4>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...editingRole,
                    modules: sidebarItems.map(i => i.id),
                  })
                }
                className="text-[10px] font-bold text-gold hover:underline"
              >
                {t('admin:enableAll')}
              </button>
            </div>
            <RoleToggleGrid
              items={moduleItems}
              selected={editingRole?.modules || []}
              onToggle={toggleModule}
              variant="vertical"
            />
          </div>

          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h4 className="text-sm font-black uppercase tracking-widest text-olive flex items-center gap-2">
                <LayoutDashboard className="w-4 h-4 text-gold" /> {t('dashboardsAccessed')}
              </h4>
              <button
                type="button"
                onClick={() =>
                  onChange({
                    ...editingRole,
                    dashboards: DASHBOARDS.map(d => d.id),
                  })
                }
                className="text-[10px] font-bold text-gold hover:underline"
              >
                {t('admin:enableAll')}
              </button>
            </div>
            <RoleToggleGrid
              items={dashboardItems}
              selected={editingRole?.dashboards || []}
              onToggle={toggleDashboard}
              variant="horizontal"
            />
          </div>

          <div className="bg-gold/5 p-6 rounded-3xl border border-gold/10 flex items-start gap-4">
            <AlertTriangle className="w-6 h-6 text-gold shrink-0 mt-1" />
            <div className="space-y-2">
              <p className="text-xs font-bold text-olive">{t('rolesPermissionsWarning')}</p>
              <p className="text-[10px] text-olive/60 leading-relaxed font-medium">
                {t('rolesPermissionsWarningDesc')}
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-10">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="rounded-full px-8"
            >
              {t('cancel')}
            </Button>
            <Button
              type="submit"
              disabled={
                saving ||
                !editingRole?.name?.trim() ||
                ((editingRole?.modules?.length || 0) === 0 &&
                  (editingRole?.dashboards?.length || 0) === 0)
              }
              className="bg-olive text-cream rounded-full px-12 shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? t('saving') : t('saveRole')}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
