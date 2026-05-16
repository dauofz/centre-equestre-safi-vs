import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Plus, 
  Trash2, 
  Edit2, 
  Lock, 
  LayoutGrid, 
  ChevronRight,
  Shield,
  CheckCircle2,
  AlertTriangle,
  LayoutDashboard,
  Users,
  Activity,
  Calendar,
  DollarSign,
  Package,
  BarChart3
} from 'lucide-react';
import { db, handleFirestoreError } from '../../lib/firebase';
import { collection, onSnapshot, doc, setDoc, addDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';
import { OperationType } from '../../types';

interface Role {
  id: string;
  name: string;
  modules: string[];
  dashboards: string[];
  description?: string;
}

export const RolesModule: React.FC<{ sidebarItems: any[] }> = ({ sidebarItems }) => {
  const { t } = useTranslation();
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Partial<Role> | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'roles'), (snap) => {
      const rolesData = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Role));
      setRoles(rolesData);
      setLoading(false);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'roles');
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRole?.name) return;
    setSaving(true);
    try {
      // CLEAN DATA: Only keep allowed fields
      const cleanData = {
        name: editingRole.name.trim(),
        modules: editingRole.modules || [],
        dashboards: editingRole.dashboards || [],
        description: editingRole.description || '',
        updatedAt: serverTimestamp()
      };
      
      console.log('[RolesModule V3] Saving clean data:', cleanData);
      
      if (editingRole.id) {
        // UPDATE
        const roleRef = doc(db, 'roles', editingRole.id);
        await setDoc(roleRef, cleanData, { merge: true });
      } else {
        // CREATE
        const slugId = cleanData.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
        const roleRef = doc(db, 'roles', slugId);
        await setDoc(roleRef, { 
          ...cleanData, 
          createdAt: serverTimestamp() 
        });
      }
      
      setIsModalOpen(false);
      setEditingRole(null);
      console.log('[RolesModule V3] Save successful!');
    } catch (err) {
      console.error('[RolesModule V3] Save error details:', err);
      handleFirestoreError(err, OperationType.WRITE, 'roles');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm(t('confirmDelete'))) return;
    try {
      await deleteDoc(doc(db, 'roles', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `roles/${id}`);
    }
  };

  const toggleModule = (modId: string) => {
    const current = editingRole?.modules || [];
    const next = current.includes(modId) 
      ? current.filter(m => m !== modId) 
      : [...current, modId];
    setEditingRole({ ...editingRole, modules: next });
  };

  const toggleDashboard = (dashId: string) => {
    const current = editingRole?.dashboards || [];
    const next = current.includes(dashId) 
      ? current.filter(d => d !== dashId) 
      : [...current, dashId];
    setEditingRole({ ...editingRole, dashboards: next });
  };

  const DASHBOARDS = [
    { id: 'revenue', label: t('revenue'), icon: DollarSign },
    { id: 'members', label: t('activeMembers'), icon: Users },
    { id: 'horses', label: t('horseParc'), icon: Activity },
    { id: 'occupancy', label: t('occupancyRate'), icon: Calendar },
    { id: 'stockAlerts', label: t('stockAlerts'), icon: Package },
    { id: 'attendance', label: t('prochainesSeances'), icon: BarChart3 }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-[clamp(1.5rem,4vw,2.5rem)] font-serif italic text-olive">{t('rolesModule')}</h2>
          <p className="text-[10px] uppercase font-black tracking-[0.2em] text-olive/40">{t('rolesAndPermissionsDesc')}</p>
        </div>
        <Button onClick={() => { setEditingRole({ modules: [], dashboards: [] }); setIsModalOpen(true); }} className="bg-olive text-cream rounded-full px-8 py-4 shadow-xl hover:bg-gold transition-all">
          <Plus className="w-4 h-4 mr-2" /> {t('createRole')}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roles.map(role => (
          <div key={role.id} className="bg-white rounded-[32px] p-8 border border-olive/5 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
              <button onClick={() => { setEditingRole(role); setIsModalOpen(true); }} className="p-2 bg-olive/5 text-olive hover:bg-olive hover:text-white rounded-full transition-all">
                <Edit2 className="w-4 h-4" />
              </button>
              <button onClick={() => handleDelete(role.id)} className="p-2 bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white rounded-full transition-all">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-olive/5 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-gold" />
              </div>
              <h3 className="text-xl font-bold text-olive">{role.name}</h3>
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-[8px] font-black uppercase tracking-widest text-olive/20 mb-3">{t('modulesAccessed')}</p>
                <div className="flex flex-wrap gap-2">
                  {role.modules.map(modId => {
                    const mod = sidebarItems.find(i => i.id === modId);
                    if (!mod) return null;
                    return (
                      <div key={modId} className="flex items-center gap-2 px-3 py-1.5 bg-cream/50 rounded-xl border border-olive/5 text-[10px] font-bold text-olive">
                        <mod.icon className="w-3 h-3 text-gold" />
                        <span>{mod.label}</span>
                      </div>
                    );
                  })}
                  {role.modules.length === 0 && <p className="text-[10px] text-olive/30 italic">{t('noModulesAssigned')}</p>}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[10001] flex items-center justify-center p-4 bg-olive/40 backdrop-blur-md">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-cream w-full max-w-4xl rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="bg-olive p-8 text-cream flex justify-between items-center">
              <div className="flex items-center gap-4">
                <Shield className="w-8 h-8 text-gold" />
                <h3 className="text-2xl font-serif italic">{editingRole?.id ? t('editRole') : t('createRole')}</h3>
              </div>
              <button 
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setEditingRole(null);
                }} 
                className="w-10 h-10 rounded-full hover:bg-white/10 flex items-center justify-center transition-all"
              >
                <CheckCircle2 className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-10 space-y-8">
              <div className="grid grid-cols-1 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 ml-4">{t('roleName')}</label>
                  <input 
                    required
                    value={editingRole?.name || ''}
                    onChange={e => setEditingRole({...editingRole, name: e.target.value})}
                    placeholder={t('roleNamePlaceholder')}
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
                    onClick={() => setEditingRole({...editingRole, modules: sidebarItems.map(i => i.id)})}
                    className="text-[10px] font-bold text-gold hover:underline"
                  >
                    {t('toutActiver')}
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {sidebarItems.map(item => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleModule(item.id)}
                      className={cn(
                        "p-4 rounded-3xl border-2 transition-all flex flex-col items-center gap-3",
                        editingRole?.modules?.includes(item.id)
                          ? "bg-white border-gold text-gold shadow-lg"
                          : "bg-white/50 border-transparent text-olive/30 grayscale opacity-60"
                      )}
                    >
                      <item.icon className="w-6 h-6" />
                      <span className="text-[10px] font-black uppercase text-center leading-tight">{item.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-black uppercase tracking-widest text-olive flex items-center gap-2">
                    <LayoutDashboard className="w-4 h-4 text-gold" /> {t('dashboardsAccessed')}
                  </h4>
                  <button 
                    type="button"
                    onClick={() => setEditingRole({...editingRole, dashboards: DASHBOARDS.map(d => d.id)})}
                    className="text-[10px] font-bold text-gold hover:underline"
                  >
                    {t('toutActiver')}
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {DASHBOARDS.map(dash => (
                    <button
                      key={dash.id}
                      type="button"
                      onClick={() => toggleDashboard(dash.id)}
                      className={cn(
                        "p-4 rounded-3xl border-2 transition-all flex items-center gap-3",
                        editingRole?.dashboards?.includes(dash.id)
                          ? "bg-white border-gold text-gold shadow-lg"
                          : "bg-white/50 border-transparent text-olive/30 grayscale opacity-60"
                      )}
                    >
                      <dash.icon className="w-5 h-5 shrink-0" />
                      <span className="text-[10px] font-black uppercase text-left leading-tight">{dash.label}</span>
                    </button>
                  ))}
                </div>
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
                <Button type="button" variant="outline" onClick={() => { setIsModalOpen(false); setEditingRole(null); }} className="rounded-full px-8">{t('cancel')}</Button>
                <Button 
                  type="submit" 
                  disabled={
                    saving || 
                    !editingRole?.name?.trim() || 
                    ((editingRole?.modules?.length || 0) === 0 && (editingRole?.dashboards?.length || 0) === 0)
                  } 
                  className="bg-olive text-cream rounded-full px-12 shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? t('saving') : t('saveRole')}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};
