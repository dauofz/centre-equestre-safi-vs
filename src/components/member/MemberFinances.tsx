import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Download, 
  Filter, 
  ChevronRight,
  ShieldCheck,
  CreditCard,
  History,
  Clock,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { format } from 'date-fns';
import { fr, enUS, es, arSA, de, it } from 'date-fns/locale';
import { cn } from '../../lib/utils';

import { useNotifications } from '../../context/NotificationContext';

const dateLocales: Record<string, any> = {
  fr: fr,
  en: enUS,
  es: es,
  ar: arSA,
  de: de,
  it: it
};

export const MemberFinances = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { transactions } = useData();
  const { showConfirm, showAlert } = useNotifications();
  const [filter, setFilter] = useState<'all' | 'unpaid' | 'paid'>('all');
  const [isPaying, setIsPaying] = useState(false);

  const lang = i18n.language.split('-')[0];
  const currentLocale = dateLocales[lang] || fr;

  const riderTransactions = transactions.filter(t => t.memberUid === user?.uid);
  const filteredTransactions = riderTransactions.filter(t => {
    if (filter === 'unpaid') return t.status !== 'paid';
    if (filter === 'paid') return t.status === 'paid';
    return true;
  });

  const balance = riderTransactions.reduce((acc, curr) => acc + (curr.totalTTC - (curr.amountPaid || 0)), 0);
  const totalPaid = riderTransactions.filter(t => t.status === 'paid').reduce((acc, curr) => acc + curr.totalTTC, 0);

  const unpaidTransactions = [...riderTransactions]
    .filter(t => t.status !== 'paid')
    .sort((a, b) => {
      const dateA = a.date?.toDate?.() || new Date(a.date);
      const dateB = b.date?.toDate?.() || new Date(b.date);
      return dateA.getTime() - dateB.getTime();
    });

  const now = new Date();
  const futureUnpaid = unpaidTransactions.find(t => (t.date?.toDate?.() || new Date(t.date)) >= now);
  const nextDue = futureUnpaid || unpaidTransactions[0];

  const handleExportPDF = () => {
    showAlert({ 
      title: t('finances.exportPdfTitle'), 
      message: t('finances.exportPdfMessage'), 
      type: 'info' 
    });
  };

  const handlePayBalance = () => {
    if (balance <= 0) {
      showAlert({ 
        title: t('finances.balanceUpToDateTitle'), 
        message: t('finances.balanceUpToDateMessage'), 
        type: 'success' 
      });
      return;
    }
    
    showConfirm({
      title: t('finances.onlinePaymentTitle'),
      message: t('finances.onlinePaymentMessage', { balance: balance.toLocaleString() }),
      confirmLabel: t('finances.proceedPayment'),
      cancelLabel: t('finances.payLater'),
      onConfirm: () => {
        setIsPaying(true);
        setTimeout(() => {
          showAlert({ 
            title: t('finances.simulationTitle'), 
            message: t('finances.simulationMessage'), 
            type: 'warning' 
          });
          setIsPaying(false);
        }, 1500);
      }
    });
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-4xl font-serif italic text-olive">{t('finances.myFinances')}</h2>
          <p className="text-sm text-olive/40 font-bold uppercase tracking-widest">{t('finances.billingHistoryDesc')}</p>
        </div>
        <div className="flex gap-4">
           <Button 
             variant="outline" 
             className="border-olive/10 text-olive"
             onClick={handleExportPDF}
           >
             <Download className="w-4 h-4 mr-2" /> {t('finances.exportPdf')}
           </Button>
           <Button 
             className="bg-gold hover:bg-olive text-white shadow-xl shadow-gold/20"
             onClick={handlePayBalance}
             disabled={isPaying}
           >
             <CreditCard className="w-4 h-4 mr-2" /> {isPaying ? t('finances.initializingPayment') : t('finances.payMyBalance')}
           </Button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <Card className="p-8 bg-olive text-white rounded-[40px] shadow-2xl shadow-olive/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-bl-[100px]" />
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-2">{t('finances.balanceToPay')}</p>
            <h4 className="text-4xl font-black">{balance.toLocaleString()} <span className="text-sm font-serif italic opacity-40">{t('finances.currencyMAD')}</span></h4>
            <div className="mt-6 flex items-center gap-2 text-[10px] font-bold text-gold uppercase tracking-widest bg-white/10 w-fit px-4 py-2 rounded-full">
               <ShieldCheck className="w-3 h-3" /> {t('finances.securePayment')}
            </div>
         </Card>

         <Card className="p-8 bg-white border border-olive/5 rounded-[40px] shadow-xl shadow-olive/5">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-olive/20 mb-2">{t('finances.totalPaidYear')}</p>
            <h4 className="text-4xl font-black text-olive">{totalPaid.toLocaleString()} <span className="text-sm font-serif italic opacity-20">{t('finances.currencyMAD')}</span></h4>
            <p className="mt-4 text-[10px] font-bold text-green-500 flex items-center gap-1 uppercase tracking-widest">
               <ArrowUpRight className="w-3 h-3" /> {t('finances.upToDate')}
            </p>
         </Card>

         <Card className="p-8 bg-white border border-olive/5 rounded-[40px] shadow-xl shadow-olive/5">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-olive/20 mb-2">{t('finances.dueDate')}</p>
            {nextDue ? (
              <>
                <h4 className="text-2xl font-black text-olive">
                  {format(nextDue.date?.toDate?.() || new Date(nextDue.date), 'd MMMM yyyy', { locale: currentLocale })}
                </h4>
                <p className="mt-4 text-[10px] font-bold text-olive/40 uppercase tracking-widest">{nextDue.title || t('finances.operationLabel')} • {nextDue.totalTTC.toLocaleString()} {t('finances.currencyMAD')}</p>
              </>
            ) : (
              <>
                <h4 className="text-2xl font-black text-olive">{t('finances.noDueDate')}</h4>
                <p className="mt-4 text-[10px] font-bold text-olive/40 uppercase tracking-widest">{t('finances.everythingUpToDate')}</p>
              </>
            )}
         </Card>
      </div>

      {/* Transactions List */}
      <div className="space-y-6">
         <div className="flex items-center justify-between border-b border-olive/5 pb-6">
            <h3 className="text-2xl font-serif italic text-olive flex items-center gap-3">
               <History className="w-6 h-6 text-gold" /> {t('finances.operationsHistory')}
            </h3>
            <div className="flex bg-cream p-1 rounded-2xl border border-olive/5">
               {(['all', 'unpaid', 'paid'] as const).map(opt => (
                 <button
                   key={opt}
                   onClick={() => setFilter(opt)}
                   className={cn(
                     "px-6 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all",
                     filter === opt ? "bg-white text-olive shadow-sm" : "text-olive/30 hover:text-olive/60"
                   )}
                 >
                   {opt === 'all' ? t('finances.filterAll') : opt === 'unpaid' ? t('finances.filterPending') : t('finances.filterPaid')}
                 </button>
               ))}
            </div>
         </div>

         <div className="grid grid-cols-1 gap-4">
            {filteredTransactions.map(trans => (
              <motion.div 
                layout
                key={trans.id}
                className="group bg-white p-6 rounded-[32px] border border-olive/5 flex items-center justify-between gap-6 hover:shadow-2xl hover:shadow-olive/5 transition-all duration-500 cursor-pointer"
              >
                <div className="flex items-center gap-6">
                  <div className={cn(
                    "w-14 h-14 rounded-2xl flex items-center justify-center text-xl transition-all group-hover:scale-110",
                    trans.status === 'paid' ? "bg-green-50 text-green-500" : "bg-gold/10 text-gold"
                  )}>
                    {trans.status === 'paid' ? <CheckCircle2 className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
                  </div>
                  <div>
                    <h4 className="font-serif italic text-xl text-olive">{trans.title || t('finances.monthlyBoard')}</h4>
                    <div className="flex gap-4 mt-1">
                       <p className="text-[10px] font-bold text-olive/30 uppercase tracking-widest">{format(trans.date?.toDate?.() || new Date(), 'd MMMM yyyy', { locale: currentLocale })}</p>
                       <p className="text-[10px] font-bold text-gold uppercase tracking-widest">• {trans.category || t('finances.pension')}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-8">
                   <div className="text-right">
                      <p className="text-2xl font-black text-olive">{trans.totalTTC.toLocaleString()} <span className="text-[10px] font-serif italic opacity-40">{t('finances.currencyMAD')}</span></p>
                      <p className={cn(
                        "text-[9px] font-black uppercase tracking-[0.2em] mt-1",
                        trans.status === 'paid' ? "text-green-500" : "text-gold"
                      )}>
                        {trans.status === 'paid' ? t('finances.status_paid') : t('finances.status_pending')}
                      </p>
                   </div>
                   <button 
                     onClick={() => showAlert({ 
                       title: t('finances.downloadInvoice'), 
                       message: `${t('finances.preparingInvoice')} ${trans.id}`, 
                       type: 'info' 
                     })}
                     className="w-12 h-12 rounded-xl bg-cream flex items-center justify-center text-olive/20 hover:bg-gold hover:text-white transition-all"
                   >
                      <Download className="w-5 h-5" />
                   </button>
                </div>
              </motion.div>
            ))}

            {filteredTransactions.length === 0 && (
              <div className="py-20 text-center bg-white/40 rounded-[40px] border-2 border-dashed border-olive/10">
                 <p className="text-olive/40 font-serif italic text-lg">{t('finances.noTransactions')}</p>
              </div>
            )}
         </div>
      </div>
    </div>
  );
};
