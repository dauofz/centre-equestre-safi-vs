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
import { Horse } from '../types';
import { cn } from '../lib/utils';
import { TEMPERAMENT_TRAITS } from '../lib/constants';
import { HelpIcon } from './modals/shared';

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
    { id: 'overview', label: 'APERÇU', icon: Map },
    { id: 'health', label: t('health'), icon: Heart },
    { id: 'training', label: t('training'), icon: Activity },
    { id: 'feeding', label: t('feeding'), icon: Utensils },
    { id: 'skills', label: t('skills'), icon: BarChart3 },
    { id: 'behavior', label: t('behavior'), icon: MessageSquare },
    { id: 'history', label: t('history'), icon: History },
  ];

  const StarRating = ({ value }: { value: number }) => (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star 
          key={star} 
          className={cn("w-4 h-4", star <= value ? "fill-gold text-gold" : "text-olive/10")} 
        />
      ))}
    </div>
  );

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
                    {t(`status_${(horse.status || 'Active').toLowerCase()}`) || horse.status}
                  </div>
                </div>
                <p className="text-[10px] md:text-xs uppercase tracking-[0.2em] font-black text-cream/40">
                  {horse.breed} • {horse.coatColor || 'Robe à définir'} • {horse.sex || '—'}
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
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Left Column - Main Identity Cards */}
                  <div className="lg:col-span-2 space-y-8">
                    <div className="bg-white p-8 rounded-[40px] shadow-sm border border-olive/5">
                      <h4 className="text-xl font-serif italic text-olive mb-8 flex items-center gap-3">
                        <Info className="w-5 h-5 text-gold" />
                        {t('card_identity_title')}
                      </h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('birthDate')}</p>
                            <HelpIcon text="Date de naissance officielle figurant sur le livret d'accompagnement." />
                          </div>
                          <p className="font-bold text-olive">{horse.birthDate || '—'}</p>
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('sire')}</p>
                            <HelpIcon text="Identité du géniteur (Père)." />
                          </div>
                          <p className="font-bold text-olive">{horse.sire || '—'}</p>
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('dam')}</p>
                            <HelpIcon text="Identité de la lice (Mère)." />
                          </div>
                          <p className="font-bold text-olive">{horse.dam || '—'}</p>
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('usage')}</p>
                            <HelpIcon text="Activité principale assignée à cet équidé (Club, Concours, etc.)." />
                          </div>
                          <p className="font-bold text-olive">{horse.usage || '—'}</p>
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('microchip')}</p>
                            <HelpIcon text="Numéro de puce électronique à 15 chiffres." />
                          </div>
                          <p className="font-bold text-olive text-xs">{horse.microchip || '—'}</p>
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('passport')}</p>
                            <HelpIcon text="Numéro d'identification unique (UELN) ou numéro de passeport." />
                          </div>
                          <p className="font-bold text-olive text-xs">{horse.passportNumber || '—'}</p>
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('sex')}</p>
                            <HelpIcon text="Genre de l'équidé (Mâle, Femelle, Hongre)." />
                          </div>
                          <p className="font-bold text-olive">{horse.sex ? t(horse.sex.toLowerCase()) : '—'}</p>
                        </div>
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('coatColor')}</p>
                            <HelpIcon text="Couleur et particularités de la robe." />
                          </div>
                          <p className="font-bold text-olive">{horse.coatColor || '—'}</p>
                        </div>
                      </div>
                    </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="bg-gold/5 p-8 rounded-[40px] border border-gold/10">
                          <h5 className="text-[10px] font-black uppercase tracking-widest text-gold mb-6 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {t('health')}
                              <HelpIcon text="État de santé global basé sur le dernier bilan vétérinaire." />
                            </div>
                            <Activity className="w-4 h-4 opacity-30" />
                          </h5>
                          <p className="text-2xl font-serif italic text-olive uppercase">
                            {t(`status_${horse.healthStatus || 'healthy'}`)}
                          </p>
                          <p className="text-[9px] font-black uppercase text-olive/30 mt-2">
                            {t('lastCheck')}: {horse.lastCheck || '—'}
                          </p>
                        </div>
                        <div className="bg-olive/5 p-8 rounded-[40px] border border-olive/10">
                          <h5 className="text-[10px] font-black uppercase tracking-widest text-olive/40 mb-6 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {t('training')}
                              <HelpIcon text="Niveau de progression et intensité du travail récent." />
                            </div>
                            <TrendingUp className="w-4 h-4 opacity-30" />
                          </h5>
                          <p className="text-2xl font-serif italic text-olive">{horse.progress || 'Stable'}</p>
                          <p className="text-[9px] font-black uppercase text-olive/30 mt-2">
                            {horse.sessionsNum || 0} {t('sessionsNum')} • {horse.totalTime || '0h'}
                          </p>
                        </div>
                      </div>

                    {horse.notes && (
                      <div className="bg-white p-8 rounded-[40px] border border-olive/5 italic">
                        <div className="flex items-center justify-between mb-4">
                          <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('notes')}</p>
                          <HelpIcon text="Observations générales et particularités de cet équidé." />
                        </div>
                        <p className="text-sm text-olive/70 leading-relaxed">"{horse.notes}"</p>
                      </div>
                    )}
                  </div>

                  {/* Right Column - Status & Fast Glance */}
                  <div className="space-y-8">
                    <div className="bg-white p-8 rounded-[40px] border border-olive/5 shadow-sm space-y-6">
                      <h5 className="text-[10px] font-black uppercase tracking-widest text-gold flex items-center gap-2">
                        <HorseIcon className="w-4 h-4" />
                        {t('skills')}
                        <HelpIcon text="Évaluation des aptitudes techniques mise à jour périodiquement." />
                      </h5>
                      <div className="space-y-4">
                        {[
                          { label: t('dressage_skill'), value: horse.skillDressage, help: "Précision des figures et souplesse." },
                          { label: t('obstacle_skill'), value: horse.skillObstacle, help: "Force de saut et respect." },
                          { label: t('longe_skill'), value: horse.skillLonge, help: "Équilibre et obéissance en longe." },
                          { label: t('comportement_skill'), value: horse.skillComportement, help: "Facilité de manipulation et calme." },
                        ].map(skill => (
                          <div key={skill.label} className="flex justify-between items-center bg-olive/[0.02] p-4 rounded-2xl">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-black uppercase tracking-tight text-olive/60">{skill.label}</span>
                              <HelpIcon text={skill.help} />
                            </div>
                            <StarRating value={skill.value as number || 0} />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="bg-white p-8 rounded-[40px] border border-olive/5 shadow-sm">
                     <h5 className="text-[10px] font-black uppercase tracking-widest text-olive mb-6 flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-gold" />
                        {t('behavior')}
                        <HelpIcon text="Traits de caractère et observations comportementales." />
                      </h5>
              <div className="flex flex-wrap gap-2 mb-6">
                {(horse.temperamentTraits || []).map(trait => trait && (
                  <span key={trait} className="px-4 py-2 bg-gold/5 rounded-full text-[9px] font-black uppercase tracking-widest text-gold">
                    {t(`trait_${trait.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")}`) || trait}
                  </span>
                ))}
              </div>
                      {horse.criticalNotes && (
                        <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl">
                          <div className="text-[9px] font-black text-rose-500 uppercase tracking-widest mb-1 flex items-center justify-between">
                            <div className="flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3" />
                              {t('criticalAttention')}
                            </div>
                            <HelpIcon text="Informations de sécurité cruciales pour la manipulation de ce cheval." />
                          </div>
                          <p className="text-[11px] font-bold text-rose-900 leading-tight">
                            {horse.criticalNotes}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'health' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="bg-white p-8 rounded-[40px] border border-olive/5">
                      <h4 className="text-xl font-serif italic text-olive mb-6">{t('card_health_title')}</h4>
                      <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-6">
                           <div>
                              <div className="flex items-center justify-between mb-1">
                                <p className="text-[9px] uppercase font-black text-olive/30">{t('lastCheck')}</p>
                                <HelpIcon text="Dernière visite vétérinaire ou contrôle de santé effectué." />
                              </div>
                              <p className="font-bold text-olive">{horse.lastCheck || '—'}</p>
                           </div>
                           <div>
                              <div className="flex items-center justify-between mb-1">
                                <p className="text-[9px] uppercase font-black text-olive/30">{t('nextCheck')}</p>
                                <HelpIcon text="Date du prochain rappel de vaccin ou visite périodique." />
                              </div>
                              <p className="font-bold text-olive">{horse.nextCheck || '—'}</p>
                           </div>
                        </div>
                        <div>
                           <div className="flex items-center justify-between mb-1">
                             <p className="text-[9px] uppercase font-black text-olive/30">{t('allergies_treatments')}</p>
                             <HelpIcon text="Liste des intolérances alimentaires ou traitements médicamenteux en cours." />
                           </div>
                           <p className="text-sm font-medium text-olive/70">{horse.healthNotes || t('noData')}</p>
                        </div>
                      </div>
                   </div>
                   <div className="bg-rose-50/50 p-8 rounded-[40px] border border-rose-100 flex flex-col items-center justify-center text-center">
                      <AlertCircle className="w-12 h-12 text-rose-500/20 mb-4" />
                      <h5 className="text-sm font-bold text-olive mb-1">{t('eventLog')}</h5>
                      <p className="text-[10px] uppercase font-black text-olive/30 tracking-widest">{t('noData')}</p>
                   </div>
                </div>
              )}

              {activeTab === 'training' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className="bg-white p-8 rounded-[40px] border border-olive/5">
                      <h4 className="text-xl font-serif italic text-olive mb-6">{t('card_work_title')}</h4>
                      <div className="grid grid-cols-2 gap-6">
                         <div className="bg-olive/[0.02] p-6 rounded-[32px]">
                            <div className="flex items-center justify-between mb-1">
                              <p className="text-[9px] font-black text-olive/30 uppercase tracking-widest">{t('sessionsNum')}</p>
                              <HelpIcon text="Nombre total de séances de travail enregistrées." />
                            </div>
                            <p className="text-3xl font-serif italic text-olive">{horse.sessionsNum || 0}</p>
                         </div>
                         <div className="bg-olive/[0.02] p-6 rounded-[32px]">
                            <div className="flex items-center justify-between mb-1">
                              <p className="text-[9px] font-black text-olive/30 uppercase tracking-widest">{t('totalTime')}</p>
                              <HelpIcon text="Temps cumulé passé au travail ou en exercice." />
                            </div>
                            <p className="text-3xl font-serif italic text-olive">{horse.totalTime || '0h'}</p>
                         </div>
                      </div>
                   </div>
                   <div className="bg-olive/5 p-8 rounded-[40px] border border-olive/10">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-xl font-serif italic text-olive">{t('progressStatus')}</h4>
                        <HelpIcon text="Note globale sur la forme et l'évolution technique actuelle." />
                      </div>
                      <p className="text-2xl font-serif italic text-gold">{horse.progress || 'Stable'}</p>
                   </div>
                </div>
              )}

              {activeTab === 'feeding' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                   {[
                     { label: t('morning_ration'), value: horse.feedMorning, help: "Distribution du matin (souvent floconnés ou granulés)." },
                     { label: t('midday_ration'), value: horse.feedMidday, help: "Distribution du midi." },
                     { label: t('evening_ration'), value: horse.feedEvening, help: "Distribution du soir (ration principale avant la nuit)." },
                   ].map(ration => (
                     <div key={ration.label} className="bg-white p-8 rounded-[40px] border border-olive/5 flex flex-col h-full">
                        <div className="flex items-center justify-between mb-4">
                          <p className="text-[10px] font-black uppercase text-gold tracking-widest">{ration.label}</p>
                          <HelpIcon text={ration.help} />
                        </div>
                        <p className="text-lg font-bold text-olive">{ration.value || '—'}</p>
                        <Utensils className="w-6 h-6 text-olive/5 mt-auto self-end" />
                     </div>
                   ))}
                   <div className="md:col-span-3 bg-gold/5 p-8 rounded-[40px] border border-gold/10">
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-[10px] font-black uppercase text-gold tracking-widest">{t('supplements')}</p>
                        <HelpIcon text="Vitamines, minéraux ou compléments spécifiques ajoutés aux rations." />
                      </div>
                      <p className="text-sm font-bold text-olive">{horse.feedSupplements || '—'}</p>
                      {horse.feedNotes && (
                        <div className="mt-4 pt-4 border-t border-gold/10 italic">
                          <p className="text-sm text-olive/60 leading-relaxed">"{horse.feedNotes}"</p>
                        </div>
                      )}
                   </div>
                </div>
              )}

              {/* Other tabs can be similarly detailed or placeholders */}
              {!['overview', 'health', 'training', 'feeding'].includes(activeTab) && (
                <div className="py-20 text-center">
                   <div className="w-20 h-20 bg-olive/5 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Activity className="w-10 h-10 text-olive/20" />
                   </div>
                   <h3 className="text-2xl font-serif italic text-olive/40">{t(activeTab as any) || activeTab}</h3>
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
