import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Calendar, 
  DollarSign, 
  FileText, 
  Trophy as HorseIcon, 
  User, 
  ShieldCheck, 
  LogOut, 
  ChevronLeft, 
  Menu,
  X,
  Bell,
  Search
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';
import { Button } from '../ui/Button';

interface MemberLayoutProps {
  children: React.ReactNode;
}

export const MemberLayout: React.FC<MemberLayoutProps> = ({ children }) => {
  const { t } = useTranslation();
  const { user, member } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: t('navDashboard'), icon: LayoutDashboard, path: '/member/dashboard' },
    { id: 'planning', label: t('planningModule'), icon: Calendar, path: '/member/planning' },
    { id: 'finances', label: t('finances'), icon: DollarSign, path: '/member/finances' },
    { id: 'documents', label: t('documents'), icon: FileText, path: '/member/documents' },
    { id: 'horses', label: t('cavalerie'), icon: HorseIcon, path: '/member/horses' },
    { id: 'profile', label: t('profile'), icon: User, path: '/member/profile' },
    { id: 'security', label: t('security'), icon: ShieldCheck, path: '/member/security' },
  ];

  const handleLogout = async () => {
    // Auth context handles this or we call auth.signOut()
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-cream flex overflow-hidden">
      {/* Sidebar - Desktop */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className={cn(
          "hidden lg:flex flex-col bg-olive text-white border-r border-white/10 shrink-0 transition-all duration-500 relative z-50 shadow-2xl",
        )}
      >
        <div className="p-8 flex items-center justify-between">
          <AnimatePresence mode="wait">
            {isSidebarOpen && (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="font-serif italic text-xl tracking-wider overflow-hidden whitespace-nowrap"
              >
                {t('memberSpace')}
              </motion.div>
            )}
          </AnimatePresence>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-white/10 rounded-xl transition-colors"
          >
            <ChevronLeft className={cn("w-5 h-5 transition-transform duration-500", !isSidebarOpen && "rotate-180")} />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 py-4">
          {navItems.map((item) => (
            <NavLink
              key={item.id}
              to={item.path}
              className={({ isActive }) => cn(
                "flex items-center gap-4 p-4 rounded-2xl transition-all group relative overflow-hidden",
                isActive 
                  ? "bg-gold text-white shadow-lg shadow-gold/20" 
                  : "text-white/40 hover:text-white hover:bg-white/5"
              )}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <AnimatePresence mode="wait">
                {isSidebarOpen && (
                  <motion.span 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="font-bold text-xs uppercase tracking-widest whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 mt-auto border-t border-white/10">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-4 p-4 rounded-2xl text-white/40 hover:text-rose-400 hover:bg-rose-400/5 transition-all group"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {isSidebarOpen && (
              <span className="font-bold text-xs uppercase tracking-widest">{t('logout')}</span>
            )}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <header className="h-20 lg:h-24 bg-white/50 backdrop-blur-md border-b border-olive/5 flex items-center justify-between px-6 lg:px-12 shrink-0 z-40">
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden p-3 bg-olive text-white rounded-2xl"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="hidden md:flex items-center gap-2 bg-cream rounded-full px-6 py-3 border border-olive/5">
              <Search className="w-4 h-4 text-olive/20" />
              <input 
                type="text" 
                placeholder={t('search') || t('common.search') || "Rechercher..."}
                className="bg-transparent border-none focus:ring-0 text-sm font-bold text-olive placeholder:text-olive/20 w-48"
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <button className="relative p-3 bg-cream rounded-2xl border border-olive/5 text-olive/40 hover:text-gold transition-all">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-gold rounded-full border-2 border-white" />
            </button>
            
            <div className="flex items-center gap-4 pl-6 border-l border-olive/10">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-black text-olive uppercase tracking-widest leading-none">{member?.displayName}</p>
                <p className="text-[10px] font-bold text-gold uppercase tracking-[0.2em] mt-1 opacity-60">
                  {member?.roles?.[0] ? (t(`role_${member.roles[0]}`) !== `role_${member.roles[0]}` ? t(`role_${member.roles[0]}`) : t('rider')) : t('rider')}
                </p>
              </div>
              <div className="w-10 h-10 lg:w-12 lg:h-12 bg-olive rounded-2xl overflow-hidden border-2 border-white shadow-lg">
                {user?.photoURL ? (
                  <img src={user.photoURL} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white">
                    <User className="w-5 h-5" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <main className="flex-1 overflow-y-auto no-scrollbar bg-cream/30 p-6 lg:p-12">
          {children}
        </main>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-olive/95 flex flex-col p-8"
          >
            <div className="flex justify-between items-center mb-12">
              <div className="font-serif italic text-2xl text-white">{t('memberSpace')}</div>
              <button 
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-3 bg-white/10 rounded-2xl text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <nav className="space-y-4">
              {navItems.map((item) => (
                <NavLink
                  key={item.id}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={({ isActive }) => cn(
                    "flex items-center gap-6 p-6 rounded-[32px] transition-all",
                    isActive ? "bg-gold text-white" : "text-white/60 hover:text-white"
                  )}
                >
                  <item.icon className="w-6 h-6" />
                  <span className="font-bold text-sm uppercase tracking-widest">{item.label}</span>
                </NavLink>
              ))}
            </nav>
            
            <button 
              onClick={handleLogout}
              className="mt-auto flex items-center gap-6 p-6 rounded-[32px] text-white/40 hover:text-rose-400"
            >
              <LogOut className="w-6 h-6" />
              <span className="font-bold text-sm uppercase tracking-widest">{t('logout')}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
