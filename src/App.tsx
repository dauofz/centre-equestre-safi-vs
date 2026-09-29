import React, { useState, useEffect, useCallback, useRef, Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { Routes, Route, useNavigate, useLocation, Navigate, useBlocker } from 'react-router-dom';
import { doc, updateDoc, arrayUnion, arrayRemove, serverTimestamp } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { db, auth } from './lib/firebase';
import { useAuth } from './context/AuthContext';
import { useData } from './context/DataContext';
import { useShowcase } from './context/ShowcaseContext';

// Components
import { Navbar } from './components/layout/Navbar';
import { PageLoader } from './components/ui/PageLoader';
import { LoginModal } from './components/LoginModal';
import AIAssistant from './components/AIAssistant';
import { DynamicSectionRenderer } from './components/sections/DynamicSectionRenderer';
import { LiveEditOverlay } from './components/admin/LiveEditOverlay';
import { useNotifications } from './context/NotificationContext';
import { sectionService } from './services/showcase/sectionService';
import { ShowcaseSection, SectionType } from './types/showcase';
import { WIDTH_PRESETS } from './constants/showcase';
import { CustomCursor } from './components/ui/CustomCursor';
import { cn, scrollToId } from './lib/utils';
import { Loader2, AlertCircle, Save, RefreshCw, RotateCcw, CheckCircle2 } from 'lucide-react';

// Lazy load member pages
const MemberDashboard = lazy(() => import('./components/MemberDashboard').then(m => ({ default: m.MemberDashboard })));
const MemberProfile = lazy(() => import('./components/MemberProfile').then(m => ({ default: m.MemberProfile })));
const MemberActivation = lazy(() => import('./components/member/MemberActivation').then(m => ({ default: m.MemberActivation })));
const MemberLayout = lazy(() => import('./components/layout/MemberLayout').then(m => ({ default: m.MemberLayout })));
const MemberFinances = lazy(() => import('./components/member/MemberFinances').then(m => ({ default: m.MemberFinances })));
const MemberDocuments = lazy(() => import('./components/member/MemberDocuments').then(m => ({ default: m.MemberDocuments })));
const MemberHorses = lazy(() => import('./components/member/MemberHorses').then(m => ({ default: m.MemberHorses })));
const MemberSecurity = lazy(() => import('./components/member/MemberSecurity').then(m => ({ default: m.MemberSecurity })));
const ScheduleGrid = lazy(() => import('./components/ScheduleGrid').then(m => ({ default: m.ScheduleGrid })));

// Lazy load Admin Panel as it's heavy
const AdminPanel = lazy(() => import('./components/AdminPanel').then(m => ({ default: m.default })));

import { useScrollNav } from './hooks/useScrollNav';
import { useProfileUpdate } from './hooks/useProfileUpdate';
import { useBookings } from './hooks/useBookings';

export default function App() {
  const { t } = useTranslation();
  const { loading: authLoading, user, member, isAdmin, isStaff } = useAuth();
  const { loading: dataLoading, vitrineConfig } = useData();
  const { sections, rawSections, setRawSections } = useShowcase();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [isEditMode, setIsEditMode] = useState(() => localStorage.getItem('vitrine_edit_mode') === 'true');

  // Persist edit mode between sessions
  useEffect(() => {
    localStorage.setItem('vitrine_edit_mode', String(isEditMode));
  }, [isEditMode]);

  // Dirty sections tracking — sections that have been modified and need bulk save
  const [dirtySections, setDirtySections] = useState<Set<string>>(new Set());
  const markDirty = useCallback((id: string) => {
    setDirtySections((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);
  const clearDirty = useCallback((id: string) => {
    setDirtySections((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);
  const clearAllDirty = useCallback(() => {
    setDirtySections(new Set());
  }, []);

  // Persist unsaved modifications count between sessions
  useEffect(() => {
    const count = dirtySections.size;
    if (count > 0) {
      localStorage.setItem('vitrine_dirty_count', String(count));
    } else {
      localStorage.removeItem('vitrine_dirty_count');
    }
  }, [dirtySections]);

  // Warn on page leave when there are unsaved changes (browser tab close / refresh)
  useEffect(() => {
    if (dirtySections.size === 0) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [dirtySections]);

  const { showNotification } = useNotifications();

  // Custom modal for SPA navigation (React Router) when there are unsaved changes
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirtySections.size > 0 &&
      currentLocation.pathname !== nextLocation.pathname
  );

  const [isSavingBeforeLeave, setIsSavingBeforeLeave] = useState(false);

  const handleSaveAndProceed = useCallback(async () => {
    setIsSavingBeforeLeave(true);
    const dirtyIds = Array.from(dirtySections);
    const toSave = rawSections.filter((s) => dirtyIds.includes(s.id));
    let failCount = 0;
    for (const section of toSave) {
      try {
        await sectionService.saveSection(section);
      } catch (error) {
        console.error(`❌ Save before leave failed for section ${section.id}:`, error);
        failCount++;
      }
    }
    if (failCount > 0) {
      showNotification({
        message: `${toSave.length - failCount} ${t('app.savedCount')}, ${failCount} ${t('app.failureCount')}`,
        type: 'error',
      });
    }
    clearAllDirty();
    setIsSavingBeforeLeave(false);
    blocker.proceed?.();
  }, [dirtySections, rawSections, clearAllDirty, showNotification]);

  const handleIgnoreAndProceed = useCallback(() => {
    clearAllDirty();
    blocker.proceed?.();
  }, [clearAllDirty]);

  const handleCancelLeave = useCallback(() => {
    blocker.reset?.();
  }, []);

  // Capture saved dirty count from previous session before any effect clears it
  const savedDirtyCount = useRef(
    parseInt(localStorage.getItem('vitrine_dirty_count') || '0', 10)
  );

  const [editingSection, setEditingSection] = useState<Partial<ShowcaseSection> | null>(null);
  const handleCloseEditor = () => setEditingSection(null);

  useEffect(() => {
    if (!authLoading && !dataLoading) {
      const timer = setTimeout(() => {
        setIsAppLoading(false);
      }, 1500);
      return () => clearTimeout(timer);
    } else {
      setIsAppLoading(true);
    }
  }, [authLoading, dataLoading]);

  // Scroll to hash target smoothly on load or hash change
  useEffect(() => {
    if (location.hash) {
      const hash = location.hash.replace(/^#/, '');
      const timer = setTimeout(() => {
        scrollToId(hash);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [location.hash, location.pathname]);

  const { handleBooking, handleCancelBooking } = useBookings(() => setIsLoginModalOpen(true));

  const { handleUpdateProfile } = useProfileUpdate();

  const handleToggleEditMode = useCallback(() => {
    setIsEditMode((prev) => !prev);
  }, []);

  // Show notification only on toggle, not on mount
  const prevEditMode = useRef(isEditMode);
  useEffect(() => {
    if (prevEditMode.current !== isEditMode) {
      showNotification({
        message: isEditMode ? t('editModeEnabled') : t('editModeDisabled'),
        type: isEditMode ? 'success' : 'info',
      });
      prevEditMode.current = isEditMode;
    }
  }, [isEditMode, showNotification]);

  const [isSavingAll, setIsSavingAll] = useState(false);

  const handleSaveAll = useCallback(async () => {
    if (dirtySections.size === 0) return;

    setIsSavingAll(true);
    const dirtyIds = Array.from(dirtySections);
    const toSave = rawSections.filter((s) => dirtyIds.includes(s.id));

    let successCount = 0;
    let failCount = 0;

    for (const section of toSave) {
      try {
        await sectionService.saveSection(section);
        successCount++;
      } catch (error) {
        console.error(`❌ Save all failed for section ${section.id}:`, error);
        failCount++;
      }
    }

    setIsSavingAll(false);

    if (failCount === 0) {
      clearAllDirty();
      showNotification({
        message: `${t('app.sectionsSaved', { count: successCount })}`,
        type: 'success',
      });
    } else {
      showNotification({
        message: `${successCount} ${t('app.savedShort')}, ${failCount} ${t('app.failedShort')}`,
        type: 'error',
      });
    }
  }, [dirtySections, rawSections, showNotification, clearAllDirty]);

  // Undo reorder state — previous order snapshot for 5 seconds after reorder
  const prevOrderRef = useRef<ShowcaseSection[] | null>(null);
  const [undoOrder, setUndoOrder] = useState<ShowcaseSection[] | null>(null);
  const undoTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleUndoReorder = useCallback(async () => {
    if (!undoOrder) return;
    // Clear the auto-dismiss timeout so it doesn't fire after undo
    if (undoTimeoutRef.current) {
      clearTimeout(undoTimeoutRef.current);
      undoTimeoutRef.current = null;
    }
    // Restore local state immediately
    setRawSections(undoOrder);
    setUndoOrder(null);
    try {
      await sectionService.reorderSections(undoOrder);
      showNotification({
        message: t('app.orderRestored'),
        type: 'success',
      });
    } catch (error) {
      console.error('❌ Undo reorder failed:', error);
      showNotification({        message: t('app.restoreError'), type: 'error' });
    }
  }, [undoOrder, setRawSections, showNotification]);

  const handleAddSection = useCallback((type: SectionType) => {
    const newSection: Partial<ShowcaseSection> = {
      type,
      isActive: true,
      order: (rawSections.length + 1) * 10,
      content: {
        title: { fr: '', en: '', es: '', ar: '' },
        subtitle: { fr: '', en: '', es: '', ar: '' },
      },
      layout: {
        bgType: 'light',
        containerWidth: 'standard',
        spacing: 'standard',
        alignment: 'center',
      },
      effects: {
        scrollAnimation: 'fade',
        hoverEffect: 'none',
        duration: 800,
        staggerDelay: 0,
        parallaxSpeed: 0.5,
      },
    };
    setEditingSection(newSection);
  }, [rawSections.length]);

  const handleResizeSection = useCallback(async (section: ShowcaseSection, newWidth: string) => {
    const updated = {
      ...section,
      layout: {
        ...section.layout,
        containerWidth: newWidth as 'narrow' | 'standard' | 'wide' | 'full',
      },
    };
    markDirty(section.id);
    try {
      await sectionService.saveSection(updated);
      clearDirty(section.id);
      const widthLabel = WIDTH_PRESETS.find(p => p.key === newWidth)?.label || newWidth;
      showNotification({
        message: t('app.widthChanged', { width: widthLabel }),
        type: 'success',
      });
    } catch (error) {
      console.error('❌ Resize save failed:', error);
      showNotification({        message: t('app.resizeError'), type: 'error' });
    }
  }, [markDirty, clearDirty, showNotification]);

  const handleMoveUpSection = useCallback(async (section: ShowcaseSection) => {
    const sorted = [...rawSections].sort((a, b) => a.order - b.order);
    const index = sorted.findIndex(s => s.id === section.id);
    if (index <= 0) return;
    const newOrder = [...sorted];
    const temp = newOrder[index];
    newOrder[index] = newOrder[index - 1];
    newOrder[index - 1] = temp;
    setRawSections(newOrder);
    try {
      await sectionService.reorderSections(newOrder);
      showNotification({ message: 'Section déplacée vers le haut', type: 'success' });
    } catch (error) {
      console.error('❌ Move up failed:', error);
      showNotification({ message: t('app.reorderError'), type: 'error' });
    }
  }, [rawSections, setRawSections, showNotification, t]);

  const handleMoveDownSection = useCallback(async (section: ShowcaseSection) => {
    const sorted = [...rawSections].sort((a, b) => a.order - b.order);
    const index = sorted.findIndex(s => s.id === section.id);
    if (index === -1 || index >= sorted.length - 1) return;
    const newOrder = [...sorted];
    const temp = newOrder[index];
    newOrder[index] = newOrder[index + 1];
    newOrder[index + 1] = temp;
    setRawSections(newOrder);
    try {
      await sectionService.reorderSections(newOrder);
      showNotification({ message: 'Section déplacée vers le bas', type: 'success' });
    } catch (error) {
      console.error('❌ Move down failed:', error);
      showNotification({ message: t('app.reorderError'), type: 'error' });
    }
  }, [rawSections, setRawSections, showNotification, t]);

  const handleDuplicateSection = useCallback(async (section: ShowcaseSection) => {
    const nextOrder = Math.max(...rawSections.map(s => s.order || 0), section.order + 10) + 10;
    const duplicated: ShowcaseSection = {
      ...section,
      id: crypto.randomUUID ? crypto.randomUUID() : `sec_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      content: {
        ...section.content,
        title: typeof section.content?.title === 'object'
          ? { ...section.content.title, fr: `${section.content.title.fr || 'Section'} (Copie)` }
          : `${section.content?.title || 'Section'} (Copie)`,
      },
      order: nextOrder,
    };
    try {
      await sectionService.saveSection(duplicated);
      showNotification({ message: 'Section copiée avec succès', type: 'success' });
    } catch (error) {
      console.error('❌ Duplicate failed:', error);
      showNotification({ message: 'Erreur lors de la copie', type: 'error' });
    }
  }, [rawSections, showNotification]);

  const handleDeleteSection = useCallback(async (sectionId: string) => {
    try {
      await sectionService.deleteSection(sectionId);
      showNotification({ message: 'Section supprimée', type: 'success' });
    } catch (error) {
      console.error('❌ Delete failed:', error);
      showNotification({ message: 'Erreur lors de la suppression', type: 'error' });
    }
  }, [showNotification]);

  const handleToggleActiveSection = useCallback(async (section: ShowcaseSection) => {
    try {
      await sectionService.toggleSectionActive(section.id, !section.isActive);
      showNotification({
        message: !section.isActive ? 'Section activée' : 'Section masquée',
        type: 'success'
      });
    } catch (error) {
      console.error('❌ Toggle active failed:', error);
      showNotification({ message: 'Erreur lors du changement de visibilité', type: 'error' });
    }
  }, [showNotification]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (e) {
      console.error("Logout error:", e);
    }
  };

  const { showNav, setShowNav } = useScrollNav();

  const isHome = location.pathname === '/';
  const isActivationPage = location.pathname.startsWith('/member/activate/');

  // Restore unsaved count from previous session (value captured before write effect clears it)
  useEffect(() => {
    if (savedDirtyCount.current === 0) return;
    if (isHome && (isStaff || isAdmin)) {
      const count = savedDirtyCount.current;
      savedDirtyCount.current = 0;
      showNotification({
        message: t('app.unsavedNotification', { count }),
        type: 'info',
        duration: 6000,
      });
    }
  }, [isHome, isStaff, isAdmin, showNotification]);

  // One-time hint on first visit: show keyboard shortcut to staff
  useEffect(() => {
    if (!isHome || !(isStaff || isAdmin)) return;
    const hintKey = 'vitrine_shortcut_hint_shown';
    if (localStorage.getItem(hintKey)) return;
    localStorage.setItem(hintKey, 'true');
    const timer = setTimeout(() => {
      showNotification({
        message: t('app.shortcutHint'),
        type: 'info',
        duration: 6000,
      });
    }, 2000);
    return () => clearTimeout(timer);
  }, [isHome, isStaff, isAdmin, showNotification]);

  // Keyboard shortcut: Ctrl+E (ou Cmd+E sur Mac) pour basculer le mode édition
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'KeyE' || !(e.ctrlKey || e.metaKey)) return;
      if (!isHome) return;
      if (!isStaff && !isAdmin) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable) return;
      e.preventDefault();
      handleToggleEditMode();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isHome, isStaff, isAdmin]);

  // Keyboard shortcut: Ctrl+Shift+S (ou Cmd+Shift+S sur Mac) pour Sauvegarder tout
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code !== 'KeyS' || !e.shiftKey || !(e.ctrlKey || e.metaKey)) return;
      if (!isHome) return;
      if (!isStaff && !isAdmin) return;
      if (dirtySections.size === 0 || isSavingAll) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || (e.target as HTMLElement)?.isContentEditable) return;
      e.preventDefault();
      handleSaveAll();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isHome, isStaff, isAdmin, dirtySections, isSavingAll, handleSaveAll]);

  return (
    <div className="min-h-screen bg-cream selection:bg-gold/30 selection:text-olive cursor-none">
      <PageLoader isLoading={isAppLoading} />

      {!isAppLoading && (
        <>
          {!isActivationPage && (
            <Navbar 
              onLoginClick={() => setIsLoginModalOpen(true)} 
              showNav={showNav}
              setShowNav={setShowNav}
            />
          )}

          <main className={cn(!isActivationPage && (isHome ? "pt-0" : "pt-[72px] md:pt-[80px]"), isHome ? "px-0" : "px-6 lg:px-12")}>
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <DynamicSectionRenderer
                    isEditMode={isEditMode && (isStaff || isAdmin)}
                    onEditSection={(section) => {
                      setEditingSection(section);
                      markDirty(section.id);
                    }}
                    onResizeSection={handleResizeSection}
                    onReorderSections={async (newOrder) => {
                      // Save previous order for undo
                      prevOrderRef.current = rawSections;
                      // Update local state immediately so DnD doesn't snap back
                      setRawSections(newOrder);
                      const ids = newOrder.map((s) => s.id);
                      ids.forEach((id) => markDirty(id));
                      try {
                        await sectionService.reorderSections(newOrder);
                        ids.forEach((id) => clearDirty(id));
                        // Show undo toast with 5s auto-dismiss
                        if (undoTimeoutRef.current) clearTimeout(undoTimeoutRef.current);
                        setUndoOrder(prevOrderRef.current);
                        undoTimeoutRef.current = setTimeout(() => {
                          setUndoOrder(null);
                          undoTimeoutRef.current = null;
                        }, 5000);
                      } catch (error) {
                        console.error('❌ Reorder failed:', error);
                        showNotification({        message: t('app.reorderError'), type: 'error' });
                      }
                    }}
                    onMoveUpSection={handleMoveUpSection}
                    onMoveDownSection={handleMoveDownSection}
                    onDuplicateSection={handleDuplicateSection}
                    onDeleteSection={handleDeleteSection}
                    onToggleActiveSection={handleToggleActiveSection}
                    dirtySections={dirtySections}
                  />
                </motion.div>
              } />

              <Route path="/member/activate/:token" element={<Suspense fallback={<div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-olive" /></div>}><MemberActivation /></Suspense>} />

              <Route path="/member/*" element={
                user ? (
                  <Suspense fallback={<div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-olive" /></div>}>
                    <MemberLayout>
                      <Routes>
                      <Route path="dashboard" element={
                        <MemberDashboard 
                          onBookClick={() => navigate('/member/planning')} 
                          onSeeAllHorses={() => navigate('/member/horses')}
                          onFinanceClick={() => navigate('/member/finances')}
                          onDocumentsClick={() => navigate('/member/documents')}
                        />
                      } />
                      <Route path="planning" element={<ScheduleGrid onBooking={handleBooking} onCancelBooking={handleCancelBooking} />} />
                      <Route path="finances" element={<MemberFinances />} />
                      <Route path="documents" element={<MemberDocuments />} />
                      <Route path="horses" element={<MemberHorses />} />
                      <Route path="profile" element={<MemberProfile onLogout={handleLogout} onUpdate={handleUpdateProfile} onCancelBooking={handleCancelBooking} />} />
                      <Route path="security" element={<MemberSecurity />} />
                      <Route path="*" element={<Navigate to="dashboard" replace />} />
                    </Routes>
                  </MemberLayout>
                  </Suspense>
                ) : <Navigate to="/" />
              } />

              <Route path="/dashboard" element={
                (isStaff || isAdmin) ? (
                  <Navigate to="/admin" replace />
                ) : user ? (
                  <Navigate to="/member/dashboard" replace />
                ) : (
                  <Navigate to="/" replace />
                )
              } />

              <Route path="/horses" element={
                (isStaff || isAdmin) ? (
                  <Navigate to="/admin/horses" replace />
                ) : user ? (
                  <Navigate to="/member/horses" replace />
                ) : (
                  <Navigate to="/#galerie" replace />
                )
              } />

              <Route path="/schedule" element={
                (isStaff || isAdmin) ? (
                  <Navigate to="/admin/planning" replace />
                ) : user ? (
                  <Navigate to="/member/planning" replace />
                ) : (
                  <Navigate to="/#services" replace />
                )
              } />

              <Route path="/admin" element={
                (isStaff || isAdmin) ? (
                  <Navigate to="/admin/dashboard" replace />
                ) : <Navigate to="/" replace />
              } />

              <Route path="/profile" element={
                (isStaff || isAdmin) ? (
                  <Navigate to="/admin/dashboard" replace />
                ) : user ? (
                  <Navigate to="/member/profile" replace />
                ) : (
                  <Navigate to="/" replace />
                )
              } />

              <Route path="/admin/*" element={
                (isStaff || isAdmin) ? (
                  <Suspense fallback={<div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-olive" /></div>}>
                    <AdminPanel showNav={showNav} />
                  </Suspense>
                ) : <Navigate to="/" />
              } />

              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>

          <AIAssistant />
          <LoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />

          {/* Live Edit overlay — only for staff on the home page */}
          {isHome && (isStaff || isAdmin) && (
            <LiveEditOverlay
              isEditMode={isEditMode}
              onToggle={handleToggleEditMode}
              editingSection={editingSection}
              onCloseEditor={handleCloseEditor}
              dirtySections={dirtySections}
              onClearDirty={clearDirty}
              isSavingAll={isSavingAll}
              onSaveAll={handleSaveAll}
              onAddSection={handleAddSection}
            />
          )}

          {/* Image Zoom Modal */}
          <AnimatePresence>
            {zoomedImage && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setZoomedImage(null)}
                className="fixed inset-0 z-[200] bg-ink/95 backdrop-blur-xl flex items-center justify-center p-4 md:p-20 cursor-zoom-out"
              >
                <motion.img 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  src={zoomedImage} 
                  className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl" 
                  alt={t('viewMore')} 
                  referrerPolicy="no-referrer"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Unsaved Changes Modal — replaces native beforeunload for SPA navigation */}
          <AnimatePresence>
            {blocker.state === 'blocked' && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[300] bg-ink/80 backdrop-blur-sm flex items-center justify-center p-6"
              >
                <motion.div
                  initial={{ scale: 0.9, opacity: 0, y: 20 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.9, opacity: 0, y: 20 }}
                  transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                  className="w-full max-w-md bg-stone-900 rounded-3xl shadow-2xl border border-white/10 p-8 space-y-6"
                >
                  {/* Icon */}
                  <div className="w-14 h-14 rounded-2xl bg-rose-500/20 flex items-center justify-center mx-auto">
                    <AlertCircle className="w-7 h-7 text-rose-400" />
                  </div>

                  {/* Title */}
                  <div className="text-center space-y-2">
                    <h3 className="text-lg font-bold text-white">
                      {t('unsavedChangesTitle')}
                    </h3>
                    <p className="text-sm text-white/50 leading-relaxed">
                      {t('unsavedChangesDesc', { count: dirtySections.size })}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="space-y-2.5">
                    <button
                      onClick={handleSaveAndProceed}
                      disabled={isSavingBeforeLeave}
                      className="w-full py-3 rounded-xl bg-gold text-olive text-[11px] font-black uppercase tracking-widest hover:bg-gold-light transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isSavingBeforeLeave ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          {t('saving')}
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" />
                          {t('save')}
                        </>
                      )}
                    </button>

                    <button
                      onClick={handleIgnoreAndProceed}
                      disabled={isSavingBeforeLeave}
                      className="w-full py-3 rounded-xl bg-rose-500/10 text-rose-400 text-[11px] font-black uppercase tracking-widest hover:bg-rose-500/20 transition-all disabled:opacity-50"
                    >
                      {t('ignoreChanges')}
                    </button>

                    <button
                      onClick={handleCancelLeave}
                      disabled={isSavingBeforeLeave}
                      className="w-full py-3 rounded-xl bg-white/5 text-white/50 text-[11px] font-black uppercase tracking-widest hover:bg-white/10 hover:text-white/70 transition-all disabled:opacity-50"
                    >
                      {t('cancel')}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Undo reorder toast */}
          <AnimatePresence>
            {undoOrder && (
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[100] min-w-[320px]"
              >
                <div className="bg-stone-900/95 backdrop-blur-md border border-white/10 rounded-2xl shadow-2xl px-5 py-3.5 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span className="text-sm font-semibold text-white flex-1">
                    {t('app.orderUpdated')}
                  </span>
                  <button
                    onClick={handleUndoReorder}
                    className="px-3.5 py-2 rounded-xl bg-gold/20 text-gold text-[10px] font-black uppercase tracking-widest hover:bg-gold/30 transition-all flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {t('app.undo')}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <CustomCursor />
        </>
      )}
    </div>
  );
}
