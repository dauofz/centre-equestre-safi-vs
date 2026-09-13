import { useState, useCallback, useMemo } from 'react';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { useData } from '../context/DataContext';
import { useAdminAlerts } from './useAdminAlerts';
import { useAdminSidebar } from './useAdminSidebar';
import { useAdminKPIs } from './useAdminKPIs';
import { COLLECTIONS } from '../constants/firestore';

export interface AdminDashboardState {
  alertCols: number;
  setAlertCols: (cols: number) => void;
  shouldWipeOnSeed: boolean;
  setShouldWipeOnSeed: (wipe: boolean) => void;
  kpiOrder: string[];
  setKpiOrder: (order: string[]) => void;
  analyticsKpiOrder: string[];
  setAnalyticsKpiOrder: (order: string[]) => void;
  alertOrder: string[];
  setAlertOrder: (order: string[]) => void;
  criticalAlerts: any[];
  sidebarGroups: any[];
  allSidebarItems: any[];
  roleKPIs: any[];
  filteredStaff: any[];
  revenueData: { month: string; revenue: number }[];
}

export function useAdminDashboard(userRole: string): AdminDashboardState {
  const {
    membersList: members = [],
    transactions = [],
  } = useData();

  const [alertCols, setAlertCols] = useState(2);
  const [shouldWipeOnSeed, setShouldWipeOnSeed] = useState(false);

  const [kpiOrder, setKpiOrderState] = useState<string[]>(() => {
    const saved = localStorage.getItem('ces_dashboard_kpi_order');
    return saved ? JSON.parse(saved) : [];
  });

  const [analyticsKpiOrder, setAnalyticsKpiOrderState] = useState<string[]>(() => {
    const saved = localStorage.getItem('ces_analytics_kpi_order');
    return saved ? JSON.parse(saved) : [];
  });

  const [alertOrder, setAlertOrderState] = useState<string[]>(() => {
    const saved = localStorage.getItem('ces_alert_order');
    return saved ? JSON.parse(saved) : [];
  });

  const setKpiOrder = useCallback((newOrder: string[]) => {
    setKpiOrderState(newOrder);
    localStorage.setItem('ces_dashboard_kpi_order', JSON.stringify(newOrder));
  }, []);

  const setAnalyticsKpiOrder = useCallback((newOrder: string[]) => {
    setAnalyticsKpiOrderState(newOrder);
    localStorage.setItem('ces_analytics_kpi_order', JSON.stringify(newOrder));
  }, []);

  const setAlertOrder = useCallback((newOrder: string[]) => {
    setAlertOrderState(newOrder);
    localStorage.setItem('ces_alert_order', JSON.stringify(newOrder));
  }, []);

  const criticalAlerts = useAdminAlerts();
  const { sidebarGroups, allSidebarItems } = useAdminSidebar(userRole);
  const roleKPIs = useAdminKPIs(userRole, criticalAlerts);

  const filteredStaff = useMemo(() => {
    return members.filter(m => {
      const hasSystemStaffRole = m.roles?.some((r: string) =>
        ['admin', 'manager', 'instructor', 'secretary'].includes(r)
      );
      return hasSystemStaffRole;
    });
  }, [members]);

  const revenueData = useMemo(() => {
    const aggregated = transactions
      .filter((tx: any) => tx.amount && !tx.archived)
      .reduce<Record<string, number>>((acc, tx: any) => {
        const d = tx.date?.toDate?.() || new Date(tx.date || Date.now());
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        acc[key] = (acc[key] || 0) + Number(tx.amount);
        return acc;
      }, {});

    return Object.entries(aggregated).map(([month, revenue]) => ({ month, revenue }));
  }, [transactions]);

  return {
    alertCols, setAlertCols,
    shouldWipeOnSeed, setShouldWipeOnSeed,
    kpiOrder, setKpiOrder,
    analyticsKpiOrder, setAnalyticsKpiOrder,
    alertOrder, setAlertOrder,
    criticalAlerts,
    sidebarGroups, allSidebarItems,
    roleKPIs,
    filteredStaff,
    revenueData,
  };
}

export async function handleRecoveryAction(memberId: string, method: 'whatsapp' | 'email'): Promise<boolean> {
  try {
    await setDoc(doc(db, COLLECTIONS.MEMBERS, memberId), {
      lastRecoveryAction: {
        method,
        date: serverTimestamp(),
        performedBy: auth.currentUser?.uid
      }
    }, { merge: true });
    return true;
  } catch (e) {
    console.error('Error recording recovery action:', e);
    return false;
  }
}
