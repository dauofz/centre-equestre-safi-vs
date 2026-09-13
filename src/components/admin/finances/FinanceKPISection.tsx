import React from 'react';
import { useTranslation } from 'react-i18next';
import { TrendingUp, AlertTriangle } from 'lucide-react';

interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: string;
  status: 'paid' | 'pending' | 'unpaid' | 'refunded';
  paymentMethod: string;
  date: any;
  description: string;
  phoneNumber?: string;
}

interface FinanceKPISectionProps {
  transactions: Transaction[];
}

export const FinanceKPISection: React.FC<FinanceKPISectionProps> = ({ transactions }) => {
  const { t } = useTranslation();

  const totalRevenue = transactions
    .filter(tx => (tx.status === 'paid' || (tx.status as string) === 'partial') && tx.type !== 'quote')
    .reduce((acc, tx) => tx.type === 'credit_note' ? acc - (Number(tx.amount) || 0) : acc + (Number(tx.amount) || 0), 0);

  const totalUnpaid = transactions
    .filter(tx => (tx.status === 'unpaid' || tx.status === 'pending') && tx.type !== 'quote')
    .reduce((acc, tx) => acc + (Number(tx.amount) || 0), 0);

  const paidCount = transactions.filter(
    tx => (tx.status === 'paid' || (tx.status as string) === 'partial') && tx.type !== 'quote'
  ).length;

  const unpaidCount = transactions.filter(
    tx => (tx.status === 'unpaid' || tx.status === 'pending') && tx.type !== 'quote'
  ).length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
      <div className="p-8 rounded-[40px] bg-emerald-500/5 border border-emerald-500/10 flex items-start gap-6 shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center shrink-0">
          <TrendingUp className="w-7 h-7 text-emerald-600" />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase font-black tracking-widest text-emerald-600">{t('totalRevenue')}</span>
          <h3 className="text-4xl font-serif italic text-emerald-700">{totalRevenue.toLocaleString()} DH</h3>
          <span className="text-[10px] font-bold text-emerald-500/60">
            {paidCount} transactions
          </span>
        </div>
      </div>
      <div className="p-8 rounded-[40px] bg-rose-500/5 border border-rose-500/10 flex items-start gap-6 shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-rose-500/10 flex items-center justify-center shrink-0">
          <AlertTriangle className="w-7 h-7 text-rose-600" />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase font-black tracking-widest text-rose-600">{t('detectedUnpaid')}</span>
          <h3 className="text-4xl font-serif italic text-rose-700">{totalUnpaid.toLocaleString()} DH</h3>
          <span className="text-[10px] font-bold text-rose-500/60">
            {unpaidCount} transactions
          </span>
        </div>
      </div>
    </div>
  );
};
