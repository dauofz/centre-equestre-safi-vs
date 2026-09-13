import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import {
  ShieldCheck,
  Plus,
} from 'lucide-react';
import { db, handleFirestoreError } from '../../lib/firebase';
import { collection, onSnapshot, doc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '../ui/Button';
import { OperationType } from '../../types';
import { RoleCard } from './roles/RoleCard';
import { RoleFormModal } from './roles/RoleFormModal';
import type { Role } from './roles/types';

export const RolesModule: React.FC<{ sidebarItems: any[] }> = ({ sidebarItems }) => {
  const { t } = useTranslation();
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Partial<Role> | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'roles'),
      (snap) => {
        const rolesData = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Role));
        setRoles(rolesData);
        setLoading(false);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'roles');
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRole?.name) return;
    setSaving(true);
    try {
      const cleanData = {
        name: editingRole.name.trim(),
        modules: editingRole.modules || [],
        dashboards: editingRole.dashboards || [],
        description: editingRole.description || '',
        updatedAt: serverTimestamp(),
      };

      if (editingRole.id) {
        await setDoc(doc(db, 'roles', editingRole.id), cleanData, { merge: true });
      } else {
        const slugId = cleanData.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
        await setDoc(doc(db, 'roles', slugId), {
          ...cleanData,
          createdAt: serverTimestamp(),
        });
      }

      setIsModalOpen(false);
      setEditingRole(null);
    } catch (err) {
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

  const handleOpenCreate = () => {
    setEditingRole({ modules: [], dashboards: [] });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (role: Role) => {
    setEditingRole(role);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingRole(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-[clamp(1.5rem,4vw,2.5rem)] font-serif italic text-olive">
            {t('rolesModule')}
          </h2>
          <p className="text-[10px] uppercase font-black tracking-[0.2em] text-olive/40">
            {t('rolesAndPermissionsDesc')}
          </p>
        </div>
        <Button
          onClick={handleOpenCreate}
          className="bg-olive text-cream rounded-full px-8 py-4 shadow-xl hover:bg-gold transition-all"
        >
          <Plus className="w-4 h-4 mr-2" /> {t('createRole')}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roles.map(role => (
          <RoleCard
            key={role.id}
            role={role}
            sidebarItems={sidebarItems}
            onEdit={() => handleOpenEdit(role)}
            onDelete={() => handleDelete(role.id)}
          />
        ))}
      </div>

      {isModalOpen && (
        <RoleFormModal
          editingRole={editingRole}
          sidebarItems={sidebarItems}
          saving={saving}
          onSave={handleSave}
          onChange={setEditingRole}
          onClose={handleCloseModal}
        />
      )}
    </motion.div>
  );
};
