import React, { useState, useEffect, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { doc, setDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { db } from './lib/firebase';
import { useAuth } from './context/AuthContext';
import { useData } from './context/DataContext';

// Components
import { Navbar } from './components/layout/Navbar';
import { LoginModal } from './components/LoginModal';
import AIAssistant from './components/AIAssistant';
import AdminPanel from './components/AdminPanel';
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
import { HorsesGrid } from './components/HorsesGrid';
import { ScheduleGrid } from './components/ScheduleGrid';
import { cn } from './lib/utils';
import { Loader2 } from 'lucide-react';

export default function App() {
  const { t, i18n } = useTranslation();
  const { loading: authLoading, user, member, isAdmin, isStaff } = useAuth();
  const { loading: dataLoading, vitrineConfig } = useData();
  
  const [activeTab, setActiveTab] = useState('home');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [isHovering, setIsHovering] = useState(false);

  // Auto-redirect to dashboard if logged in and on home
  useEffect(() => {
    if (user && activeTab === 'home') {
      setActiveTab('dashboard');
    }
    if (!user && activeTab !== 'home') {
      setActiveTab('home');
    }
  }, [user]);

  const handleBooking = async (lessonId: string) => {
    if (!user) {
      setIsLoginModalOpen(true);
      return;
    }
    try {
      const lessonRef = doc(db, 'lessons', lessonId);
      const isBooked = member?.uid && member.uid.length > 0; // Simplified for this logic
      // In a real app, check if riderIds contains user.uid
      // For now, let's just toggle
      await updateDoc(lessonRef, {
        riderIds: arrayUnion(user.uid)
      });
    } catch (e) {
      console.error("Booking error:", e);
    }
  };

  const handleLogout = () => {
    // AuthContext handles the state, we just need to call signOut if we had a button here
  };

  const [showNav, setShowNav] = useState(true);
  const lastScrollYRef = React.useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollDiff = Math.abs(currentScrollY - lastScrollYRef.current);
      
      if (scrollDiff > 80) {
        if (currentScrollY > lastScrollYRef.current && currentScrollY > 400) {
          setShowNav(false);
        } else if (currentScrollY < lastScrollYRef.current) {
          setShowNav(true);
        }
        lastScrollYRef.current = currentScrollY;
      }
      
      if (currentScrollY < 100) {
        setShowNav(true);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (authLoading || dataLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-cream">
        <Loader2 className="w-12 h-12 text-olive animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream selection:bg-gold/30 selection:text-olive">
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLoginClick={() => setIsLoginModalOpen(true)} 
        showNav={showNav}
        setShowNav={setShowNav}
      />

      <main className={cn(activeTab === 'home' ? "pt-0" : "pt-[72px] md:pt-[80px]")}>
        <AnimatePresence mode="wait">
          {activeTab === 'home' ? (
            <motion.div
              key="vitrine"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {vitrineConfig?.showHero !== false && (
                <Hero setActiveTab={setActiveTab} setIsLoginModalOpen={setIsLoginModalOpen} />
              )}
              <Marquee />
              {vitrineConfig?.showValues !== false && <Values />}
              {vitrineConfig?.showHeritage !== false && (
                <Heritage setZoomedImage={setZoomedImage} setIsHovering={setIsHovering} />
              )}
              {vitrineConfig?.showServices !== false && <Services />}
              {vitrineConfig?.showFacilities !== false && (
                <BentoGallery setZoomedImage={setZoomedImage} setIsHovering={setIsHovering} />
              )}
              {vitrineConfig?.showPricing !== false && (
                <Pricing setIsExternalBookingOpen={() => setIsLoginModalOpen(true)} />
              )}
              <Footer />
            </motion.div>
          ) : (
            <motion.div
              key="app-content"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={cn(
                "w-full py-6 md:py-12",
                "max-w-full px-0"
              )}
            >
              {activeTab === 'dashboard' && (
                <MemberDashboard 
                  onBookClick={() => setActiveTab('schedule')} 
                  onSeeAllHorses={() => setActiveTab('horses')} 
                />
              )}
              {activeTab === 'horses' && (
                <HorsesGrid onZoomImage={setZoomedImage} />
              )}
              {activeTab === 'profile' && (
                <MemberProfile 
                  onLogout={handleLogout} 
                  onUpdate={(data) => console.log("Update profile", data)} 
                  onCancelBooking={(id) => console.log("Cancel", id)} 
                />
              )}
              {activeTab === 'schedule' && (
                <ScheduleGrid onBooking={handleBooking} />
              )}
              {activeTab === 'admin' && (isStaff || isAdmin) && (
                <AdminPanel showNav={showNav} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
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
    </div>
  );
}
