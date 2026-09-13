import React from 'react';
import { useTranslation } from 'react-i18next';
import { MessageCircle, FileText, Check } from 'lucide-react';
import { cn } from '../../../lib/utils';
import { ActionMenu } from '../../ui/ActionMenu';
import { generateInvoicePDF } from '../../../lib/pdfUtils';
import { useData } from '../../../context/DataContext';
import { useNotifications } from '../../../context/NotificationContext';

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

interface FinanceTransactionRowProps {
  transaction: Transaction;
  members: Member[];
  onEdit?: (tx: Transaction) => void;
  onDelete?: (id: string) => void;
  onUpdate?: (id: string, data: any) => void;
}

export const FinanceTransactionRow: React.FC<FinanceTransactionRowProps> = ({
  transaction: tx,
  members,
  onEdit,
  onDelete,
  onUpdate,
}) => {
  const { t } = useTranslation();
  const { showAlert, showConfirm } = useNotifications();
  const { clubSettings } = useData();

  const getMemberName = (uid: string) => members.find(m => m.uid === uid)?.displayName || 'Inconnu';

  const handleWhatsAppReminder = () => {
    const member = members.find(m => m.uid === tx.userId);
    const phone = member?.phoneNumber || tx.phoneNumber;
    if (!phone) {
      showAlert({
        title: t('error'),
        message: t('admin:noPhoneFound'),
        type: 'error'
      });
      return;
    }
    const message = `Bonjour ${member?.displayName || ''}, un rappel concernant votre règlement de ${tx.amount} DH pour "${tx.description || 'votre séance'}". Merci de régulariser dès que possible. Cordialement, Centre Équestre de Safi.`;
    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${encoded}`, '_blank');
  };

  const handlePDFDownload = async () => {
    try {
      await generateInvoicePDF({ ...tx, totalTTC: tx.amount, displayName: getMemberName(tx.userId) } as any, clubSettings);
    } catch (e) {
      showAlert({
        title: t('error'),
        message: t('admin:pdfGenerationError'),
        type: 'error'
      });
    }
  };

  const handleMarkAsPaid = () => {
    showConfirm({
      title: t('admin:validatePayment'),
      message: t('admin:confirmPaymentMessage', { amount: tx.amount, member: getMemberName(tx.userId) }),
      confirmLabel: t('admin:confirm'),
      cancelLabel: t('admin:cancel'),
      type: 'info',
      onConfirm: () => {
        onUpdate?.(tx.id, { status: 'paid' });
      }
    });
  };

  const dateStr = tx.date?.toDate ? tx.date.toDate().toLocaleDateString() : new Date(tx.date).toLocaleDateString();

  return (
    <tr className={cn(
      "group transition-colors border-b border-olive/5 last:border-0",
      tx.status === 'unpaid' ? "bg-rose-50/50 hover:bg-rose-100/60" :
      tx.status === 'pending' ? "bg-amber-50/40 hover:bg-amber-100/50" :
      "hover:bg-cream/40"
    )}>
      <td className="py-4 text-xs font-bold text-olive/60 px-4">{dateStr}</td>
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
          {t(`status_${tx.status}`) || t('status_default')}
        </span>
      </td>
      <td className="py-4 text-right px-4">
        <div className="flex justify-end items-center gap-3">
          {tx.status === 'unpaid' && (
            <button onClick={handleWhatsAppReminder} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500 text-white rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-emerald-600 transition-colors">
              <MessageCircle className="w-3 h-3" /> {t('admin:reminder')}
            </button>
          )}
          <button 
            onClick={handlePDFDownload}
            className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors flex items-center justify-center"
            title={t('admin:downloadPDF')}
          >
            <FileText className="w-4 h-4" />
          </button>

          {(tx.status === 'unpaid' || tx.status === 'pending') && (
            <button 
              onClick={handleMarkAsPaid}
              className="w-8 h-8 rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 transition-colors flex items-center justify-center"
              title={t('admin:markAsPaid')}
            >
              <Check className="w-4 h-4" />
            </button>
          )}
          <ActionMenu 
            variant="list" 
            onOpen={() => onEdit?.(tx)} 
            onEdit={() => onEdit?.(tx)} 
            onArchive={() => {}} 
            onDelete={() => onDelete?.(tx.id)} 
          />
        </div>
      </td>
    </tr>
  );
};
