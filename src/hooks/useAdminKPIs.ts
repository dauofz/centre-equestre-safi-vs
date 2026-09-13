import { useMemo } from 'react';
import { DollarSign, Users, Calendar, Activity, Package, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useHorsesList } from './queries';
import { getRandInt } from '../lib/utils';

export function useAdminKPIs(userRole: string, criticalAlerts: any[]) {
  const { isAdmin, member } = useAuth();
  const contextHorses = useHorsesList();
  const { 
    membersList: members = [], 
    lessons = [], 
    transactions = [],
    roles: contextRoles = [],
  } = useData();

  const horses = contextHorses;

  const roleKPIs = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    // 1. FINANCE
    const paidTransactions = transactions.filter(tx =>
      (tx.type === 'invoice' || tx.type === 'payment') &&
      tx.status === 'paid' &&
      (tx.date?.toDate?.() || new Date(tx.date)).getFullYear() === currentYear
    );
    const totalRevenue = paidTransactions.reduce((sum, tx) => sum + (tx.totalTTC || tx.amount || 0), 0);

    // 2. EXPLOITATION & PLANNING
    const totalCapacity = lessons.reduce((sum, l) => sum + (l.maxRiders || 8), 0);
    const totalRiders = lessons.reduce((sum, l) => sum + (l.riderIds?.length || 0), 0);
    const fillingRate = totalCapacity > 0 ? Math.round((totalRiders / totalCapacity) * 100) : 0;

    // 3. CAVALIERS
    const activeMembersCount = members.filter(m => m.status === 'active').length;
    const incompleteDossiersCount = members.filter(m => m.status === 'active' && (!m.rgpdConsent || !m.licenseNumber || !m.insuranceNumber)).length;

    const userRoleNames = member?.roles || [userRole];
    const isAdminUser = isAdmin || userRole === 'admin' || member?.roles?.includes('admin');

    // Get dashboards from custom roles
    const customDashboards = new Set<string>();
    contextRoles.forEach(r => {
      if (userRoleNames.includes(r.name) || userRoleNames.includes(r.id)) {
        r.dashboards?.forEach((d: string) => customDashboards.add(d));
      }
    });

    const isAuthorized = (id: string, defaultRoles: string[]) => {
      if (isAdminUser) return true;
      if (customDashboards.has(id)) return true;
      return defaultRoles.some(r => userRoleNames.includes(r));
    };

    const baseKPIs = [
      { id: 'revenue', title: 'Chiffre d’affaires', value: `${totalRevenue.toLocaleString()} DH`, change: `Total ${currentYear}`, icon: DollarSign, trend: 'up', roles: ['admin', 'manager'] },
      { id: 'members', title: 'Membres actifs', value: activeMembersCount, change: `+${activeMembersCount > 0 ? Math.round(activeMembersCount*0.05) : 0} ce mois`, icon: Users, trend: 'up', roles: ['admin', 'manager', 'secretary'] },
      { id: 'attendance', title: 'Taux d’occupation', value: `${fillingRate}%`, change: 'Moyen global', icon: Calendar, trend: 'up', roles: ['admin', 'manager', 'secretary', 'instructor'] },
      { id: 'horses', title: 'Chevaux actifs', value: horses.filter(h => h.status === 'Active').length, change: `${horses.length} au total`, icon: Activity, trend: 'up', roles: ['admin', 'manager', 'instructor'] },
      { id: 'stockAlerts', title: 'Alertes Stocks', value: criticalAlerts.filter(a => a.category === 'stock').length, change: 'À vérifier', icon: Package, trend: 'down', roles: ['admin', 'manager'] },
      { id: 'dossiers', title: 'Dossiers incomplets', value: incompleteDossiersCount, change: 'Action requise', icon: FileText, trend: 'down', roles: ['admin', 'manager', 'secretary'] },
    ];

    return baseKPIs.filter(kpi => isAuthorized(kpi.id, kpi.roles));
  }, [userRole, members, horses, criticalAlerts, transactions, lessons, contextRoles, isAdmin, member]);

  return roleKPIs;
}
