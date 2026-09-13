import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, 
  ChevronRight, 
  Trophy as HorseIcon, 
  DollarSign, 
  FileText, 
  Bell, 
  ShieldAlert,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  Users
} from 'lucide-react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useHorsesList } from '../hooks/queries';
import { collection, query, where, getDocs, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { cn } from '../lib/utils';
import { format } from 'date-fns';
import { fr, enUS, es, arSA, de, it } from 'date-fns/locale';
import { MemberDocument } from '../types';

const dateLocales: Record<string, any> = {
  fr: fr,
  en: enUS,
  es: es,
  ar: arSA,
  de: de,
  it: it
};

interface MemberDashboardProps {
  onBookClick: () => void;
  onSeeAllHorses: () => void;
  onFinanceClick: () => void;
  onDocumentsClick: () => void;
}

export function MemberDashboard({ 
  onBookClick, 
  onSeeAllHorses, 
  onFinanceClick, 
  onDocumentsClick 
}: MemberDashboardProps) {
  const { t, i18n } = useTranslation();
  const { user, member } = useAuth();
  const horses = useHorsesList();
  const { lessons, transactions } = useData();

  const lang = i18n.language.split('-')[0];
  const currentLocale = dateLocales[lang] || fr;

  const [activeRiderUid, setActiveRiderUid] = useState(user?.uid);
  const [riders, setRiders] = useState<any[]>([]);
  const [documents, setDocuments] = useState<MemberDocument[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    // We fetch without orderBy to avoid index requirement in production
    // Sorting is handled in memory as the number of documents per member is very low
    const q = query(
      collection(db, 'member_documents'),
      where('memberId', '==', user.uid),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (snap) => {
      const docs = snap.docs
        .map(d => ({ id: d.id, ...d.data() } as MemberDocument))
        .sort((a, b) => {
          const dateA = (a.uploadedAt as any)?.seconds || 0;
          const dateB = (b.uploadedAt as any)?.seconds || 0;
          return dateB - dateA;
        })
        .slice(0, 3);
      setDocuments(docs);
    });

    return () => unsubscribe();
  }, [user]);

  const getCategoryLabel = (cat: string) => {
    const labels: Record<string, string> = {
      assurance: t('cat_assurance'),
      sante: t('cat_sante'),
      licence: t('cat_licence'),
      other: t('cat_other')
    };
    return labels[cat] || cat;
  };

  useEffect(() => {
    const fetchRiders = async () => {
      if (!member) return;
      
      try {
        if (member.roles?.includes('tuteur') && member.childrenUids?.length) {
          const q = query(collection(db, 'members'), where('__name__', 'in', member.childrenUids));
          const snap = await getDocs(q);
          const children = snap.docs.map(doc => ({ uid: doc.id, ...doc.data() } as any));

          // Sort children from oldest to youngest using ISO string comparison
          const sortedChildren = children.sort((a, b) => {
            const dateA = a.birthDate || '';
            const dateB = b.birthDate || '';
            return dateA.localeCompare(dateB);
          });

          const isTutorRider = member.roles?.includes('rider');

          // Build allRiders: tutor first if rider, then sorted children
          const allRiders = isTutorRider ? [member, ...sortedChildren] : sortedChildren;

          setRiders(allRiders);

          // Set default active rider
          if (!activeRiderUid || activeRiderUid === user?.uid) {
            setActiveRiderUid(isTutorRider ? member.uid : sortedChildren[0]?.uid);
          }
        } else {
          setRiders([member]);
          setActiveRiderUid(member.uid);
        }
      } catch (err) {
        console.error("Error fetching riders:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRiders();
  }, [member, user]);

  const activeRider = riders.find(r => r.uid === activeRiderUid) || member;
  const riderLessons = lessons.filter(l => l.riderIds.includes(activeRiderUid || ''));
  const nextLesson = riderLessons.find(l => new Date(l.start) > new Date());
  
  const riderTransactions = transactions.filter(t => t.memberUid === activeRiderUid);
  const balance = riderTransactions.reduce((acc, curr) => acc + (curr.totalTTC - (curr.amountPaid || 0)), 0);

  if (loading) return <div className="flex items-center justify-center h-full"><Loader2 className="w-8 h-8 animate-spin text-olive" /></div>;

  return (
    <div className="space-y-12">
      {/* Welcome & Multi-child selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-2">
          <div className="flex items-center gap-3 text-gold font-black uppercase tracking-[0.2em] text-[10px]">
            <Clock className="w-4 h-4" /> {format(new Date(), 'EEEE d MMMM yyyy', { locale: currentLocale })}
          </div>
          <h2 className="text-4xl md:text-5xl font-serif italic text-olive">
            {t('hello')}, <span className="text-gold">{member?.displayName}</span>
          </h2>
          <p className="text-olive/40 font-medium text-lg italic font-serif">
            {t('members.welcomeBack')}
          </p>
        </div>

        {riders.length > 1 && (
          <div className="bg-white p-2 rounded-[32px] border border-olive/5 shadow-xl flex gap-2">
            {riders.map(r => (
              <button
                key={r.uid}
                onClick={() => setActiveRiderUid(r.uid)}
                className={cn(
                  "px-6 py-3 rounded-[24px] text-[10px] font-black uppercase tracking-widest transition-all",
                  activeRiderUid === r.uid 
                    ? "bg-olive text-white shadow-lg shadow-olive/20" 
                    : "text-olive/40 hover:text-olive hover:bg-olive/5"
                )}
              >
                {r.displayName}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Quick Alerts */}
      {balance > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-rose-50 border-2 border-rose-100 p-6 rounded-[40px] flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-rose-500/5"
        >
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-rose-500 rounded-[28px] flex items-center justify-center text-white shadow-lg shadow-rose-500/20">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-black uppercase tracking-widest text-rose-500">{t('actionRequired')}</p>
              <h4 className="text-xl font-serif italic text-rose-900">
                {t('pendingBalanceMessage', { balance: `${balance.toLocaleString()} ${t('currencyMAD')}` })}
              </h4>
            </div>
          </div>
          <button 
            onClick={onFinanceClick}
            className="bg-rose-500 hover:bg-rose-600 text-white rounded-full px-8 py-4 text-[10px] font-black uppercase tracking-widest group flex items-center"
          >
            {t('payNow')} <ArrowUpRight className="w-4 h-4 ml-2 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
          </button>
        </motion.div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
        {/* Next Session Card */}
        <Card className="lg:col-span-2 p-10 bg-white rounded-[50px] shadow-2xl shadow-olive/5 border border-olive/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-olive/[0.02] rounded-bl-[200px] -z-10 group-hover:scale-110 transition-transform duration-700" />
          
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-2xl font-serif italic text-olive flex items-center gap-4">
              <Calendar className="w-6 h-6 text-gold" /> {t('nextSessions')}
            </h3>
            <Button variant="ghost" className="text-gold hover:bg-gold/5" onClick={onBookClick}>
              {t('seeAll')}
            </Button>
          </div>

          {nextLesson ? (
            <div className="flex flex-col md:flex-row gap-10">
              <div className="w-32 h-32 md:w-40 md:h-40 bg-cream rounded-[40px] flex flex-col items-center justify-center shadow-inner border border-olive/5">
                <span className="text-sm font-black uppercase text-gold tracking-widest mb-1">
                  {format(new Date(nextLesson.start), 'MMM', { locale: currentLocale })}
                </span>
                <span className="text-5xl font-black text-olive">
                  {format(new Date(nextLesson.start), 'd')}
                </span>
                <span className="text-[10px] font-bold text-olive/40 uppercase tracking-widest mt-1">
                  {format(new Date(nextLesson.start), 'HH:mm')}
                </span>
              </div>
              
              <div className="flex-1 space-y-6">
                <div>
                  <h4 className="text-3xl font-serif italic text-olive">{nextLesson.title}</h4>
                  <p className="text-olive/40 font-medium italic mt-1">{nextLesson.description || t('defaultLessonDesc')}</p>
                </div>

                <div className="grid grid-cols-2 gap-6">
                   <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-widest text-olive/20">{t('discipline')}</p>
                      <p className="font-bold text-olive">{nextLesson.lessonType ? t(nextLesson.lessonType.toLowerCase()) : t('lesson')}</p>
                   </div>
                   <div className="space-y-1">
                      <p className="text-[10px] font-black uppercase tracking-widest text-olive/20">{t('instructor')}</p>
                      <p className="font-bold text-olive">{nextLesson.instructorName || t('instructor')}</p>
                   </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center bg-olive/5 rounded-[40px] border-2 border-dashed border-olive/10">
              <p className="text-olive/40 font-serif italic text-lg">{t('noMoreSessions')}</p>
              <Button onClick={onBookClick} className="mt-6 bg-olive text-white rounded-full">
                {t('bookLesson')}
              </Button>
            </div>
          )}
        </Card>

        {/* Finance Quick View */}
        <Card className="p-10 bg-olive text-white rounded-[50px] shadow-2xl shadow-olive/20 relative overflow-hidden">
          <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-white/5 rounded-full blur-3xl" />
          
          <h3 className="text-2xl font-serif italic text-white flex items-center gap-4 mb-10">
            <DollarSign className="w-6 h-6 text-gold" /> {t('myAccount')}
          </h3>

          <div className="space-y-8">
            <div className="p-8 bg-white/10 rounded-[32px] backdrop-blur-md border border-white/10">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-2">{t('accountBalance')}</p>
              <h4 className="text-4xl font-black text-white">{balance.toLocaleString()} <span className="text-sm font-serif italic opacity-40">{t('currencyMAD')}</span></h4>
            </div>

            <div className="space-y-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-white/40 border-b border-white/10 pb-2">{t('latestOperations')}</p>
              {riderTransactions.slice(0, 3).map(trans => (
                <div key={trans.id} className="flex items-center justify-between group cursor-pointer hover:translate-x-1 transition-transform">
                  <div>
                    <p className="text-sm font-bold text-white/80 group-hover:text-gold transition-colors">{trans.title || t('monthlyBoard')}</p>
                    <p className="text-[9px] text-white/30 font-bold uppercase tracking-widest">{format(trans.date?.toDate?.() || new Date(), 'd MMM yyyy')}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-gold" />
                </div>
              ))}
            </div>

            <Button 
              onClick={onFinanceClick}
              className="w-full bg-gold hover:bg-white hover:text-olive text-white py-5 rounded-[24px] text-[10px] font-black uppercase tracking-widest transition-all"
            >
              {t('managePayments')}
            </Button>
          </div>
        </Card>

        {/* Documents Card */}
        <Card className="p-10 bg-white rounded-[50px] shadow-2xl shadow-olive/5 border border-olive/5">
          <h3 className="text-2xl font-serif italic text-olive flex items-center gap-4 mb-8">
            <FileText className="w-6 h-6 text-gold" /> {t('myDocuments')}
          </h3>
          
          <div className="space-y-4">
            {documents.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between p-5 bg-cream/50 rounded-3xl border border-olive/5">
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center",
                    doc.status === 'valid' ? 'bg-green-50 text-green-500' : 
                    doc.status === 'expired' ? 'bg-rose-50 text-rose-500' : 'bg-gold/10 text-gold'
                  )}>
                    {doc.status === 'valid' ? <CheckCircle2 className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-olive">{doc.title}</p>
                    <p className="text-[9px] font-bold text-olive/30 uppercase tracking-widest">
                      {doc.expiry ? `${t('expiresOn')}: ${doc.expiry}` : getCategoryLabel(doc.category)}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-olive/20" />
              </div>
            ))}
            {documents.length === 0 && (
              <div className="py-8 text-center bg-olive/5 rounded-3xl border border-dashed border-olive/10">
                <p className="text-olive/30 font-serif italic text-sm">{t('noDocumentsUploaded')}</p>
              </div>
            )}
          </div>
          
          <Button 
            onClick={onDocumentsClick}
            variant="outline" 
            className="w-full mt-8 border-gold text-gold rounded-[24px]"
          >
            {t('allMyDocuments')}
          </Button>
        </Card>

        {/* Linked Horses Card */}
        <Card className="lg:col-span-2 p-10 bg-white rounded-[50px] shadow-2xl shadow-olive/5 border border-olive/5 overflow-hidden relative">
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-gold/5 rounded-full blur-2xl" />
          
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-2xl font-serif italic text-olive flex items-center gap-4">
              <HorseIcon className="w-6 h-6 text-gold" /> {t('cavalerie')}
            </h3>
            <Button variant="ghost" onClick={onSeeAllHorses} className="text-gold">{t('seeAll')}</Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {horses.filter(h => 
              (activeRider?.ownedHorses || []).includes(h.id) || 
              h.ownerId === activeRider?.uid
            ).length > 0 ? horses.filter(h => 
              (activeRider?.ownedHorses || []).includes(h.id) || 
              h.ownerId === activeRider?.uid
            ).map(horse => (
              <div key={horse.id} className="flex items-center gap-6 p-6 bg-cream/30 rounded-[32px] border border-olive/5 group cursor-pointer hover:bg-white hover:shadow-xl transition-all duration-500">
                <div className="w-24 h-24 rounded-2xl bg-olive overflow-hidden border-2 border-white shadow-lg shrink-0">
                  {horse.portraitUrl ? (
                    <img src={horse.portraitUrl} alt={horse.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/20"><HorseIcon className="w-8 h-8" /></div>
                  )}
                </div>
                <div className="space-y-2">
                  <h4 className="text-xl font-serif italic text-olive group-hover:text-gold transition-colors">{horse.name}</h4>
                  <div className="flex gap-2">
                    <span className="px-3 py-1 bg-white rounded-full text-[8px] font-black uppercase tracking-widest text-olive/40 border border-olive/5">{horse.breed}</span>
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border border-olive/5",
                      horse.status === 'Active' ? 'bg-green-50 text-green-600' : 'bg-rose-50 text-rose-600'
                    )}>{t(`status_${(horse.status || 'Active').toLowerCase()}`) || t('status_default')}</span>
                  </div>
                </div>
              </div>
            )) : (
              <div className="col-span-full py-12 text-center bg-olive/5 rounded-[40px] border-2 border-dashed border-olive/10">
                <p className="text-olive/40 font-serif italic text-lg">{t('noHorses')}</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* AI Assistant Call to Action */}
      <div className="bg-ink p-10 md:p-14 rounded-[60px] text-white relative overflow-hidden group">
         <div className="absolute top-0 right-0 w-[40%] h-full bg-gold/10 skew-x-[-20deg] translate-x-10 group-hover:translate-x-0 transition-transform duration-1000" />
         <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
            <div className="w-24 h-24 bg-gold rounded-[32px] flex items-center justify-center text-white shadow-2xl shadow-gold/20 shrink-0">
               <Users className="w-10 h-10" />
            </div>
            <div className="flex-1 text-center md:text-left space-y-2">
               <h3 className="text-3xl font-serif italic">{t('needHelpQuestion')}</h3>
               <p className="text-white/40 font-medium">{t('aiWelcome')}</p>
            </div>
            <Button className="bg-white hover:bg-gold text-olive hover:text-white px-12 py-5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all">
               {t('openAssistant')}
            </Button>
         </div>
      </div>
    </div>
  );
}

const Loader2 = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
  </svg>
);
