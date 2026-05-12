import { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  collection, 
  doc,
  setDoc,
  addDoc,
  serverTimestamp
} from 'firebase/firestore';
import { auth, db, handleFirestoreError } from '../lib/firebase';
import { OperationType, Horse, Member, StockItem, Lesson, VitrineConfig, TransactionData } from '../types';
import { 
  TrendingUp, 
  Users, 
  Activity, 
  DollarSign, 
  Package, 
  Calendar, 
  Share2, 
  Settings, 
  Archive,
  ShieldCheck,
  FileText,
  ShieldAlert,
  Camera,
  AlertTriangle,
  LayoutDashboard
} from 'lucide-react';
import { ADMIN_EMAILS } from '../lib/constants';
import { useData } from '../context/DataContext';
import { useFinancialAlerts } from './useFinancialAlerts';
import { getRandInt, parseDate } from '../lib/utils';

export interface SidebarItem {
  id: string;
  label: string;
  icon: any;
  defaultRoles: string[];
}

export interface SidebarGroup {
  id: string;
  label: string;
  items: SidebarItem[];
}

export function useAdminPanelLogic(member: Member | null, userRole: string) {
  const { t, i18n } = useTranslation();
  const { 
    membersList: contextMembers, 
    horses: contextHorses, 
    stocks: contextStocks, 
    lessons: contextLessons, 
    transactions: contextTransactions,
    vitrineConfig: contextVitrineConfig,
    loading: contextLoading
  } = useData();
  
  const [activeSubTab, setActiveSubTab] = useState('dashboard');
  
  // Local state for News and UI only
  const [loading, setLoading] = useState(false);
  const [searchMember, setSearchMember] = useState('');
  const [searchStaff, setSearchStaff] = useState('');
  const [searchHorse, setSearchHorse] = useState('');
  const [searchStock, setSearchStock] = useState('');
  const [searchTransaction, setSearchTransaction] = useState('');

  // Modal States
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Partial<Member> | null>(null);
  const [isHorseModalOpen, setIsHorseModalOpen] = useState(false);
  const [editingHorse, setEditingHorse] = useState<Partial<Horse> | null>(null);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Partial<TransactionData> | null>(null);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [editingStock, setEditingStock] = useState<Partial<StockItem> | null>(null);
  const [isLessonModalOpen, setIsLessonModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Partial<Lesson> | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Use values from DataContext, but allow local updates for the Showcase form
  const [vitrineConfig, setVitrineConfig] = useState<VitrineConfig>({
    heroImage: 'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&q=80',
    heroTitle: 'Centre Équestre de Safi',
    heroSlogan: 'L\'Excellence Equestre entre Tradition et Modernité',
    heroDesc: 'Découvrez la passion du cheval sur la côte atlantique.',
    whatsappNumber: '+212600000000',
    currencySymbol: 'DH',
    currencyCode: 'MAD',
    pricing: []
  });
  
  const [initialVitrineConfig, setInitialVitrineConfig] = useState<any>(null);

  useEffect(() => {
    if (contextVitrineConfig) {
      setVitrineConfig(contextVitrineConfig);
      if (!initialVitrineConfig) setInitialVitrineConfig(JSON.parse(JSON.stringify(contextVitrineConfig)));
    }
  }, [contextVitrineConfig]);

  // News draft state
  const [newsDraft, setNewsDraft] = useState({
    title: '',
    content: '',
    showOnHome: true,
    sendPush: false,
    pinned: false
  });

  const [isTranslating, setIsTranslating] = useState(false);
  const [showcaseSuccess, setShowcaseSuccess] = useState(false);
  const [newsSuccess, setNewsSuccess] = useState(false);

  const [alertCols, setAlertCols] = useState(2);
  const [shouldWipeOnSeed, setShouldWipeOnSeed] = useState(false);
  
  // Persisted Orders
  const [kpiOrder, setKpiOrderState] = useState<string[]>(() => {
    const saved = localStorage.getItem('ces_dashboard_kpi_order') || localStorage.getItem('ces_kpi_order');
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

  const setKpiOrder = (newOrder: string[]) => {
    setKpiOrderState(newOrder);
    localStorage.setItem('ces_dashboard_kpi_order', JSON.stringify(newOrder));
  };

  const setAnalyticsKpiOrder = (newOrder: string[]) => {
    setAnalyticsKpiOrderState(newOrder);
    localStorage.setItem('ces_analytics_kpi_order', JSON.stringify(newOrder));
  };

  const setAlertOrder = (newOrder: string[]) => {
    setAlertOrderState(newOrder);
    localStorage.setItem('ces_alert_order', JSON.stringify(newOrder));
  };

  // Map context data to logic aliases
  const members = contextMembers;
  const horses = contextHorses;
  const stock = contextStocks as StockItem[];
  const lessons = contextLessons;
  const transactions = contextTransactions;

  const financialAlerts = useFinancialAlerts();

  const criticalAlerts = useMemo(() => {
    const alerts: any[] = [];

    // 1. Alertes Financières (Impayés Adhérents)
    transactions.filter(tx => tx.type === 'invoice' && tx.status === 'unpaid').forEach(tx => {
      const member = members.find(m => m.uid === tx.userId);
      alerts.push({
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
    stock.filter(s => s.quantity <= s.threshold).forEach(s => {
      alerts.push({
        id: `stock-${s.id}`,
        type: 'stock',
        label: `${s.name} - Niveau critique (${s.quantity} ${s.unit})`,
        severity: s.quantity === 0 ? 'critical' : 'warning',
        category: 'stock',
        date: 'Urgent'
      });
    });

    // 3. Alertes Santé Chevaux
    horses.filter(h => h.status === 'Injured' || h.healthStatus === 'critical').forEach(h => {
      alerts.push({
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
      alerts.push({
        id: `incomplete-${m.uid}`,
        type: 'missing_info',
        label: `${m.displayName} - Dossier administratif incomplet`,
        severity: 'warning',
        category: 'riders',
        date: 'Rappel'
      });
    });

    return alerts;
  }, [members, stock, horses, transactions, t]);

  const sidebarGroups = useMemo(() => {
    const allGroups = [
      { 
        id: 'administration', label: t('administrationLabel'), 
        items: [
          { id: 'dashboard', label: t('adminDashboard'), icon: TrendingUp, defaultRoles: ['admin', 'manager', 'secretary', 'instructor'] },
          { id: 'analytics', label: 'Centre d’Analyse', icon: LayoutDashboard, defaultRoles: ['admin', 'manager'] },
          { id: 'members', label: t('membersModule'), icon: Users, defaultRoles: ['admin', 'manager', 'secretary'] },
          { id: 'users', label: t('staffAccounts'), icon: ShieldCheck, defaultRoles: ['admin'] },
        ]
      },
      { 
        id: 'operations', label: t('operationsLabel'), 
        items: [
          { id: 'horses', label: t('horsesModule'), icon: Activity, defaultRoles: ['admin', 'manager', 'instructor'] },
          { id: 'finances', label: t('financeModule'), icon: DollarSign, defaultRoles: ['admin', 'manager'] },
          { id: 'planning', label: t('planningModule'), icon: Calendar, defaultRoles: ['admin', 'manager', 'secretary', 'instructor'] },
          { id: 'stocks', label: t('stocksModule'), icon: Package, defaultRoles: ['admin', 'manager'] },
        ]
      },
      { 
        id: 'communication', label: t('communicationLabel'), 
        items: [
          { id: 'showcase', label: t('showcaseConfig'), icon: Camera, defaultRoles: ['admin', 'manager'] },
          { id: 'comm', label: t('newsLabel'), icon: Share2, defaultRoles: ['admin', 'manager', 'secretary'] },
          { id: 'archives', label: t('archivesLabel') || 'Archives', icon: Archive, defaultRoles: ['admin', 'manager'] },
        ]
      },
      { 
        id: 'platform', label: t('platformLabel'), 
        items: [
          { id: 'config', label: t('settingsLabel'), icon: Settings, defaultRoles: ['admin'] },
        ]
      }
    ];

    const isAdminUser = userRole === 'admin' || (member?.roles && member.roles.includes('admin')) || (auth.currentUser && ADMIN_EMAILS.includes(auth.currentUser.email || ''));
    
    return allGroups.map(group => ({
      ...group,
      items: group.items.filter(item => {
        if (isAdminUser) return true;
        if (member?.modules && member.modules.length > 0) return member.modules.includes(item.id);
        const userRoles = member?.roles || [userRole];
        return item.defaultRoles.some(r => userRoles.includes(r));
      })
    })).filter(group => group.items.length > 0);
  }, [userRole, member, i18n.language, t]);

  const roleKPIs = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    
    // 1. FINANCE
    const unpaidAlerts = criticalAlerts.filter(a => a.category === 'finance');
    const totalUnpaidAmount = unpaidAlerts.reduce((sum, a) => sum + (a.amount || 0), 0);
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
    
    // Simuler absences (cavaliers inscrits mais absents - nécessite un champ 'absents' dans Lesson ou Booking)
    const simulatedAbsences = Math.round(totalRiders * 0.12) || getRandInt(2, 8); 

    // 3. CAVALERIE
    const healthAlerts = criticalAlerts.filter(a => a.category === 'horses');
    const unavailableHorsesCount = horses.filter(h => h.status !== 'Active').length;
    const horsesOnRestCount = horses.filter(h => h.status === 'Resting').length;

    // 4. CAVALIERS
    const activeMembersCount = members.filter(m => m.status === 'active').length;
    const pendingInscriptionsCount = members.filter(m => m.status === 'pending').length;
    const incompleteDossiersCount = members.filter(m => m.status === 'active' && (!m.rgpdConsent || !m.licenseNumber || !m.insuranceNumber)).length;
    
    const renewalsCount = members.filter(m => {
      const joinDate = m.joinDate ? new Date(m.joinDate) : null;
      return m.status === 'active' && joinDate && joinDate < oneYearAgo;
    }).length;

    // Répartition par niveau (Galops)
    const levelDistribution = [0,1,2,3,4,5,6,7].map(g => ({
      level: `Galop ${g}`,
      count: members.filter(m => (m.galop || 0) === g).length
    }));

    const baseKPIs = [
      { id: 'kpi-1', title: 'Membres actifs', value: activeMembersCount, change: `+${activeMembersCount > 0 ? Math.round(activeMembersCount*0.05) : 0} ce mois`, icon: Users, trend: 'up' },
      { id: 'kpi-2', title: 'Paiements en attente', value: `${totalUnpaidAmount.toLocaleString()} DH`, change: `${unpaidAlerts.length} dossiers`, icon: ShieldAlert, trend: 'down' },
      { id: 'kpi-3', title: 'Taux d’occupation', value: `${fillingRate}%`, change: 'Moyen global', icon: Calendar, trend: 'up' },
      { id: 'kpi-4', title: 'Dossiers incomplets', value: incompleteDossiersCount, change: 'Action requise', icon: FileText, trend: 'down' },
      { id: 'kpi-5', title: 'Nouvelles inscriptions', value: pendingInscriptionsCount, change: 'À valider', icon: Users, trend: 'up' },
      { id: 'kpi-6', title: 'Renouvellements', value: renewalsCount, change: 'Ancienneté +1 an', icon: Activity, trend: 'up' },
      { id: 'kpi-7', title: 'Absences cavaliers', value: simulatedAbsences, change: 'Dernier mois', icon: AlertTriangle, trend: 'down' },
      { id: 'kpi-8', title: 'Répartition Galop 7', value: levelDistribution[7].count, change: 'Niveau Excellence', icon: TrendingUp, trend: 'up' }
    ];

    return baseKPIs;
  }, [userRole, members, horses, stock, criticalAlerts, transactions, lessons, t]);

  // Données Analytics enrichies pour les dernières 12 mois
  const revenueData = useMemo(() => {
    const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
    const now = new Date();
    const result = [];
    
    // On génère pour les 12 derniers mois glissants
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mIdx = d.getMonth();
      const year = d.getFullYear();
      const monthLabel = months[mIdx];

      const monthTransactions = transactions.filter(tx => {
        try {
          const rawDate = parseDate(tx.date);
          if (!rawDate) return false;
          return rawDate.getFullYear() === year && rawDate.getMonth() === mIdx;
        } catch (e) { return false; }
      });

      const rev = monthTransactions
        .filter(tx => (tx.type === 'payment' || tx.type === 'invoice') && tx.status === 'paid')
        .reduce((sum, tx) => sum + (tx.totalTTC || tx.amount || 0), 0);

      const exp = monthTransactions
        .filter(tx => tx.type === 'expense')
        .reduce((sum, tx) => sum + (tx.totalTTC || tx.amount || 0), 0);

      const monthLessons = lessons.filter(l => {
        try {
          const rawDate = parseDate(l.start);
          if (!rawDate) return false;
          return rawDate.getFullYear() === year && rawDate.getMonth() === mIdx;
        } catch (e) { return false; }
      });

      const totalCap = monthLessons.reduce((sum, l) => sum + (l.maxRiders || 8), 0);
      const totalRid = monthLessons.reduce((sum, l) => sum + (l.riderIds?.length || 0), 0);
      const occRate = totalCap > 0 ? Math.round((totalRid / totalCap) * 100) : 0;

      const newMembers = members.filter(mem => {
        try {
          const rawDate = parseDate(mem.createdAt);
          if (!rawDate) return false;
          return rawDate.getFullYear() === year && rawDate.getMonth() === mIdx;
        } catch (e) { return false; }
      }).length;

      result.push({ 
        month: `${monthLabel} ${year.toString().slice(-2)}`, 
        revenue: rev, 
        expenses: exp,
        net: rev - exp,
        planned: monthLessons.length,
        realized: monthLessons.filter(l => {
          try {
            const dateVal = parseDate(l.start);
            return dateVal && dateVal < now;
          } catch(e) { return false; }
        }).length,
        inscriptions: newMembers || 0,
        absences: Math.round(totalRid * 0.1) || 0,
        unavailable: horses.filter(h => h.status !== 'Active').length,
        resting: horses.filter(h => h.status === 'Resting').length,
        healthAlerts: horses.filter(h => h.healthStatus === 'critical').length,
        stockEntries: 0,
        stockExits: 0,
        criticalStock: stock.filter(s => s.quantity <= s.threshold).length,
        occupation: occRate,
        volume: totalRid
      });
    }
    return result;
  }, [transactions, lessons, members, horses, stock]);

  const handleUpdateConfig = async (): Promise<'success' | 'no_changes'> => {
    // Check for changes
    const configStr = JSON.stringify(vitrineConfig);
    const initialStr = JSON.stringify(initialVitrineConfig);
    
    if (configStr === initialStr) {
      return 'no_changes';
    }

    setIsTranslating(true);
    setShowcaseSuccess(false);
    try {
      const sections: Record<string, string[]> = {
        hero: ['heroImage', 'heroTitle', 'heroSlogan', 'heroDesc', 'acronym', 'showHero'],
        heritage: ['heritageTitle', 'heritageQuote', 'heritageDesc', 'heritageImage1', 'heritageImage2', 'heritageImageTitle1', 'heritageImageTitle2', 'heritageImageCTA1', 'heritageImageCTA2', 'showHeritage'],
        services: ['servicesTitle', 'service1Title', 'service1Desc', 'service1Image', 'service2Title', 'service2Desc', 'service2Image', 'service3Title', 'service3Desc', 'service3Image', 'service4Title', 'service4Desc', 'service4Image', 'showServices', 'showService1', 'showService2', 'showService3', 'showService4'],
        facilities: ['facilitiesTitle', 'facilitiesDesc', 'facility1Title', 'facility1Desc', 'facility1Image', 'facility2Title', 'facility2Desc', 'facility2Image', 'facility3Title', 'facility3Desc', 'facility3Image', 'showFacilities'],
        experience: ['teamDesc', 'cavalerieTitle', 'cavalerieDesc', 'ctaTitle', 'ctaDesc', 'finalQuote', 'value1Title', 'value1Desc', 'value2Title', 'value2Desc', 'value3Title', 'value3Desc', 'value4Title', 'value4Desc', 'showExperience', 'showCavalerie', 'showCTA', 'showValues', 'teamImage'],
        pricing: ['pricing', 'currencySymbol', 'currencyCode'],
        social: ['facebookLink', 'instagramLink', 'youtubeLink', 'tiktokLink', 'whatsappNumber', 'showSocial'],
        media: ['videoHero', 'videoHeroUrl', 'videoHeroType', 'videoGallery'],
        headerFooter: ['logoUrl', 'email', 'phone', 'footerAddress', 'showHeaderFooter', 'headerNotice']
      };

      const writePromises = Object.entries(sections).map(([sectionName, fields]) => {
        const sectionData: any = { updatedAt: serverTimestamp() };
        fields.forEach(f => { if (vitrineConfig[f] !== undefined) sectionData[f] = vitrineConfig[f]; });
        return setDoc(doc(db, 'showcase_settings', `section_${sectionName}`), sectionData, { merge: true });
      });

      // Special consolidated doc for DataContext - REMOVED to avoid 1MB limit with multiple videos
      // We now load individual sections in DataContext.tsx
      await Promise.all(writePromises);
      
      setInitialVitrineConfig(JSON.parse(JSON.stringify(vitrineConfig)));
      setShowcaseSuccess(true);
      setTimeout(() => setShowcaseSuccess(false), 5000);
      return 'success';
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, 'showcase_settings');
      throw e;
    } finally { setIsTranslating(false); }
  };

  const handlePublishNews = async () => {
    if (!newsDraft.title || !newsDraft.content) return;
    setNewsSuccess(false);
    try {
      await addDoc(collection(db, 'news'), {
        ...newsDraft,
        createdAt: serverTimestamp(),
        authorId: auth.currentUser?.uid,
        authorName: auth.currentUser?.displayName
      });
      setNewsDraft({ title: '', content: '', showOnHome: true, sendPush: false, pinned: false });
      setNewsSuccess(true);
      setTimeout(() => setNewsSuccess(false), 5000);
    } catch (e) { handleFirestoreError(e, OperationType.CREATE, 'news'); }
  };

  return {
    activeSubTab, setActiveSubTab,
    members, horses, stock, lessons, transactions, loading: contextLoading,
    searchMember, setSearchMember,
    searchStaff, setSearchStaff,
    searchHorse, setSearchHorse,
    searchStock, setSearchStock,
    searchTransaction, setSearchTransaction,
    isMemberModalOpen, setIsMemberModalOpen,
    editingMember, setEditingMember,
    isHorseModalOpen, setIsHorseModalOpen,
    editingHorse, setEditingHorse,
    isTransactionModalOpen, setIsTransactionModalOpen,
    editingTransaction, setEditingTransaction,
    isStockModalOpen, setIsStockModalOpen,
    editingStock, setEditingStock,
    isLessonModalOpen, setIsLessonModalOpen,
    editingLesson, setEditingLesson,
    isSidebarOpen, setIsSidebarOpen,
    vitrineConfig, setVitrineConfig,
    newsDraft, setNewsDraft,
    isTranslating, showcaseSuccess, newsSuccess,
    alertCols, setAlertCols,
    shouldWipeOnSeed, setShouldWipeOnSeed,
    kpiOrder, setKpiOrder,
    analyticsKpiOrder, setAnalyticsKpiOrder,
    alertOrder, setAlertOrder,
    criticalAlerts, sidebarGroups, roleKPIs, revenueData,
    handleUpdateConfig, handlePublishNews, handleRecoveryAction
  };
}

async function handleRecoveryAction(memberId: string, method: 'whatsapp' | 'email') {
  try {
    await setDoc(doc(db, 'members', memberId), {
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
