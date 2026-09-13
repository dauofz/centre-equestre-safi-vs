import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Activity, 
  Utensils, 
  Map, 
  BarChart3, 
  MessageSquare, 
  History,
  X,
  ChevronLeft,
  ShieldCheck,
  User,
  Info,
  Clock,
  Star,
  TrendingUp,
  AlertTriangle,
  Trophy as HorseIcon,
  HelpCircle
} from 'lucide-react';
import { Horse } from '../../../types';
import { cn } from '../../../lib/utils';
import { TEMPERAMENT_TRAITS } from '../../../lib/constants';
import { HelpIcon } from '../../modals/shared';
import { HorseDetailOverview } from './HorseDetailOverview';
import { HorseDetailHealth } from './HorseDetailHealth';
import { HorseDetailTraining } from './HorseDetailTraining';
import { HorseDetailFeeding } from './HorseDetailFeeding';

interface HorseDetailProps {
  horse: Horse;
  onClose: () => void;
}

export const HorseDetail: React.FC<HorseDetailProps> = ({ horse, onClose }) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('overview');
  const tabsRef = React.useRef<HTMLDivElement>(null);

  // Auto-center active tab
  React.useEffect(() => {
    const activeElement = tabsRef.current?.querySelector(`[data-active="true"]`);
    if (activeElement && tabsRef.current) {
      const container = tabsRef.current;
      const scrollLeft = (activeElement as HTMLElement).offsetLeft - (container.offsetWidth / 2) + ((activeElement as HTMLElement).offsetWidth / 2);
      container.scrollTo({ left: scrollLeft, behavior: 'smooth' });
    }
  }, [activeTab]);

  const tabs = [
    { id: 'overview', label: t('overview'), icon: Map },
    { id: 'health', label: t('health'), icon: Heart },
    { id: 'training', label: t('training'), icon: Activity },
    { id: 'feeding', label: t('feeding'), icon: Utensils },
    { id: 'skills', label: t('skills'), icon: BarChart3 },
    { id: 'behavior', label: t('behavior'), icon: MessageSquare },
    { id: 'history', label: t('history'), icon: History },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[10001] flex items-center justify-center bg-olive/90 backdrop-blur-md p-4 md:p-8"
      onClick={onClose}
    >
      <motion.div 
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        className="w-full max-w-7xl h-full bg-[#FCFBF8] rounded-[48px] shadow-2xl overflow-hidden flex flex-col border border-white/20"
      >
        {/* Header Section */}
        <header className="bg-olive p-6 md:p-10 text-cream flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 relative">
          <div className="flex items-center gap-8 relative z-10">
            <button 
              onClick={onClose}
              className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-all"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-[28px] overflow-hidden border-2 border-gold/30 shadow-xl bg-white/10 shrink-0">
                <img 
                  src={horse.portraitUrl || `https://picsum.photos/seed/${horse.id}/300/300`} 
                  className="w-full h-full object-cover" 
                  alt={horse.name}
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-3xl md:text-5xl font-serif italic">{horse.name}</h2>
                  <div className={cn(
                    "px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest",
                    horse.status === 'Active' ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-gold/20 text-gold border border-gold/30"
                  )}>
                    {t(`status_${(horse.status || 'Active').toLowerCase()}`) || t('status_default')}
                  </div>
                </div>
                <p className="text-[10px] md:text-xs uppercase tracking-[0.2em] font-black text-cream/40">
                  {horse.breed} • {horse.coatColor || t('notSpecified')} • {horse.sex || '—'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 relative z-10">
             {/* Owner Badge Removed */}
          </div>
        </header>

        {/* Navigation Tabs */}
        <nav className="bg-white border-b border-olive/5 px-4 md:px-10 overflow-x-auto no-scrollbar shrink-0">
          <div ref={tabsRef} className="flex gap-4 md:gap-8 min-w-max">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                data-active={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "py-4 md:py-6 px-2 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] transition-all relative flex items-center gap-2 md:gap-3 whitespace-nowrap",
                  activeTab === tab.id ? "text-gold" : "text-olive/30 hover:text-olive/60"
                )}
              >
                <tab.icon className={cn("w-3.5 h-3.5 md:w-4 md:h-4", activeTab === tab.id && "scale-110")} />
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div 
                    layoutId="activeTabIndicatorDetail"
                    className="absolute bottom-0 left-0 right-0 h-1 bg-gold rounded-full"
                  />
                )}
              </button>
            ))}
          </div>
        </nav>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto custom-scrollbar bg-[#FCFBF8] p-6 md:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              {activeTab === 'overview' && (
                <HorseDetailOverview horse={horse} />
              )}

              {activeTab === 'health' && (
                <HorseDetailHealth horse={horse} />
              )}

              {activeTab === 'training' && (
                <HorseDetailTraining horse={horse} />
              )}

              {activeTab === 'feeding' && (
                <HorseDetailFeeding horse={horse} />
              )}

              {/* Other tabs can be similarly detailed or placeholders */}
              {!['overview', 'health', 'training', 'feeding'].includes(activeTab) && (
                <div className="py-20 text-center">
                   <div className="w-20 h-20 bg-olive/5 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Activity className="w-10 h-10 text-olive/20" />
                   </div>
                   <h3 className="text-2xl font-serif italic text-olive/40">{t(activeTab as any) || t('noData')}</h3>
                   <p className="text-[10px] uppercase font-black tracking-[0.2em] text-olive/20 mt-2">{t('noData')}</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="p-8 bg-white border-t border-olive/5 flex justify-end shrink-0">
          <button 
            onClick={onClose}
            className="px-10 py-5 rounded-[40px] bg-olive text-white text-[10px] font-black uppercase tracking-widest shadow-xl hover:bg-gold transition-all"
          >
            {t('backToDashboard') || 'Retour'}
          </button>
        </footer>
      </motion.div>
    </motion.div>
  );
};
