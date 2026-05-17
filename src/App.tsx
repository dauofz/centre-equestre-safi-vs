import React, { useState, useEffect, Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { db, auth } from './lib/firebase';
import { useAuth } from './context/AuthContext';
import { useData } from './context/DataContext';

// Components
import { Navbar } from './components/layout/Navbar';
import { LoginModal } from './components/LoginModal';
import AIAssistant from './components/AIAssistant';
import { Hero } from './components/sections/Hero';
import { Marquee } from './components/sections/Marquee';
import { Values } from './components/sections/Values';
import { Heritage } from './components/sections/Heritage';
import { Services } from './components/sections/Services';
import { BentoGallery } from './components/sections/BentoGallery';
import { Pricing } from './components/sections/Pricing';
import { Footer } from './components/sections/Footer';
import { MemberDashboard } from './components/MemberDashboard';
import { MemberProfile } from './components/MemberProfile';
import { MemberActivation } from './components/member/MemberActivation';
import { MemberLayout } from './components/layout/MemberLayout';
import { MemberFinances } from './components/member/MemberFinances';
import { MemberDocuments } from './components/member/MemberDocuments';
import { MemberHorses } from './components/member/MemberHorses';
import { MemberSecurity } from './components/member/MemberSecurity';
import { HorsesGrid } from './components/HorsesGrid';
import { ScheduleGrid } from './components/ScheduleGrid';
import { CustomCursor } from './components/ui/CustomCursor';
import { cn } from './lib/utils';
import { Loader2 } from 'lucide-react';

// Lazy load Admin Panel as it's heavy
const AdminPanel = lazy(() => import('./components/AdminPanel'));

import { useScrollNav } from './hooks/useScrollNav';
import { useProfileUpdate } from './hooks/useProfileUpdate';
import { useBookings } from './hooks/useBookings';

export default function App() {
  const { t } = useTranslation();
  const { loading: authLoading, user, member, isAdmin, isStaff } = useAuth();
  const { loading: dataLoading, vitrineConfig } = useData();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [isHovering, setIsHovering] = useState(false);

  // Auto-redirect removed to allow logged in users to see the landing page
  useEffect(() => {
    // If we wanted a button to go back to landing page, we can now.
    // Redirection only happens if the user specifically needs to be elsewhere.
  }, [user, location.pathname, navigate]);

  const { handleBooking, handleCancelBooking } = useBookings(() => setIsLoginModalOpen(true));

  const { handleUpdateProfile } = useProfileUpdate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (e) {
      console.error("Logout error:", e);
    }
  };

  const { showNav, setShowNav } = useScrollNav();

  if (authLoading || dataLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-cream">
        <Loader2 className="w-12 h-12 text-olive animate-spin" />
      </div>
    );
  }

  const isHome = location.pathname === '/';
  const isActivationPage = location.pathname.startsWith('/member/activate/');

  return (
    <div className="min-h-screen bg-cream selection:bg-gold/30 selection:text-olive cursor-none">
      {!isActivationPage && (
        <Navbar 
          onLoginClick={() => setIsLoginModalOpen(true)} 
          showNav={showNav}
          setShowNav={setShowNav}
        />
      )}

      <main className={cn(!isActivationPage && (isHome ? "pt-0" : "pt-[72px] md:pt-[80px]"), "px-6 lg:px-12")}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {vitrineConfig?.showHero !== false && (
                <Hero setIsLoginModalOpen={setIsLoginModalOpen} />
              )}
              <Marquee />
              {vitrineConfig?.showValues !== false && <Values />}
              {vitrineConfig?.showHeritage !== false && (
                <Heritage setZoomedImage={setZoomedImage} setIsHovering={setIsHovering} />
              )}
              {vitrineConfig?.showServices !== false && <Services onZoomImage={setZoomedImage} />}
              {vitrineConfig?.showFacilities !== false && (
                <BentoGallery setZoomedImage={setZoomedImage} setIsHovering={setIsHovering} />
              )}
              {vitrineConfig?.showPricing !== false && (
                <Pricing setIsExternalBookingOpen={() => setIsLoginModalOpen(true)} />
              )}
              <Footer />
            </motion.div>
          } />

          <Route path="/member/activate/:token" element={<MemberActivation />} />

          <Route path="/member/*" element={
            user ? (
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
            ) : <Navigate to="/" />
          } />

          <Route path="/dashboard" element={<Navigate to="/member/dashboard" replace />} />

          <Route path="/horses" element={
            user ? <Navigate to="/member/horses" replace /> : <Navigate to="/" />
          } />

          <Route path="/schedule" element={
            user ? <Navigate to="/member/planning" replace /> : <Navigate to="/" />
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
              alt="Zoomed"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <CustomCursor />
    </div>
  );
}
