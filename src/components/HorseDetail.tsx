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
  ChevronLeft
} from 'lucide-react';
import { Horse } from '../types';
import { cn } from '../lib/utils';
import { HorseDetailOverview } from './horse/HorseDetailOverview';
import { HorseDetailHealth } from './horse/HorseDetailHealth';
import { HorseDetailTraining } from './horse/HorseDetailTraining';
import { HorseDetailFeeding } from './horse/HorseDetailFeeding';

interface HorseDetailProps {
  horse: Horse;
  onClose: () => void;
}

export const HorseDetail: React.FC<HorseDetailProps> = ({ horse, onClose }) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('overview');
  const tabsRef = React.useRef<HTMLDivElement>(null);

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
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-cream w-full max-w-6xl rounded-[40px] shadow-2xl border border-white/50 overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="bg-olive p-6 md:p-8 text-cream flex justify-between items-center shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div>
              <h3 className="text-xl md:text-2xl font-serif italic text-white uppercase tracking-widest">
                {horse.name}
              </h3>
              <p className="text-[10px] font-black uppercase text-cream/50 tracking-widest">
                {horse.breed} • {horse.level || '—'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-olive/10 bg-white/50 shrink-0">
          <div ref={tabsRef} className="flex overflow-x-auto no-scrollbar px-6 gap-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                data-active={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "py-4 flex items-center gap-2 border-b-2 transition-all text-[9px] font-black uppercase tracking-widest whitespace-nowrap",
                  activeTab === tab.id ? "border-gold text-gold" : "border-transparent text-olive/30 hover:text-olive/60"
                )}
              >
                <tab.icon className={cn("w-3.5 h-3.5 md:w-4 md:h-4", activeTab === tab.id && "scale-110")} />
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div layoutId="activeTabIndicator" className="w-1.5 h-1.5 rounded-full bg-gold" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              {activeTab === 'overview' && <HorseDetailOverview horse={horse} t={t} />}
              {activeTab === 'health' && <HorseDetailHealth horse={horse} t={t} />}
              {activeTab === 'training' && <HorseDetailTraining horse={horse} t={t} />}
              {activeTab === 'feeding' && <HorseDetailFeeding horse={horse} t={t} />}
              {activeTab === 'skills' && (
                <div className="text-center py-12 text-olive/30">
                  <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p className="text-sm">{t('comingSoon')}</p>
                </div>
              )}
              {activeTab === 'behavior' && (
                <div className="text-center py-12 text-olive/30">
                  <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p className="text-sm">{t('comingSoon')}</p>
                </div>
              )}
              {activeTab === 'history' && (
                <div className="text-center py-12 text-olive/30">
                  <History className="w-12 h-12 mx-auto mb-4 opacity-30" />
                  <p className="text-sm">{t('comingSoon')}</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
};
