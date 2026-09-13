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
  Calendar, 
  FileText, 
  History, 
  AlertCircle,
  X,
  ChevronLeft,
  Settings,
  ShieldCheck,
  User,
  Info,
  Archive,
  Trash2,
  QrCode,
  Sparkles,
  Loader2
} from 'lucide-react';
import { Horse } from '../../types';
import { HealthSection } from './horse/HealthSection';
import { TrainingSection } from './horse/TrainingSection';
import { FeedingSection } from './horse/FeedingSection';
import { HoofCareSection } from './horse/HoofCareSection';
import { SkillsSection } from './horse/SkillsSection';
import { HistorySection } from './horse/HistorySection';
import { BehaviorSection } from './horse/BehaviorSection';
import { HorseQRCode } from './horse/HorseQRCode';
import { summarizeHorseHealth } from '../../services/geminiService';
import { useHorseTracking } from '../../hooks/useHorseTracking';
import { cn } from '../../lib/utils';
import { Button } from '../ui/Button';

interface HorseProfileViewProps {
  horse: Horse;
  onClose: () => void;
  onEdit?: (horse: Horse) => void;
  onArchive?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export const HorseProfileView: React.FC<HorseProfileViewProps> = ({ 
  horse, onClose, onEdit, onArchive, onDelete
}) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('overview');
  const [showQR, setShowQR] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);

  const { 
    loading, healthRecords, hoofCare, feedingPlan, trainingSessions, skills, behaviorNotes,
    events, alerts, refresh 
  } = useHorseTracking(horse.id || horse.uid || null);

  const tabs = [
    { id: 'overview', label: t('overview'), icon: Map },
    { id: 'health', label: t('health'), icon: Heart },
    { id: 'training', label: t('training'), icon: Activity },
    { id: 'feeding', label: t('feeding'), icon: Utensils },
    { id: 'skills', label: t('skills'), icon: BarChart3 },
    { id: 'behavior', label: t('behavior'), icon: MessageSquare },
    { id: 'documents', label: t('documents'), icon: FileText },
    { id: 'history', label: t('history'), icon: History },
  ];

  const handleAiHealthSummary = async () => {
    setIsAiLoading(true);
    try {
      const summary = await summarizeHorseHealth(horse.name, healthRecords);
      setAiSummary(summary);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[10001] flex items-center justify-center bg-olive/90 backdrop-blur-md p-4 md:p-8" onClick={onClose}>
      <motion.div initial={{ opacity: 0, y: 20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.95 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-7xl h-full bg-[#FCFBF8] rounded-[48px] shadow-2xl overflow-hidden flex flex-col border border-white/20">
        
        <header className="bg-olive p-6 md:p-10 text-cream flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shrink-0 relative">
          <div className="flex items-center gap-8 relative z-10">
            <button onClick={onClose} className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl transition-all"><ChevronLeft className="w-6 h-6" /></button>
            <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-[32px] overflow-hidden border-2 border-gold/30 shadow-xl bg-white/10 shrink-0">
                <img src={horse.portraitUrl || `https://picsum.photos/seed/${horse.id}/200/200`} className="w-full h-full object-cover" alt={horse.name} />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-3xl md:text-5xl font-serif italic">{horse.name}</h2>
                  <div className={cn("px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest", horse.status === 'Active' ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-gold/20 text-gold border border-gold/30")}>{t(`status_${(horse.status || 'Active').toLowerCase()}`) || t('status_default')}</div>
                </div>
                <p className="text-[10px] md:text-xs uppercase tracking-[0.2em] font-black text-cream/40">{horse.breed} • {horse.coatColor || t('coatToDefine')}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 relative z-10">
            <button onClick={() => setShowQR(true)} className="flex items-center gap-2 px-5 py-3 bg-white/10 hover:bg-white/20 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-white/10 transition-all">
              <QrCode className="w-4 h-4 text-gold" /> {t('qrBox')}
            </button>
            <div className="flex items-center gap-2 bg-white/5 p-1.5 rounded-2xl border border-white/10">
              <button onClick={() => onEdit?.(horse)} className="p-3 bg-white/10 hover:bg-gold hover:text-white rounded-xl transition-all"><Settings className="w-5 h-5" /></button>
            </div>
          </div>
        </header>

        <nav className="bg-white border-b border-olive/5 px-4 md:px-10 overflow-x-auto no-scrollbar shrink-0">
          <div className="flex gap-4 md:gap-8 min-w-max">
            {tabs.map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={cn("py-4 md:py-6 px-2 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] transition-all relative flex items-center gap-2 md:gap-3 whitespace-nowrap", activeTab === tab.id ? "text-gold" : "text-olive/30 hover:text-olive/60")}>
                <tab.icon className={cn("w-3.5 h-3.5 md:w-4 md:h-4", activeTab === tab.id && "scale-110")} />
                {tab.label}
                {activeTab === tab.id && <motion.div layoutId="activeTabIndicator" className="absolute bottom-0 left-0 right-0 h-1 bg-gold rounded-full" />}
              </button>
            ))}
          </div>
        </nav>

        <main className="flex-1 overflow-y-auto custom-scrollbar bg-[#FCFBF8]">
          <AnimatePresence mode="wait">
            <motion.div key={activeTab} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-6 md:p-10">
              {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-8">
                    {/* AI Health Alert/Summary Widget */}
                    <div className="bg-gradient-to-br from-gold/10 to-gold/5 p-8 rounded-[40px] border border-gold/20 shadow-sm relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                        <Sparkles className="w-24 h-24 text-gold" />
                      </div>
                      <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="text-[10px] font-black uppercase tracking-widest text-gold flex items-center gap-2">
                            <Sparkles className="w-4 h-4" /> {t('aiHealthAnalysis')}
                          </h4>
                          {!aiSummary && (
                            <Button onClick={handleAiHealthSummary} disabled={isAiLoading} size="sm" className="bg-gold text-olive h-8 px-4 text-[9px]">
                              {isAiLoading ? <Loader2 className="w-3 h-3 animate-spin mr-2" /> : <Activity className="w-3 h-3 mr-2" />}
                              {t('generateReport')}
                            </Button>
                          )}
                        </div>
                        {aiSummary ? (
                          <div className="space-y-4">
                            <p className="text-sm text-olive/80 font-medium leading-relaxed italic">"{aiSummary}"</p>
                            <button onClick={handleAiHealthSummary} className="text-[9px] font-black uppercase text-gold/60 hover:text-gold transition-colors">{t('refreshAnalysis')}</button>
                          </div>
                        ) : (
                          <p className="text-sm text-olive/40 italic">{t('clickForHealthAnalysis', { name: horse.name })}</p>
                        )}
                      </div>
                    </div>

                    <div className="bg-white p-8 rounded-[40px] shadow-sm border border-olive/5">
                      <div className="flex items-center gap-4 mb-8">
                        <div className="w-10 h-10 bg-gold/5 rounded-2xl flex items-center justify-center"><Info className="w-5 h-5 text-gold" /></div>
                        <h4 className="text-xl font-serif italic text-olive">{t('identity')}</h4>
                      </div>
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                        <div className="space-y-1"><p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('sire')}</p><p className="font-bold text-olive">{horse.sire || '—'}</p></div>
                        <div className="space-y-1"><p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('dam')}</p><p className="font-bold text-olive">{horse.dam || '—'}</p></div>
                        <div className="space-y-1"><p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('microchip')}</p><p className="font-bold text-olive text-xs">{horse.microchip || '—'}</p></div>
                        <div className="space-y-1"><p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('passport')}</p><p className="font-bold text-olive text-xs">{horse.passportNumber || '—'}</p></div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-8">
                    <div className="bg-white p-6 rounded-[32px] border border-olive/5 shadow-sm">
                      <h5 className="text-[10px] font-black uppercase tracking-widest text-olive mb-4 flex items-center gap-2"><AlertCircle className="w-4 h-4 text-gold" />{t('alerts')}</h5>
                      <div className="space-y-3">
                        {alerts.length > 0 ? alerts.map(alert => (
                          <div key={alert.id} className="p-3 bg-gold/5 rounded-xl border border-gold/10">
                            <p className="text-[10px] font-bold text-olive">{alert.title}</p>
                            <p className="text-[9px] text-olive/40 mt-1">{alert.description}</p>
                          </div>
                        )) : <p className="text-[9px] text-olive/30 italic text-center py-4">{t('noAlerts')}</p>}
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {activeTab === 'health' && <HealthSection horseId={horse.id || horse.uid || ''} records={healthRecords} onAddRecord={() => {}} />}
              {activeTab === 'training' && <TrainingSection horseId={horse.id || horse.uid || ''} sessions={trainingSessions} onAddSession={() => {}} />}
              {activeTab === 'feeding' && <FeedingSection horseId={horse.id || horse.uid || ''} feedingPlan={feedingPlan} onSave={async (data) => {}} />}
              {activeTab === 'skills' && <SkillsSection horseId={horse.id || horse.uid || ''} assessments={skills ? [skills] : []} onAddAssessment={() => {}} />}
              {activeTab === 'history' && <HistorySection horseId={horse.id || horse.uid || ''} events={events} />}
            </motion.div>
          </AnimatePresence>
        </main>
      </motion.div>

      <AnimatePresence>
        {showQR && (
          <div className="fixed inset-0 z-[10002] flex items-center justify-center p-4 bg-ink/60 backdrop-blur-md" onClick={() => setShowQR(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} onClick={e => e.stopPropagation()}>
              <HorseQRCode horse={horse} onClose={() => setShowQR(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
