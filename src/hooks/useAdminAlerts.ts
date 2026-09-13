import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useData } from '../context/DataContext';
import { useHorsesList } from './queries';
import { StockItem } from '../types';

export function useAdminAlerts() {
  const { t } = useTranslation();
  const contextHorses = useHorsesList();
  const { 
    membersList: members = [], 
    stocks: contextStocks = [], 
    transactions = [],
  } = useData();
  
  const stock = contextStocks as StockItem[];
  const horses = contextHorses;

  const alerts = useMemo(() => {
    const allAlerts: any[] = [];

    // 1. Alertes Financières
    transactions.filter(tx => tx.type === 'invoice' && tx.status === 'unpaid').forEach(tx => {
      const member = members.find(m => m.uid === tx.userId);
      allAlerts.push({
        id: `unpaid-${tx.id}`,
        type: 'unpaid',
        label: `${member?.displayName || 'Adhérent'} - Impayé: ${tx.totalTTC || tx.amount} DH (${tx.title})`,
        severity: 'critical',
        category: 'finance',
        amount: tx.totalTTC || tx.amount,
        memberPhone: member?.phoneNumber,
        memberEmail: member?.email,
        memberId: tx.userId,
        date: 'Aujourd\'hui'
      });
    });

    // 2. Alertes Stocks
    stock.filter(s => s.quantity <= s.threshold || s.quantity < 50).forEach(s => {
      let dailyConsumption = 0;
      if (s.category === 'feed') dailyConsumption = horses.length * 0.5;
      else if (s.category === 'equipment') dailyConsumption = 2;
      else dailyConsumption = 0.5;

      const daysLeft = dailyConsumption > 0 ? Math.floor(s.quantity / dailyConsumption) : 99;
      
      allAlerts.push({
        id: `stock-${s.id}`,
        type: 'stock',
        label: `${s.name} - ${daysLeft <= 0 ? 'Épuisé' : `Épuisement prévu dans ${daysLeft} jours`} (${s.quantity} ${s.unit})`,
        severity: (s.quantity === 0 || daysLeft <= 3) ? 'critical' : 'warning',
        category: 'stock',
        daysLeft,
        date: daysLeft <= 3 ? 'Urgent' : 'À prévoir'
      });
    });

    // 3. Alertes Santé Chevaux
    horses.filter(h => h.status === 'Injured' || h.healthStatus === 'critical').forEach(h => {
      allAlerts.push({
        id: `health-${h.id}`,
        type: 'health',
        label: `${h.name} - État de santé nécessite une attention`,
        severity: 'critical',
        category: 'horses',
        date: 'En cours'
      });
    });

    // 4. Alertes Administratives
    members.filter(m => (!m.rgpdConsent || !m.licenseNumber || !m.insuranceNumber) && m.status === 'active').forEach(m => {
      allAlerts.push({
        id: `incomplete-${m.uid}`,
        type: 'missing_info',
        label: `${m.displayName} - Dossier administratif incomplet`,
        severity: 'warning',
        category: 'riders',
        date: 'Rappel'
      });
    });

    return allAlerts;
  }, [members, stock, horses, transactions, t]);

  return alerts;
}
