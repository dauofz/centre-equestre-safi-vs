import React, { useState, useEffect, Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';
import { Routes, Route, useNavigate, useParams, useLocation, Link, Navigate } from 'react-router-dom';
import { doc, setDoc, serverTimestamp, deleteDoc } from 'firebase/firestore';
import { db, handleFirestoreError } from '../lib/firebase';
import { OperationType, Member } from '../types';
import { 
  Trash2,
  Archive,
  X,
  Menu,
  ShieldCheck,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { useAuth } from '../context/AuthContext';
import { useResponsive } from '../hooks/useResponsive';
import { Button } from './ui/Button';
import ManagementModals from './ManagementModals';
import { Notification, NotificationType } from './ui/Notification';

// Lazy Loaded Modules
const DashboardModule = lazy(() => import('./admin/DashboardModule').then(m => ({ default: m.DashboardModule })));
const MembersModule = lazy(() => import('./admin/MembersModule').then(m => ({ default: m.MembersModule })));
const StaffModule = lazy(() => import('./admin/StaffModule').then(m => ({ default: m.StaffModule })));
const HorsesModule = lazy(() => import('./admin/HorsesModule').then(m => ({ default: m.HorsesModule })));
const FinancesModule = lazy(() => import('./admin/FinancesModule').then(m => ({ default: m.FinancesModule })));
const PlanningModule = lazy(() => import('./admin/PlanningModule').then(m => ({ default: m.PlanningModule })));
const ShowcaseModule = lazy(() => import('./admin/ShowcaseModule').then(m => ({ default: m.ShowcaseModule })));
const NewsModule = lazy(() => import('./admin/NewsModule').then(m => ({ default: m.NewsModule })));
const AnalyticsModule = lazy(() => import('./admin/AnalyticsModule').then(m => ({ default: m.AnalyticsModule })));
const RolesModule = lazy(() => import('./admin/RolesModule').then(m => ({ default: m.RolesModule })));
const GalopsModule = lazy(() => import('./admin/GalopsModule').then(m => ({ default: m.GalopsModule })));
const StocksModule = lazy(() => import('./admin/StocksModule').then(m => ({ default: m.StocksModule })));

const ArchivesModule = lazy(() => import('./admin/ArchivesModule').then(m => ({ default: m.ArchivesModule })));
const LanguageSettings = lazy(() => import('./admin/LanguageSettings').then(m => ({ default: m.LanguageSettings })));

// Logic Hook
import { useAdminPanelLogic } from '../hooks/useAdminPanelLogic';

// Data Service
import { exportAllData, importAllData, importCollection } from '../services/dataService';

import { useNotifications } from '../context/NotificationContext';

export default function AdminPanel({ showNav = true }: { showNav?: boolean }) {
  const { t } = useTranslation();
  const { member, permissions, isAdmin, loading } = useAuth();
  const { showNotification, showConfirm, showAlert } = useNotifications();
  const userRole = member?.roles?.[0] || 'admin';
  const { isMobile, isTablet } = useResponsive();
  const navigate = useNavigate();
  const location = useLocation();

  const logic = useAdminPanelLogic(member, userRole);
  
  // Sync activeSubTab with URL
  const activeSubTab = location.pathname.split('/').pop() || 'dashboard';

  // Phase 4: Route Security Redirection
  useEffect(() => {
    if (loading) return;
    
    const isDashboard = activeSubTab === 'dashboard';
    const isConfig = activeSubTab === 'config';
    const isAuthorized = isAdmin || isDashboard || isConfig || permissions.modules.includes(activeSubTab);
    
    if (!isAuthorized && location.pathname.startsWith('/admin')) {
      console.warn(`Access denied to ${activeSubTab}. Redirecting to dashboard.`);
      navigate('/admin/dashboard', { replace: true });
    }
  }, [activeSubTab, permissions.modules, isAdmin, navigate, location.pathname, loading]);

  const getActiveModuleLabel = () => {
    for (const group of logic.sidebarGroups) {
      const item = group.items.find(i => i.id === activeSubTab);
      if (item) return item.label;
    }
    return t('menu');
  };

  const handleAction = async (id: string, type: 'delete' | 'archive', collection: string) => {
    try {
      if (type === 'delete') {
        await deleteDoc(doc(db, collection, id));
        showNotification({ message: t('deleteSuccess') || 'Supprimé avec succès' });
      } else {
        await setDoc(doc(db, collection, id), { 
          status: collection === 'horses' ? 'Retired' : 'Archived', 
          archived: true,
          updatedAt: serverTimestamp()
        }, { merge: true });
        showNotification({ message: t('archiveSuccess') || 'Archivé avec succès' });
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `${collection}/${id}`);
      showNotification({ message: 'Erreur lors de l\'opération', type: 'error' });
    }
  };

  const confirmAction = (id: string, type: 'delete' | 'archive', collection: string) => {
    showConfirm({
      title: type === 'delete' ? t('delete') : t('archive'),
      message: type === 'delete' ? t('confirm_delete_msg') || 'Définitif.' : t('confirm_archive_msg') || 'Archiver ?',
      confirmLabel: type === 'delete' ? t('confirm_delete') : t('archive'),
      type: type === 'delete' ? 'danger' : 'warning',
      onConfirm: () => handleAction(id, type, collection)
    });
  };

  const filteredMembers = logic.members.filter(m => 
    !m.archived && m.status !== 'archived' && (
      (m.displayName?.toLowerCase() || '').includes((logic.searchMember || '').toLowerCase()) || 
      (m.email?.toLowerCase() || '').includes((logic.searchMember || '').toLowerCase())
    )
  );

  const filteredHorses = logic.horses.filter(h => 
    !h.archived && h.status !== 'Retired' && (
      (h.name?.toLowerCase() || '').includes((logic.searchHorse || '').toLowerCase()) ||
      (h.breed?.toLowerCase() || '').includes((logic.searchHorse || '').toLowerCase())
    )
  );

  const filteredStock = logic.stock.filter(s => 
    !s.archived && s.status !== 'archived' && (
      (s.name?.toLowerCase() || '').includes((logic.searchStock || '').toLowerCase()) ||
      (s.unit?.toLowerCase() || '').includes((logic.searchStock || '').toLowerCase())
    )
  );

  const filteredTransactions = logic.transactions.filter(tx => {
    if (tx.archived || tx.status === 'Archived') return false;
    const mName = logic.members.find(m => m.uid === tx.userId)?.displayName || '';
    const s = (logic.searchTransaction || '').toLowerCase();
    return mName.toLowerCase().includes(s) ||
           (tx.description?.toLowerCase() || '').includes(s);
  });
  
  return (
    <div className="admin-content-padding relative">
      {/* Mobile Header */}
      <div className={cn(
        "lg:hidden fixed left-0 right-0 z-[90] bg-white/95 backdrop-blur-md border-b border-stone-200 px-6 py-4 flex items-center justify-between shadow-sm transition-all duration-700",
        showNav ? "top-[72px]" : "top-0"
      )}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-olive flex items-center justify-center shadow-lg">
            <ShieldCheck className="w-5 h-5 text-gold" />
          </div>
          <div className="flex flex-col">
            <h2 className="text-[clamp(1rem,3vw,1.25rem)] font-serif italic text-olive leading-tight">{getActiveModuleLabel()}</h2>
            <p className="text-[8px] font-black uppercase tracking-[0.2em] text-olive/40 mt-0.5">{t('administrationLabel')}</p>
          </div>
        </div>
        <button onClick={() => logic.setIsSidebarOpen(true)} className="w-10 h-10 rounded-full bg-olive text-cream items-center justify-center shadow-lg active:scale-90 transition-all hover:bg-olive/90 flex">
          <Menu className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 lg:pt-0">
        {/* Sidebar */}
        <aside className={cn(
          "hidden lg:block shrink-0 transition-all duration-300 z-[40]", 
          isTablet ? "w-24" : "w-72",
        )}>
          <div className={cn(
            "fixed transition-all duration-700 overflow-y-auto no-scrollbar",
            isTablet ? "w-24" : "w-72",
            showNav ? "top-[72px] md:top-[80px]" : "top-0",
            "h-[calc(100vh-80px)]"
          )}>
            <div className="flex flex-col gap-10 pb-32 pr-6 border-r border-stone-200/50 h-full pt-10">
              {logic.sidebarGroups.map((group) => (
                <div key={group.id} className="flex flex-col gap-3">
                  {!isTablet && <h3 className="px-6 text-[10px] font-black text-olive/20 uppercase tracking-[0.25em] mb-2">{group.label}</h3>}
                  <div className="flex flex-col gap-1">
                    {group.items.map((item) => (
                      <Link 
                        key={item.id} 
                        to={`/admin/${item.id}`}
                        onClick={() => {
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }} 
                        className={cn(
                          "w-full flex items-center transition-all duration-300 group relative overflow-hidden", 
                          isTablet ? "justify-center p-5 rounded-2xl" : "gap-4 px-6 py-4 rounded-2xl btn-text font-black tracking-widest", 
                          activeSubTab === item.id 
                            ? "bg-olive text-cream shadow-2xl shadow-olive/20 translate-x-1" 
                            : "text-olive/50 hover:text-olive hover:bg-stone-50"
                        )}
                      >
                        <item.icon className={cn(isTablet ? "w-6 h-6" : "w-5 h-5", activeSubTab === item.id ? "text-gold" : "text-olive/20 group-hover:text-olive/40")} />
                        {!isTablet && <span className="truncate">{item.label}</span>}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {logic.isSidebarOpen && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => logic.setIsSidebarOpen(false)} className="lg:hidden fixed inset-0 bg-ink/70 backdrop-blur-md z-[5000]" />
              <motion.aside initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="lg:hidden fixed inset-y-0 left-0 w-[85vw] max-w-[320px] bg-white z-[5001] flex flex-col p-6 shadow-2xl">
                <div className="flex justify-between items-center mb-10 pb-6 border-b border-olive/5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-olive flex items-center justify-center shadow-lg"><ShieldCheck className="w-5 h-5 text-gold" /></div>
                    <div>
                      <h3 className="text-[clamp(1.1rem,4vw,1.5rem)] font-serif italic text-olive leading-none mb-1">{t('administrationArea')}</h3>
                      <p className="label-text !text-[9px] uppercase tracking-[0.2em]">{logic.vitrineConfig?.heroTitle || 'CES'}</p>
                    </div>
                  </div>
                  <button onClick={() => logic.setIsSidebarOpen(false)} className="w-10 h-10 rounded-full bg-olive/5 flex items-center justify-center text-olive active:scale-95 transition-all"><X className="w-5 h-5" /></button>
                </div>
                <div className="flex flex-col gap-8 overflow-y-auto no-scrollbar flex-1 pb-10">
                  {logic.sidebarGroups.map((group) => (
                    <div key={group.id} className="flex flex-col gap-3">
                      <div className="px-4"><h3 className="text-[clamp(0.6rem,1.2vw,0.75rem)] font-black text-olive/20 uppercase tracking-[0.3em]">{group.label}</h3></div>
                      <div className="flex flex-col gap-1.5 px-1">
                        {group.items.map((item) => (
                          <Link key={item.id} to={`/admin/${item.id}`} onClick={() => { logic.setIsSidebarOpen(false); }} className={cn("w-full flex items-center gap-4 px-5 py-4 rounded-2xl btn-text transition-all", activeSubTab === item.id ? "bg-olive text-white shadow-xl shadow-olive/10 translate-x-1" : "text-olive/60 active:bg-olive/5")}>
                            <item.icon className={cn("w-5 h-5", activeSubTab === item.id ? "text-gold" : "text-olive/20")} />
                            <span className="truncate flex-1 text-left font-bold">{item.label}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

      <main className="flex-1 min-w-0 lg:pb-20">
        <Suspense fallback={
          <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
            <Loader2 className="w-12 h-12 text-olive animate-spin" />
            <p className="text-[10px] font-black uppercase tracking-widest text-olive/40">{t('loading')}...</p>
          </div>
        }>
          <Routes>
            <Route path="dashboard" element={
              <DashboardModule 
                roleKPIs={logic.roleKPIs}
                revenueData={logic.revenueData}
                criticalAlerts={logic.criticalAlerts}
                filteredMembers={filteredMembers}
                searchMember={logic.searchMember}
                setSearchMember={logic.setSearchMember}
                onEditMember={(m: any) => { logic.setEditingMember(m); logic.setIsMemberModalOpen(true); }}
                onImportMembers={async (file: any) => {
                  try {
                    await importCollection('members', file);
                    showNotification({ message: t('importSuccess') || 'Importé avec succès' });
                  } catch (e) { showNotification({ message: 'Erreur d\'importation', type: 'error' }); }
                }}
                onNavigate={(id: string) => navigate(`/admin/${id}`)}
                onFullExport={async () => {
                  try {
                    await exportAllData();
                    showNotification({ message: t('exportSuccess') || 'Sauvegarde terminée' });
                  } catch (e) { showNotification({ message: 'Erreur d\'exportation', type: 'error' }); }
                }}
                onFullImport={async (file: any) => {
                  showConfirm({
                    title: t('import'),
                    message: t('confirmFullImport') || 'Attention : cela va écraser les données existantes. Continuer ?',
                    type: 'warning',
                    onConfirm: async () => {
                      try {
                        await importAllData(file);
                        showNotification({ message: t('importSuccess') || 'Restauration terminée' });
                      } catch (e) { showNotification({ message: 'Erreur lors de la restauration', type: 'error' }); }
                    }
                  });
                }}
                onSeedSuccess={() => showNotification({ message: 'Simulation de données terminée avec succès !' })}
                onSeedError={(err: any) => showNotification({ message: `Erreur simulation: ${err}`, type: 'error' })}
                onRecoveryAction={logic.handleRecoveryAction}
                alertCols={logic.alertCols}
                setAlertCols={logic.setAlertCols}
                shouldWipeOnSeed={logic.shouldWipeOnSeed}
                setShouldWipeOnSeed={logic.setShouldWipeOnSeed}
                kpiOrder={logic.kpiOrder}
                setKpiOrder={logic.setKpiOrder}
                alertOrder={logic.alertOrder}
                setAlertOrder={logic.setAlertOrder}
              />
            } />

            <Route path="analytics" element={
              <AnalyticsModule
                transactions={logic.transactions}
                members={logic.members}
                lessons={logic.lessons}
                horses={logic.horses}
                stocks={logic.stock}
                revenueData={logic.revenueData}
                kpiOrder={logic.analyticsKpiOrder}
                setKpiOrder={logic.setAnalyticsKpiOrder}
              />
            } />
            
            <Route path="members" element={
              <MembersModule 
                members={logic.members}
                filteredMembers={filteredMembers}
                searchMember={logic.searchMember}
                setSearchMember={logic.setSearchMember}
                onEditMember={(m: any) => { logic.setEditingMember(m); logic.setIsMemberModalOpen(true); }}
                onDeleteMember={(id) => confirmAction(id, 'delete', 'members')}
                onArchiveMember={(id) => confirmAction(id, 'archive', 'members')}
                isModalOpen={logic.isMemberModalOpen}
                setIsModalOpen={logic.setIsMemberModalOpen}
                onImport={async (file) => {
                  try {
                    await importCollection('members', file);
                    showNotification({ message: t('importSuccess') });
                  } catch (e) { showNotification({ message: 'Erreur', type: 'error' }); }
                }}
              />
            } />

            <Route path="roles" element={
              <RolesModule 
                sidebarItems={logic.allSidebarItems} 
              />
            } />

            <Route path="galops" element={<GalopsModule />} />

            <Route path="users" element={
              <StaffModule 
                filteredStaff={logic.filteredStaff}
                searchStaff={logic.searchStaff}
                setSearchStaff={logic.setSearchStaff}
                onEditStaff={(s) => { logic.setEditingMember(s); logic.setIsMemberModalOpen(true); }}
                onDeleteStaff={async (id) => confirmAction(id, 'delete', 'members')}
                sidebarItems={logic.sidebarGroups.flatMap(g => g.items)}
                onImport={async (file) => {
                  try {
                    await importCollection('members', file);
                    showNotification({ message: t('importSuccess') });
                  } catch (e) { showNotification({ message: 'Erreur', type: 'error' }); }
                }}
                allStaff={logic.members}
                customRoles={logic.roles}
              />
            } />

            <Route path="horses" element={
              <HorsesModule 
                horses={logic.horses}
                filteredHorses={filteredHorses}
                searchHorse={logic.searchHorse}
                setSearchHorse={logic.setSearchHorse}
                onAddHorse={() => { logic.setEditingHorse(null); logic.setIsHorseModalOpen(true); }}
                onEditHorse={(h) => { logic.setEditingHorse(h); logic.setIsHorseModalOpen(true); }}
                onArchiveHorse={(h: any) => confirmAction(h.id, 'archive', 'horses')}
                onDeleteHorse={(h: any) => confirmAction(h.id, 'delete', 'horses')}
                onImport={async (file) => {
                  try {
                    await importCollection('horses', file);
                    showNotification({ message: t('importSuccess') });
                  } catch (e) { showNotification({ message: 'Erreur', type: 'error' }); }
                }}
              />
            } />

            <Route path="finances" element={
              <FinancesModule 
                transactions={filteredTransactions} 
                members={logic.members} 
                search={logic.searchTransaction}
                setSearch={logic.setSearchTransaction}
                onAddTransaction={() => { logic.setEditingTransaction(null); logic.setIsTransactionModalOpen(true); }}
                onEditTransaction={(tx: any) => { logic.setEditingTransaction(tx); logic.setIsTransactionModalOpen(true); }}
                onDeleteTransaction={(id) => confirmAction(id, 'delete', 'transactions')}
                onUpdateTransaction={async (id, data) => { await setDoc(doc(db, 'transactions', id), { ...data, updatedAt: serverTimestamp() }, { merge: true }); }}
                onImport={async (file) => {
                  try {
                    await importCollection('transactions', file);
                    showNotification({ message: t('importSuccess') });
                  } catch (e) { showNotification({ message: 'Erreur', type: 'error' }); }
                }}
              />
            } />

            <Route path="planning" element={
              <PlanningModule 
                lessons={logic.lessons} 
                onAddLesson={() => { logic.setEditingLesson(null); logic.setIsLessonModalOpen(true); }}
                onEditLesson={(l) => { logic.setEditingLesson(l); logic.setIsLessonModalOpen(true); }}
                onDeleteLesson={(id) => confirmAction(id, 'delete', 'lessons')}
                onImport={async (file) => {
                  try {
                    await importCollection('lessons', file);
                    showNotification({ message: t('importSuccess') });
                  } catch (e) { showNotification({ message: 'Erreur', type: 'error' }); }
                }}
              />
            } />

            <Route path="stocks" element={
              <StocksModule 
                stock={filteredStock} 
                search={logic.searchStock}
                setSearch={logic.setSearchStock}
                onAddItem={() => { logic.setEditingStock(null); logic.setIsStockModalOpen(true); }}
                onEditItem={(item) => { logic.setEditingStock(item); logic.setIsStockModalOpen(true); }}
                onDeleteItem={(id) => confirmAction(id, 'delete', 'stocks')}
                onArchiveItem={(id) => confirmAction(id, 'archive', 'stocks')}
                onImport={async (file) => {
                  try {
                    await importCollection('stocks', file);
                    showNotification({ message: t('importSuccess') });
                  } catch (e) { showNotification({ message: 'Erreur', type: 'error' }); }
                }}
              />
            } />

            <Route path="showcase" element={
              <ShowcaseModule 
                vitrineConfig={logic.vitrineConfig}
                setVitrineConfig={logic.setVitrineConfig}
                onUpdateConfig={async () => {
                  try {
                    const result = await logic.handleUpdateConfig();
                    if (result === 'no_changes') {
                      showNotification({ message: 'Aucune modification n’a été apportée', type: 'info' });
                    } else {
                      showNotification({ message: 'Modifications publiées avec succès' });
                    }
                  } catch (e) {
                    showNotification({ message: 'Erreur lors de la publication', type: 'error' });
                  }
                }}
                isTranslating={logic.isTranslating}
                isSuccess={logic.showcaseSuccess}
                showNav={showNav}
              />
            } />

            <Route path="comm" element={
              <NewsModule 
                newsDraft={logic.newsDraft}
                setNewsDraft={logic.setNewsDraft}
                onPublishNews={async () => {
                  await logic.handlePublishNews();
                  showNotification({ message: 'Actualité publiée avec succès' });
                }}
                isSuccess={logic.newsSuccess}
              />
            } />

            <Route path="archives" element={
              <ArchivesModule 
                members={logic.members}
                horses={logic.horses}
                transactions={logic.transactions}
                stocks={logic.stock}
                onRestore={async (coll, id) => { 
                  await setDoc(doc(db, coll, id), { archived: false, status: 'active' }, { merge: true });
                  showNotification({ message: t('restoreSuccess') || 'Restauré avec succès' });
                }}
                onPermanentDelete={(coll, id) => confirmAction(id, 'delete', coll)}
                onViewDetails={(type, item) => {
                  if (type === 'members' || type === 'staff') { logic.setEditingMember(item); logic.setIsMemberModalOpen(true); }
                  if (type === 'horses') { logic.setEditingHorse(item); logic.setIsHorseModalOpen(true); }
                  if (type === 'finances') { logic.setEditingTransaction(item); logic.setIsTransactionModalOpen(true); }
                  if (type === 'stocks') { logic.setEditingStock(item); logic.setIsStockModalOpen(true); }
                }}
              />
            } />

            <Route path="config" element={<LanguageSettings />} />
            
            <Route path="*" element={<Navigate to="dashboard" replace />} />
          </Routes>
        </Suspense>

        <ManagementModals type="member" isOpen={logic.isMemberModalOpen} onClose={() => logic.setIsMemberModalOpen(false)} data={logic.editingMember} />
        <ManagementModals type="horse" isOpen={logic.isHorseModalOpen} onClose={() => logic.setIsHorseModalOpen(false)} data={logic.editingHorse} />
        <ManagementModals type="transaction" isOpen={logic.isTransactionModalOpen} onClose={() => logic.setIsTransactionModalOpen(false)} data={logic.editingTransaction} />
        <ManagementModals type="stock" isOpen={logic.isStockModalOpen} onClose={() => logic.setIsStockModalOpen(false)} data={logic.editingStock} />
        <ManagementModals type="lesson" isOpen={logic.isLessonModalOpen} onClose={() => logic.setIsLessonModalOpen(false)} data={logic.editingLesson} />
      </main>
      </div>
    </div>
  );
}
