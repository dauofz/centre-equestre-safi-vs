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
  AlertTriangle
} from 'lucide-react';
import { ADMIN_EMAILS } from '../lib/constants';
import { useData } from '../context/DataContext';
import { useFinancialAlerts } from './useFinancialAlerts';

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

  // Map context data to logic aliases
  const members = contextMembers;
  const horses = contextHorses;
  const stock = contextStocks as StockItem[];
  const lessons = contextLessons;
  const transactions = contextTransactions;

  const financialAlerts = useFinancialAlerts();

  const criticalAlerts = useMemo(() => [
    ...financialAlerts,
    ...stock.filter(s => s.quantity <= s.threshold).map(s => ({ 
      id: `stock-${s.id}`, type: 'stock', label: `${s.name} - ${t('stockAlert')}`, severity: s.quantity === 0 ? 'critical' as const : 'warning' as const, category: 'stock', date: 'Hier'
    })),
    ...horses.filter(h => h.healthStatus === 'critical').map(h => ({ 
      id: `health-${h.id}`, type: 'health', label: `${h.name} - ${t('healthAlert')}`, severity: 'critical' as const, category: 'horses', date: 'Il y a 2h'
    })),
    ...members.filter(m => !m.galop && m.status === 'active').map(m => ({
      id: `galop-${m.uid}`, type: 'missing_info', label: `${m.displayName} - ${t('missingGalop') || 'Niveau Galop non renseigné'}`, severity: 'warning' as const, category: 'riders', date: '3 Mai'
    }))
  ], [members, stock, horses, financialAlerts, t]);

  const sidebarGroups = useMemo(() => {
    const allGroups = [
      { 
        id: 'administration', label: t('administrationLabel'), 
        items: [
          { id: 'dashboard', label: t('adminDashboard'), icon: TrendingUp, defaultRoles: ['admin', 'manager', 'secretary', 'instructor'] },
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
    switch (userRole) {
      case 'admin':
      case 'manager':
        return [
          { id: 1, title: `${t('revenue')} (DH)`, value: '67,400', change: '+12%', icon: DollarSign, trend: 'up' as const },
          { id: 2, title: t('impayes'), value: members.filter(m => m.isUnpaid).length, change: '-4', icon: ShieldAlert, trend: 'down' as const },
          { id: 3, title: t('inscriptions'), value: members.filter(m => m.status === 'pending').length, change: '+8', icon: Users, trend: 'up' as const },
          { id: 4, title: t('stocksCritiques'), value: stock.filter(s => s.quantity < s.threshold).length, change: '+1', icon: Package, trend: 'up' as const },
        ];
      case 'instructor':
        return [
          { id: 1, title: t('mesSeances'), value: '14', change: '+2', icon: Calendar, trend: 'up' as const },
          { id: 2, title: t('chevauxBlessees'), value: horses.filter(h => h.healthStatus === 'critical').length, change: '-1', icon: Activity, trend: 'down' as const },
          { id: 3, title: t('adherentsAffectes'), value: '32', change: '+5', icon: Users, trend: 'up' as const },
          { id: 4, title: t('rapportsAFaire'), value: '3', change: '0', icon: FileText, trend: 'up' as const },
        ];
      default:
        return [
          { id: 1, title: t('members'), value: members.length, change: '+5', icon: Users, trend: 'up' as const },
          { id: 2, title: t('horses'), value: horses.length, change: '0', icon: Activity, trend: 'up' as const },
          { id: 3, title: t('stocksBas'), value: stock.filter(s => s.quantity < s.threshold).length, change: '+1', icon: Package, trend: 'up' as const },
          { id: 4, title: t('alerts'), value: criticalAlerts.length, change: '-2', icon: AlertTriangle, trend: 'down' as const },
        ];
    }
  }, [userRole, members, horses, stock, criticalAlerts, t]);

  const revenueData = useMemo(() => {
    const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
    const currentYear = new Date().getFullYear();
    
    const data = months.map(m => ({ month: m, revenue: 0 }));
    
    transactions.forEach(tx => {
      const date = tx.date?.toDate?.() || new Date(tx.date);
      if (date.getFullYear() === currentYear && (tx.type === 'payment' || tx.type === 'invoice') && tx.status === 'paid') {
        const monthIdx = date.getMonth();
        data[monthIdx].revenue += (tx.totalTTC || 0); // Using totalTTC instead of amount
      }
    });
    
    return data;
  }, [transactions]);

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
