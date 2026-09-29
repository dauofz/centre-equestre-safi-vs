import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Menu, X, ShieldCheck, LogOut, User as UserIcon, 
  LayoutDashboard, Calendar, Trophy as HorseIcon,
  CloudOff, CloudRain, RefreshCw
} from 'lucide-react';
import { cn, scrollToId } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useAvailableLanguages } from '../../hooks/useAvailableLanguages';
import { Button } from '../ui/Button';
import { signOut } from 'firebase/auth';
import { auth, db } from '../../lib/firebase';
import { onSnapshot, collection, query, limit } from 'firebase/firestore';

interface NavbarProps {
  onLoginClick?: () => void;
  showNav: boolean;
  setShowNav: (show: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onLoginClick, showNav, setShowNav }) => {
  const { t, i18n } = useTranslation();
  const { user, member, isStaff, isAdmin } = useAuth();
  const { vitrineConfig } = useData();
  const { panelLangs, vitrineLangs } = useAvailableLanguages();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';
  const [activeSection, setActiveSection] = useState<string>('home');

  useEffect(() => {
    if (!isHome) return;

    const handleScrollSpy = () => {
      const sections = [
        { id: 'schedule', selector: '#services, #cours, [data-section-type="bento_services"]' },
        { id: 'horses', selector: '#galerie, [data-section-type="masonry_gallery"]' },
        { id: 'home', selector: '#hero, [data-section-type="hero_fullscreen"]' },
      ];
      const scrollPos = window.scrollY + 250;
      for (const sec of sections) {
        const el = document.querySelector<HTMLElement>(sec.selector);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (scrollPos >= top) {
            setActiveSection(sec.id);
            return;
          }
        }
      }
      setActiveSection('home');
    };

    window.addEventListener('scroll', handleScrollSpy, { passive: true });
    handleScrollSpy();
    return () => window.removeEventListener('scroll', handleScrollSpy);
  }, [isHome]);

  const hasAdminRole = React.useMemo(() => {
    const adminRoles = ['admin', 'manager', 'staff'];
    const email = (user?.email || '').toLowerCase().trim();
    const isSpecialAdmin = email.includes('dauofz') || email === 'admin@ces-safi.ma' || email === 'contact@ces-safi.ma';
    return isAdmin || isStaff || isSpecialAdmin || member?.roles?.some((r: string) => adminRoles.includes(r));
  }, [isAdmin, isStaff, user?.email, member?.roles]);

  const activeTab = React.useMemo(() => {
    if (isHome) return activeSection;
    const p = location.pathname;
    if (p === '/') return 'home';
    if (p.includes('/horses')) return 'horses';
    if (p.includes('/schedule') || p.includes('/planning')) return 'schedule';
    if (p.includes('/dashboard')) return hasAdminRole ? 'admin' : 'dashboard';
    if (p.startsWith('/admin')) return 'admin';
    if (p.includes('/profile')) return 'profile';
    return p.substring(1).split('/')[0];
  }, [location.pathname, isHome, hasAdminRole, activeSection]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(
      query(collection(db, 'system_sync'), limit(1)),
      { includeMetadataChanges: true },
      (snap) => {
        setIsSyncing(snap.metadata.hasPendingWrites);
      },
      (error) => {
        if (process.env.NODE_ENV === 'development') {
          // console.log('Sync monitor skip (probably missing collection):', error.message);
        }
      }
    );
    return () => unsub();
  }, [user]);

  const filteredNavItems = React.useMemo(() => {
    if (!user) {
      return [
        { id: 'home', path: '/#hero', anchor: 'hero', label: t('home'), icon: LayoutDashboard },
        { id: 'horses', path: '/#galerie', anchor: 'galerie', label: t('horses.title'), icon: HorseIcon },
        { id: 'schedule', path: '/#services', anchor: 'services', label: t('planningModule', { ns: 'planning' }), icon: Calendar },
      ];
    }

    if (hasAdminRole) {
      return [
        { id: 'home', path: '/#hero', anchor: 'hero', label: t('home'), icon: LayoutDashboard },
        { id: 'schedule', path: '/admin/planning', label: t('planningModule', { ns: 'planning' }), icon: Calendar },
        { id: 'admin', path: '/admin/dashboard', label: t('management'), icon: ShieldCheck },
        { id: 'horses', path: '/admin/horses', label: t('horses.title'), icon: HorseIcon },
      ];
    }

    return [
      { id: 'home', path: '/#hero', anchor: 'hero', label: t('home'), icon: LayoutDashboard },
      { id: 'dashboard', path: '/member/dashboard', label: t('dashboard.title'), icon: LayoutDashboard },
      { id: 'schedule', path: '/member/planning', label: t('planningModule', { ns: 'planning' }), icon: Calendar },
      { id: 'horses', path: '/member/horses', label: t('horses.title'), icon: HorseIcon },
    ];
  }, [user, hasAdminRole, i18n.language, t]);

  const handleNavClick = (e: React.MouseEvent, item: { id: string; path: string; anchor?: string }) => {
    if (item.anchor) {
      if (isHome) {
        e.preventDefault();
        setActiveSection(item.id);
        scrollToId(item.anchor);
        try {
          window.history.pushState(null, '', `/#${item.anchor}`);
        } catch {
          // ignore
        }
      }
    }
  };

  const activeLanguages = React.useMemo(() => {
    const isPanel = activeTab === 'admin' || activeTab === 'members' || activeTab === 'horses';
    return isPanel ? panelLangs : vitrineLangs;
  }, [panelLangs, vitrineLangs, activeTab]);

  const changeLanguage = async (lng: string) => {
    i18n.changeLanguage(lng);
    if (user) {
      try {
        const { doc, setDoc } = await import('firebase/firestore');
        await setDoc(doc(db, 'members', user.uid), { preferredLanguage: lng }, { merge: true });
      } catch (e) {
        console.error("Error saving preferred language:", e);
      }
    }
  };

  const handleLogout = () => {
    signOut(auth);
    navigate('/');
  };

  return (
    <>
      <header className={cn(
        "fixed left-0 right-0 z-[100] transition-all duration-700 pointer-events-none",
        "top-0",
        showNav
          ? "translate-y-0 opacity-100"
          : "-translate-y-full opacity-0"
      )}>
        <div className={cn(
          "mx-auto transition-all duration-700 w-full px-4 md:px-6",
          isHome ? "max-w-7xl" : "max-w-full"
        )}>
          <div className={cn(
            "flex items-center justify-between px-6 sm:px-8 py-3 sm:py-4 transition-all duration-700 pointer-events-auto",
            "w-full mx-auto mt-2 sm:mt-3",
            (isScrolled || !isHome)
              ? "glass-blur shadow-2xl shadow-olive/10 border border-olive/10 rounded-full"
              : "bg-stone-950/75 backdrop-blur-xl border border-white/15 shadow-2xl shadow-black/40 rounded-full"
          )}>
            <div className="flex-1 flex items-center justify-start min-w-[200px]">
              <Link
                to="/"
                className="flex items-center gap-4 cursor-pointer"
                onClick={(e) => {
                  if (isHome) {
                    e.preventDefault();
                    setActiveSection('home');
                    scrollToId('hero');
                    try { window.history.pushState(null, '', '/'); } catch {}
                  }
                }}
              >
                <div className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center text-cream shadow-inner transition-transform hover:rotate-6 overflow-hidden",
                  (!isScrolled && isHome) ? "bg-gold/20 text-gold border border-gold/30" : "bg-olive text-cream",
                  (vitrineConfig?.logoUrl && vitrineConfig.logoUrl.trim() !== "") && "bg-transparent shadow-none border-none"
                )}>
                  {vitrineConfig?.logoUrl && vitrineConfig.logoUrl.trim() !== "" ? (
                    <img src={vitrineConfig.logoUrl} alt="Logo" className="w-full h-full object-contain" />
                  ) : (
                    <HorseIcon className="w-6 h-6" />
                  )}
                </div>
                <div className="flex flex-col justify-center">
                  <span className="text-gold font-black tracking-[0.4em] text-[8px] leading-none mb-1 uppercase opacity-80">
                    {vitrineConfig?.acronym || 'CES'}
                  </span>
                  <h1 className={cn(
                    "text-sm font-bold tracking-tighter leading-none drop-shadow-sm transition-colors",
                    (!isScrolled && isHome) ? "text-white" : "text-olive"
                  )}>
                    {vitrineConfig?.heroTitle || t('appName')}
                  </h1>
                </div>
              </Link>
            </div>

            <nav className="hidden lg:flex items-center gap-12 flex-none">
              {filteredNavItems.map((item) => (
                <Link
                  key={item.id}
                  to={item.path}
                  onClick={(e) => handleNavClick(e, item)}
                  className={cn(
                    'text-[14px] font-display uppercase tracking-[0.15em] font-black transition-all relative group py-2 active:scale-95',
                    activeTab === item.id 
                      ? 'text-gold' 
                      : (!isScrolled && isHome) 
                        ? 'text-white/80 hover:text-white' 
                        : 'text-olive hover:text-ink'
                  )}
                >
                  {item.label}
                  <span className={cn(
                    "absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-gold transition-all duration-500",
                    activeTab === item.id ? "opacity-100 scale-100" : "opacity-0 scale-0 group-hover:opacity-100 group-hover:scale-100"
                  )} />
                </Link>
              ))}
            </nav>

            <div className="flex-1 flex items-center justify-end gap-4 min-w-[200px]">
              {isSyncing && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 text-amber-600 border border-amber-100/50 animate-pulse">
                  <RefreshCw className="w-3 h-3 animate-spin-slow" />
                  <span className="text-[8px] font-black uppercase tracking-tighter hidden sm:block">Syncing...</span>
                </div>
              )}

              <div className={cn(
                "hidden md:flex items-center gap-0.5 p-0.5 rounded-full border transition-all",
                (!isScrolled && isHome) ? "bg-white/10 border-white/15" : "bg-olive/10 border-olive/5"
              )}>
                {activeLanguages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => changeLanguage(lang.code)}
                    className={cn(
                      'px-2.5 py-1 rounded-full text-[10px] font-black uppercase transition-all',
                      i18n.language.startsWith(lang.code) 
                        ? (!isScrolled && isHome ? 'bg-gold text-stone-950 font-bold shadow-md' : 'bg-olive text-cream shadow-lg shadow-olive/20') 
                        : (!isScrolled && isHome ? 'text-white/60 hover:text-white hover:bg-white/10' : 'text-olive/40 hover:text-olive hover:bg-olive/5')
                    )}
                  >
                    {lang.code}
                  </button>
                ))}
              </div>

              {user ? (
                <div className="flex items-center gap-3">
                  <Link 
                    to={hasAdminRole ? "/admin/dashboard" : "/member/profile"} 
                    title={hasAdminRole ? "Panneau Admin (Administration)" : "Mon Profil"}
                    className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center transition-all group",
                      (!isScrolled && isHome) ? "bg-white/10 border border-white/15 hover:border-gold" : "bg-olive/5 border border-olive/10 hover:border-gold"
                    )}
                  >
                    {hasAdminRole ? (
                      <ShieldCheck className={cn("w-5 h-5 transition-colors", (!isScrolled && isHome) ? "text-gold group-hover:text-gold-light" : "text-olive group-hover:text-gold")} />
                    ) : (
                      <UserIcon className={cn("w-5 h-5 group-hover:text-gold transition-colors", (!isScrolled && isHome) ? "text-white" : "text-olive")} />
                    )}
                  </Link>
                  <button onClick={handleLogout} className="hidden md:flex flex-col items-center group">
                    <LogOut className={cn("w-5 h-5 transition-colors", (!isScrolled && isHome) ? "text-white/60 group-hover:text-rose-400" : "text-olive/40 group-hover:text-rose-500")} />
                    <span className={cn("text-[8px] uppercase font-black tracking-widest leading-none mt-1 transition-colors", (!isScrolled && isHome) ? "text-white/40 group-hover:text-rose-400" : "text-olive/20 group-hover:text-rose-500/60")}>{t('logout')}</span>
                  </button>
                </div>
              ) : (
                <Button
                  onClick={() => {
                    if (onLoginClick) onLoginClick();
                  }}
                  className={cn(
                    "rounded-full px-8 py-3 text-[10px] uppercase tracking-widest transition-all",
                    (!isScrolled && isHome) && "bg-gold text-stone-950 font-bold hover:bg-gold-light shadow-lg"
                  )}
                >
                  {t('login')}
                </Button>
              )}

              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className={cn(
                  "lg:hidden w-10 h-10 rounded-full flex items-center justify-center transition-colors",
                  (!isScrolled && isHome) ? "bg-white/15 border border-white/20 text-white" : "bg-olive text-cream"
                )}
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="lg:hidden fixed inset-0 z-[100] bg-ink/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="lg:hidden fixed inset-y-0 right-0 w-[280px] z-[101] bg-white flex flex-col shadow-2xl p-6"
            >
              <div className="flex justify-between items-center mb-10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-olive rounded-xl flex items-center justify-center text-cream shadow-lg shadow-olive/10">
                    {vitrineConfig?.logoUrl && vitrineConfig.logoUrl.trim() !== "" ? (
                      <img src={vitrineConfig.logoUrl} alt="Logo" className="w-full h-full object-contain" />
                    ) : (
                      <HorseIcon className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <span className="text-gold font-black tracking-[0.3em] text-[9px] leading-none mb-1 uppercase block">{vitrineConfig?.acronym || 'CES'}</span>
                    <h2 className="text-sm font-black tracking-tighter text-olive leading-none uppercase">Menu</h2>
                  </div>
                </div>
                <button
                  onClick={() => setIsMenuOpen(false)}
                  className="w-10 h-10 bg-olive/5 rounded-full flex items-center justify-center text-olive transition-transform active:scale-90"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 flex flex-col gap-2 overflow-y-auto no-scrollbar">
                {filteredNavItems.map((item) => (
                  <Link
                    key={item.id}
                    to={item.path}
                    onClick={(e) => {
                      handleNavClick(e, item);
                      setIsMenuOpen(false);
                    }}
                    className={cn(
                      'w-full flex items-center gap-4 py-4 px-5 rounded-2xl text-[12px] font-black uppercase tracking-widest transition-all',
                      activeTab === item.id
                        ? 'bg-olive text-cream shadow-xl shadow-olive/10'
                        : 'text-olive/50 hover:bg-olive/5'
                    )}
                  >
                    <item.icon className={cn("w-5 h-5", activeTab === item.id ? "text-gold" : "text-olive/20")} />
                    {item.label}
                  </Link>
                ))}
              </div>

              <div className="mt-auto pt-6 border-t border-olive/5">
                <div className="grid grid-cols-3 gap-2">
                  {activeLanguages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        changeLanguage(lang.code);
                        setIsMenuOpen(false);
                      }}
                      className={cn(
                        'flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 transition-all',
                        i18n.language.startsWith(lang.code)
                          ? 'bg-olive text-cream border-olive shadow-lg shadow-olive/10'
                          : 'bg-cream/30 text-olive/40 border-transparent hover:border-olive/10'
                      )}
                    >
                      <span className="text-base">{lang.flag}</span>
                      <span className="text-[8px] font-black uppercase tracking-tighter">{lang.code}</span>
                    </button>
                  ))}
                </div>

                {user && (
                  <button
                    onClick={() => { handleLogout(); setIsMenuOpen(false); }}
                    className="w-full mt-4 flex items-center justify-center gap-3 py-4 rounded-2xl bg-rose-50 text-rose-500 text-[10px] font-black uppercase tracking-widest hover:bg-rose-100 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    {t('logout')}
                  </button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};