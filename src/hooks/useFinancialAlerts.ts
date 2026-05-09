import { useEffect, useState } from 'react';
import { Member, TransactionData } from '../types';
import { useData } from '../context/DataContext';

export function useFinancialAlerts() {
  const { membersList, transactions } = useData();
  const [alerts, setAlerts] = useState<any[]>([]);

  useEffect(() => {
    if (!membersList.length) return;

    const newAlerts: any[] = [];
    const today = new Date();

    // 1. Detect Unpaid Members
    membersList.forEach(member => {
      const memberTx = transactions.filter(tx => tx.userId === member.uid || tx.memberUid === member.uid);
      const hasOverdue = memberTx.some(tx => {
        if (tx.status === 'paid' || tx.type === 'quote' || tx.type === 'expense') return false;
        const dueDate = tx.dueDate ? new Date(tx.dueDate) : null;
        return dueDate && dueDate < today && tx.status !== 'paid';
      });

      if (hasOverdue || member.isUnpaid) {
        newAlerts.push({
          id: `unpaid-${member.uid}`,
          memberId: member.uid,
          memberPhone: member.phone,
          memberEmail: member.email,
          lastRecoveryAction: member.lastRecoveryAction,
          type: 'unpaid',
          label: `${member.displayName} a des impayés en attente`,
          severity: 'critical',
          category: 'finance',
          date: 'Aujourd\'hui'
        });
      }
    });

    // 2. Detect Low Stock
    // Stock alerts are already computed in useAdminPanelLogic,
    // but centralizing them here would be better.

    setAlerts(newAlerts);
  }, [membersList, transactions]);

  return alerts;
}
