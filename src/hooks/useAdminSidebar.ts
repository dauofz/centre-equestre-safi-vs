import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { TrendingUp, Users, Activity, DollarSign, Package, Calendar, Share2, Archive, Settings, LayoutDashboard, ShieldPlus, ShieldCheck, Camera } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

export function useAdminSidebar(userRole: string) {
  const { t } = useTranslation();
  const { isAdmin, member, permissions } = useAuth();
  const { roles: contextRoles } = useData();

  const allSidebarItems = useMemo(() => [
    { id: 'dashboard', label: t('admin:dashboard', 'Tableau de Bord'), icon: TrendingUp, defaultRoles: ['admin', 'manager', 'secretary', 'instructor'] },
    { id: 'analytics', label: t('admin:analytics', 'Centre d’Analyse'), icon: LayoutDashboard, defaultRoles: ['admin', 'manager'] },
    { id: 'members', label: t('admin:members', 'Annuaire des Adhérents'), icon: Users, defaultRoles: ['admin', 'manager', 'secretary'] },
    { id: 'roles', label: t('admin:roles', 'Gestion des Rôles'), icon: ShieldPlus, defaultRoles: ['admin'] },
    { id: 'galops', label: t('admin:galops', 'Référentiel des Galops'), icon: ShieldCheck, defaultRoles: ['admin'] },
    { id: 'users', label: t('admin:users', 'Administration des Accès'), icon: ShieldCheck, defaultRoles: ['admin'] },
    { id: 'horses', label: t('admin:horses', 'Gestion de la Cavalerie'), icon: Activity, defaultRoles: ['admin', 'manager', 'instructor'] },
    { id: 'finances', label: t('admin:finances', 'Finances & Recettes'), icon: DollarSign, defaultRoles: ['admin', 'manager'] },
    { id: 'planning', label: t('admin:planning', 'Planning & Séances'), icon: Calendar, defaultRoles: ['admin', 'manager', 'secretary', 'instructor'] },
    { id: 'stocks', label: t('admin:stocks', 'Stocks & Équipements'), icon: Package, defaultRoles: ['admin', 'manager'] },
    { id: 'showcase', label: t('admin:showcase', 'Paramètres de la Vitrine'), icon: Camera, defaultRoles: ['admin', 'manager'] },
    { id: 'comm', label: t('admin:news', 'Actualités'), icon: Share2, defaultRoles: ['admin', 'manager', 'secretary'] },
    { id: 'archives', label: t('admin:archives', 'Archives'), icon: Archive, defaultRoles: ['admin', 'manager'] },
    { id: 'config', label: t('admin:config', 'Configuration Système'), icon: Settings, defaultRoles: ['admin'] },
  ], [t]);

  const sidebarGroups = useMemo(() => {
    const allGroups = [
      { id: 'administration', label: t('administrationLabel'), items: allSidebarItems.filter(i => ['dashboard', 'analytics', 'members', 'roles', 'galops', 'users'].includes(i.id)) },
      { id: 'operations', label: t('operationsLabel'), items: allSidebarItems.filter(i => ['horses', 'finances', 'planning', 'stocks'].includes(i.id)) },
      { id: 'communication', label: t('communicationLabel'), items: allSidebarItems.filter(i => ['showcase', 'comm', 'archives'].includes(i.id)) },
      { id: 'platform', label: t('platformLabel'), items: allSidebarItems.filter(i => ['config'].includes(i.id)) }
    ];

    const isAdminUser = isAdmin || userRole === 'admin' || member?.roles?.includes('admin');
    const userRoleNames = member?.roles || [userRole];

    const customModules = new Set<string>();
    contextRoles.forEach(r => {
      if (userRoleNames.includes(r.name) || userRoleNames.includes(r.id)) {
        r.modules?.forEach((m: string) => customModules.add(m));
      }
    });

    return allGroups.map(group => ({
      ...group,
      items: group.items.filter(item => {
        // Match the exact same logic as route security check in AdminPanel.tsx
        const isDashboard = item.id === 'dashboard';
        const isConfig = item.id === 'config';
        return isAdminUser || isDashboard || isConfig || (permissions?.modules?.includes(item.id) ?? false);
      })
    })).filter(group => group.items.length > 0);
  }, [userRole, member, contextRoles, allSidebarItems, t, isAdmin, permissions]);

  return { sidebarGroups, allSidebarItems };
}