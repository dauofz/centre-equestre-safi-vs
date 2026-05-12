import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Menu, X, ShieldCheck, LogOut, User as UserIcon, 
  LayoutDashboard, Calendar, Trophy as HorseIcon, ChevronDown 
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { LANGUAGES } from '../../lib/constants';
import { useAvailableLanguages } from '../../hooks/useAvailableLanguages';
import { Button } from '../ui/Button';
import { signOut } from 'firebase/auth';
import { auth, db } from '../../lib/firebase';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLoginClick?: () => void;
  showNav: boolean;
  setShowNav: (show: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onLoginClick, showNav, setShowNav }) => {
  const { t, i18n } = useTranslation();
  const { user, member, isStaff } = useAuth();
  const { vitrineConfig } = useData();
  const { panelLangs, vitrineLangs } = useAvailableLanguages();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { id: 'home', label: t('home'), icon: LayoutDashboard },
    { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard },
    { id: 'horses', label: t('horses'), icon: HorseIcon },
    { id: 'schedule', label: t('planning'), icon: Calendar },
    { id: 'profile', label: t('profile'), icon: UserIcon },
    { id: 'admin', label: t('management'), icon: ShieldCheck },
  ];

  const filteredNavItems = React.useMemo(() => {
    if (!user) {
      return navItems.filter(item => ['home', 'horses', 'schedule'].includes(item.id));
    }
    const items = [];
    items.push(navItems.find(i => i.id === 'dashboard') || { id: 'home', label: t('home'), icon: LayoutDashboard });
    items.push(navItems.find(i => i.id === 'schedule')!);
    items.push(navItems.find(i => i.id === 'horses')!);

    const staffRoles = ['admin', 'manager', 'instructor', 'secretary'];
    const isStaffMember = isStaff || member?.roles?.some((r: string) => staffRoles.includes(r));

    if (isStaffMember) {
      items.push(navItems.find(i => i.id === 'admin')!);
    }
    return items;
  }, [user, member, i18n.language]);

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
    setActiveTab('home');
  };

  return (
    <>
      <header className={cn(
        "fixed left-0 right-0 z-[100] transition-all duration-700 pointer-events-none",
        "top-0",
        (showNav && (isScrolled || activeTab !== 'home'))
          ? "translate-y-0 opacity-100" 
          : "-translate-y-full opacity-0"
      )}>
        <div className={cn(
          "mx-auto transition-all duration-700 w-full px-4 md:px-6",
          activeTab === 'home' ? "max-w-7xl" : "max-w-full"
        )}>
          <div className={cn(
            "flex items-center justify-between px-8 py-4 transition-all duration-700 pointer-events-auto",
            "w-full mx-auto",
            (isScrolled || activeTab !== 'home')
              ? "glass-blur shadow-2xl shadow-olive/10 border-olive/5 rounded-full" 
              : "bg-transparent border-transparent"
          )}>
              <div className="flex-1 flex items-center justify-start min-w-[200px]">
                <div className="flex items-center gap-4 cursor-pointer" onClick={() => setActiveTab('home')}>
              <div className={cn(
                "w-10 h-10 bg-olive rounded-xl flex items-center justify-center text-cream shadow-inner transition-transform hover:rotate-6 overflow-hidden",
                vitrineConfig?.logoUrl && "bg-transparent shadow-none"
              )}>
                {vitrineConfig?.logoUrl ? (
                  <img src={vitrineConfig.logoUrl} alt="Logo" className="w-full h-full object-contain" />
                ) : (
                  <HorseIcon className="w-6 h-6" />
                )}
              </div>
              <div className="flex flex-col justify-center">
                <span className="text-gold font-black tracking-[0.4em] text-[8px] leading-none mb-1 uppercase opacity-60">
                  {vitrineConfig?.acronym || 'CES'}
                </span>
                <h1 className="text-sm font-bold tracking-tighter text-olive leading-none drop-shadow-sm">
                  {vitrineConfig?.heroTitle || t('appName')}
                </h1>
              </div>
            </div>
          </div>

            <nav className="hidden lg:flex items-center gap-12 flex-none">
              {filteredNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === 'home') window.scrollTo({ top: 0, behavior: 'smooth' });
                    setActiveTab(item.id);
                  }}
                  className={cn(
                    'text-[14px] font-display uppercase tracking-[0.15em] font-black transition-all relative group py-2 active:scale-95',
                    activeTab === item.id ? 'text-gold' : 'text-olive hover:text-ink'
                  )}
                >
                  {item.label}
                  <span className={cn(
                    "absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-gold transition-all duration-500",
                    activeTab === item.id ? "opacity-100 scale-100" : "opacity-0 scale-0 group-hover:opacity-100 group-hover:scale-100"
                  )} />
                </button>
              ))}
            </nav>

            <div className="flex-1 flex items-center justify-end gap-4 min-w-[200px]">
              <div className="hidden md:flex items-center gap-0.5 bg-olive/10 p-0.5 rounded-full border border-olive/5">
                {activeLanguages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => changeLanguage(lang.code)}
                    className={cn(
                      'px-2.5 py-1 rounded-full text-[10px] font-black uppercase transition-all',
                      i18n.language.startsWith(lang.code) ? 'bg-olive text-cream shadow-lg shadow-olive/20' : 'text-olive/40 hover:text-olive hover:bg-olive/5'
                    )}
                  >
                    {lang.code}
                  </button>
                ))}
              </div>
              
              {user ? (
                <div className="flex items-center gap-3">
                  <button onClick={() => setActiveTab('profile')} className="w-10 h-10 rounded-full bg-olive/5 border border-olive/10 flex items-center justify-center hover:border-gold transition-all group">
                    <UserIcon className="w-5 h-5 text-olive group-hover:text-gold" />
                  </button>
                  <button onClick={handleLogout} className="hidden md:flex flex-col items-center group">
                    <LogOut className="w-5 h-5 text-olive/40 group-hover:text-rose-500 transition-colors" />
                    <span className="text-[8px] uppercase font-black tracking-widest text-olive/20 group-hover:text-rose-500/60 leading-none mt-1">{t('logout')}</span>
                  </button>
                </div>
              ) : (
                <Button 
                  onClick={() => {
                    console.log("Login button clicked");
                    if (onLoginClick) onLoginClick();
                    else setActiveTab('login');
                  }} 
                  className="rounded-full px-8 py-3 text-[10px] uppercase tracking-widest"
                >
                  {t('login')}
                </Button>
              )}
              
              <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden w-10 h-10 bg-olive text-cream rounded-full flex items-center justify-center transition-colors"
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
                    {vitrineConfig?.logoUrl ? (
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
                {filteredNavItems.map((Item) => (
                  <button
                    key={Item.id}
                    onClick={() => {
                      setActiveTab(Item.id);
                      setIsMenuOpen(false);
                    }}
                    className={cn(
                      'w-full flex items-center gap-4 py-4 px-5 rounded-2xl text-[12px] font-black uppercase tracking-widest transition-all',
                      activeTab === Item.id 
                        ? 'bg-olive text-cream shadow-xl shadow-olive/10' 
                        : 'text-olive/50 hover:bg-olive/5'
                    )}
                  >
                    <Item.icon className={cn("w-5 h-5", activeTab === Item.id ? "text-gold" : "text-olive/20")} />
                    {Item.label}
                  </button>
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
