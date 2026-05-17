import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { 
  Download, 
  Upload,
  Plus, 
  TrendingUp, 
  AlertTriangle, 
  Search, 
  History,
  User,
  Calendar,
  ShieldCheck,
  Building2,
  FileCode,
  MessageCircle,
  TrendingDown,
  FileText,
  BadgeCent,
  ChevronRight,
  Check
} from 'lucide-react';
import { Button } from '../ui/Button';
import { ActionMenu } from '../ui/ActionMenu';
import { cn, exportToCSV, sortData } from '../../lib/utils';
import { ModuleControls } from '../ui/ModuleControls';
import { generateInvoicePDF } from '../../lib/pdfUtils';
import { useData } from '../../context/DataContext';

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

interface FinancesModuleProps {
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

import { useNotifications } from '../../context/NotificationContext';

export const FinancesModule: React.FC<FinancesModuleProps> = ({ 
  transactions = [], 
  members = [],
  search,
  setSearch,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
  onUpdateTransaction,
  onImport
}) => {
  const { t } = useTranslation();
  const { showAlert, showConfirm } = useNotifications();
  const { clubSettings } = useData();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [viewMode, setViewMode] = React.useState<'list' | 'grid'>('list');
  const [sortBy, setSortBy] = React.useState('date');
  const [activeFilters, setActiveFilters] = React.useState({
    status: '', type: '', category: '', creator: '', minAmount: '', maxAmount: '', startDate: '', endDate: '', riderId: ''
  });
  const [displayLimit, setDisplayLimit] = React.useState(20);

  const getMember = (uid: string) => members.find(m => m.uid === uid);
  const getMemberName = (uid: string) => getMember(uid)?.displayName || uid;

  const handleWhatsAppReminder = (tx: Transaction) => {
    const member = getMember(tx.userId);
    const phone = member?.phoneNumber || tx.phoneNumber;
    if (!phone) {
      showAlert({
        title: t('error'),
        message: "Aucun numéro de téléphone trouvé pour ce membre.",
        type: 'error'
      });
      return;
    }
    const message = `Bonjour ${member?.displayName || ''}, un rappel concernant votre règlement de ${tx.amount} DH pour "${tx.description || 'votre séance'}". Merci de régulariser dès que possible. Cordialement, Centre Équestre de Safi.`;
    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${encoded}`, '_blank');
  };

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

  const totalRevenue = transactions
    .filter(tx => (tx.status === 'paid' || (tx.status as string) === 'partial') && tx.type !== 'quote')
    .reduce((acc, tx) => tx.type === 'credit_note' ? acc - (Number(tx.amount) || 0) : acc + (Number(tx.amount) || 0), 0);

  const totalUnpaid = transactions
    .filter(tx => (tx.status === 'unpaid' || tx.status === 'pending') && tx.type !== 'quote')
    .reduce((acc, tx) => acc + (Number(tx.amount) || 0), 0);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-4">
      <input type="file" ref={fileInputRef} onChange={(e) => { const file = e.target.files?.[0]; if (file && onImport) onImport(file); }} className="hidden" accept=".csv,.json" />
      <ModuleControls 
        title={t('financeModule')} viewMode={viewMode} setViewMode={setViewMode} search={search} setSearch={setSearch} sortBy={sortBy} setSortBy={setSortBy} 
        sortOptions={[{ id: 'date', label: t('sort_date') }, { id: 'amount', label: t('sort_amount') }, { id: 'status', label: t('sort_status') }]}
        placeholder={t('searchTransaction')} count={filtered.length} countLabel={t('activeTransactions')}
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="p-8 rounded-[40px] bg-emerald-500/5 border border-emerald-500/10 flex items-start gap-6 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center shrink-0">
            <TrendingUp className="w-7 h-7 text-emerald-600" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[10px] uppercase font-black tracking-widest text-emerald-600">{t('totalRevenue')}</span>
            <h3 className="text-4xl font-serif italic text-emerald-700">{totalRevenue.toLocaleString()} DH</h3>
            <span className="text-[10px] font-bold text-emerald-500/60">
              {transactions.filter(tx => (tx.status === 'paid' || (tx.status as string) === 'partial') && tx.type !== 'quote').length} transactions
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
              {transactions.filter(tx => (tx.status === 'unpaid' || tx.status === 'pending') && tx.type !== 'quote').length} transactions
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-6 mb-4 px-2">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]" />
          <span className="text-[10px] font-black uppercase tracking-tighter text-rose-600/60">
            {t('status_unpaid')} : <span className="font-medium normal-case">Relance nécessaire (Retard)</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]" />
          <span className="text-[10px] font-black uppercase tracking-tighter text-amber-600/60">
            {t('status_pending')} : <span className="font-medium normal-case">À vérifier (Virement/Chèque)</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500/40" />
          <span className="text-[10px] font-black uppercase tracking-tighter text-emerald-600/40">
            {t('status_paid')} : <span className="font-medium normal-case">Règlement encaissé</span>
          </span>
        </div>
      </div>

      <div className={cn("bg-white/40 backdrop-blur-xl border border-white/20 p-6 sm:p-8 rounded-[40px] shadow-sm", viewMode === 'list' ? "overflow-x-auto" : "")}>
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
              <tr key={tx.id} className={cn(
                "group transition-colors border-b border-olive/5 last:border-0",
                tx.status === 'unpaid' ? "bg-rose-50/50 hover:bg-rose-100/60" :
                tx.status === 'pending' ? "bg-amber-50/40 hover:bg-amber-100/50" :
                "hover:bg-cream/40"
              )}>
                <td className="py-4 text-xs font-bold text-olive/60 px-4">{tx.date?.toDate ? tx.date.toDate().toLocaleDateString() : new Date(tx.date).toLocaleDateString()}</td>
                <td className="py-4 px-4">
                  <div className="flex flex-col">
                    <span className="font-bold text-olive">{getMemberName(tx.userId)}</span>
                    <span className="text-[9px] font-black uppercase text-olive/30 tracking-tighter">{tx.description}</span>
                  </div>
                </td>
                <td className="py-4 px-4 font-serif italic text-olive">{(Number(tx.amount) || 0).toLocaleString()} DH</td>
                <td className="py-4 px-4">
                  <span className={cn("px-3 py-1 rounded-full text-[9px] font-black uppercase",
                    tx.status === 'paid' ? "bg-emerald-100 text-emerald-700" :
                    tx.status === 'pending' ? "bg-amber-100 text-amber-700" :
                    tx.status === 'refunded' ? "bg-slate-100 text-slate-600" :
                    "bg-rose-100 text-rose-700"
                  )}>
                    {t(`status_${tx.status}`) || tx.status}
                  </span>
                </td>
                <td className="py-4 text-right px-4">
                  <div className="flex justify-end items-center gap-3">
                    {tx.status === 'unpaid' && (
                      <button onClick={() => handleWhatsAppReminder(tx)} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500 text-white rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-emerald-600 transition-colors">
                        <MessageCircle className="w-3 h-3" /> Relance
                      </button>
                    )}
                    <button 
                      onClick={async () => {
                        try {
                          await generateInvoicePDF({ ...tx, totalTTC: tx.amount, displayName: getMemberName(tx.userId) } as any, clubSettings);
                        } catch (e) {
                          showAlert({
                            title: t('error'),
                            message: "Impossible de générer le PDF. Vérifiez les données de la transaction.",
                            type: 'error'
                          });
                        }
                      }} 
                      className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors flex items-center justify-center"
                      title="Télécharger PDF"
                    >
                      <FileText className="w-4 h-4" />
                    </button>

                    {(tx.status === 'unpaid' || tx.status === 'pending') && (
                      <button 
                        onClick={() => {
                          showConfirm({
                            title: t('confirm_payment_title') || "Valider le paiement",
                            message: `Voulez-vous marquer cette transaction de ${tx.amount} DH (${getMemberName(tx.userId)}) comme payée ?`,
                            confirmLabel: t('confirm') || "Confirmer",
                            cancelLabel: t('cancel') || "Annuler",
                            type: 'info',
                            onConfirm: () => {
                              onUpdateTransaction?.(tx.id, { status: 'paid' });
                            }
                          });
                        }} 
                        className="w-8 h-8 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 transition-colors flex items-center justify-center"
                        title="Marquer comme payé"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                    <ActionMenu 
                      variant="list" 
                      onOpen={() => onEditTransaction?.(tx)} 
                      onEdit={() => onEditTransaction?.(tx)} 
                      onArchive={() => {}} 
                      onDelete={() => onDeleteTransaction?.(tx.id)} 
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
