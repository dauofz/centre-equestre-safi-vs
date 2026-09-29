import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Download, Plus, Upload } from 'lucide-react';
import { Button } from '../../ui/Button';
import { cn, exportToCSV, sortData } from '../../../lib/utils';
import { ModuleControls } from '../../ui/ModuleControls';
import { FinanceKPISection } from './FinanceKPISection';
import { FinanceStatusLegend } from './FinanceStatusLegend';
import { FinanceTransactionRow } from './FinanceTransactionRow';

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

interface Member {
  uid: string;
  displayName: string;
  phoneNumber?: string;
}

interface FinancesListViewProps {
  transactions: Transaction[];
  members: Member[];
  search: string;
  setSearch: (v: string) => void;
  onAddTransaction?: () => void;
  onEditTransaction?: (tx: Transaction) => void;
  onDeleteTransaction?: (id: string) => void;
  onUpdateTransaction?: (id: string, data: any) => void;
  onImport?: (file: File) => void;
}

export const FinancesListView: React.FC<FinancesListViewProps> = ({
  transactions = [],
  members = [],
  search,
  setSearch,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
  onUpdateTransaction,
  onImport,
}) => {
  const { t } = useTranslation();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [viewMode, setViewMode] = React.useState<'list' | 'grid'>('list');
  const [sortBy, setSortBy] = React.useState('date');
  const [activeFilters] = React.useState({
    status: '', type: '', category: '', creator: '', minAmount: '', maxAmount: '', startDate: '', endDate: '', riderId: ''
  });
  const [displayLimit, setDisplayLimit] = React.useState(20);

  const getMemberName = (uid: string) => members.find(m => m.uid === uid)?.displayName || 'Inconnu';

  const filtered = sortData(transactions.filter(tx => {
    const s = (search || '').toLowerCase();
    const description = (tx as any).title || tx.description || '';
    const memberName = (getMemberName(tx.userId) || '').toLowerCase();
    const matchesSearch = description.toLowerCase().includes(s) || memberName.includes(s);
    if (!matchesSearch) return false;
    if (activeFilters.status && tx.status !== activeFilters.status) return false;
    if (activeFilters.type && tx.type !== activeFilters.type) return false;
    if (activeFilters.riderId && tx.userId !== activeFilters.riderId) return false;
    return true;
  }), sortBy);

  const displayed = filtered.slice(0, displayLimit);
  const hasMore = filtered.length > displayLimit;

  const loadMore = () => setDisplayLimit(prev => prev + 20);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4">
      <input type="file" ref={fileInputRef} onChange={(e) => { const file = e.target.files?.[0]; if (file && onImport) onImport(file); }} className="hidden" accept=".csv,.json" />
      <ModuleControls 
        title={t('financeModule')} viewMode={viewMode} setViewMode={setViewMode} search={search} setSearch={setSearch} sortBy={sortBy} setSortBy={setSortBy} 
        sortOptions={[{ id: 'date', label: t('sort_date') }, { id: 'amount', label: t('sort_amount') }, { id: 'status', label: t('sort_status') }]}
        placeholder={t('searchTransaction') || 'Rechercher une transaction...'} count={filtered.length} countLabel={t('activeTransactions')}
        actions={
          <div className="flex gap-2 w-full sm:w-auto">
            <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="px-4 py-2 text-[10px] items-center"><Upload className="w-3 h-3 mr-2" /> {t('importData')}</Button>
            <Button 
              variant="outline" 
              onClick={() => exportToCSV(transactions, 'transactions')}
              className="px-4 py-2 text-[10px] items-center"
            >
              <Download className="w-3 h-3 mr-2" /> {t('exportData')}
            </Button>
            <Button onClick={onAddTransaction} className="px-6 py-2 bg-olive text-white rounded-xl text-[10px] grow sm:grow-0"><Plus className="w-3 h-3 mr-2" /> {t('addTransaction')}</Button>
          </div>
        }
      />

      <FinanceKPISection transactions={transactions} />
      <FinanceStatusLegend />

      <div className="bg-white/40 backdrop-blur-xl border border-white/20 p-6 sm:p-8 rounded-[40px] shadow-sm overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-olive/5">
              <th className="pb-4 text-[10px] uppercase tracking-widest font-black text-olive/40 px-4">{t('date')}</th>
              <th className="pb-4 text-[10px] uppercase tracking-widest font-black text-olive/40 px-4">{t('financeTableTiers')}</th>
              <th className="pb-4 text-[10px] uppercase tracking-widest font-black text-olive/40 px-4">{t('amount')}</th>
              <th className="pb-4 text-[10px] uppercase tracking-widest font-black text-olive/40 px-4">{t('status')}</th>
              <th className="pb-4 text-[10px] uppercase tracking-widest font-black text-olive/40 text-right px-4">{t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {displayed.map((tx) => (
              <FinanceTransactionRow
                key={tx.id}
                transaction={tx}
                members={members}
                onEdit={onEditTransaction}
                onDelete={onDeleteTransaction}
                onUpdate={onUpdateTransaction}
              />
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-sm text-olive/30 italic font-bold">{t('noData')}</p>
          </div>
        )}
      </div>

      {hasMore && (
        <div className="flex justify-center mt-8">
          <Button 
            variant="outline" 
            onClick={loadMore}
            className="px-12 py-4 rounded-full text-[10px] uppercase font-black tracking-[0.2em] border-olive/20 hover:border-gold hover:text-gold transition-all group"
          >
            {t('showMore')} ({filtered.length - displayed.length} restants)
          </Button>
        </div>
      )}
    </motion.div>
  );
};
