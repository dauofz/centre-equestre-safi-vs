import React, { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { MotionLazy } from '../ui/MotionLazy';
import { Icon } from '../ui/Icon';
import { Button } from '../ui/Button';
import { LayoutDashboard, Download, ArrowRightCircle, Bell, DollarSign, Calendar, Users, Activity, Package } from 'lucide-react';
import { ModuleControls } from '../ui/ModuleControls';
import {
  DndContext,
  closestCorners,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from '../ui/DnDKit';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '../ui/DnDKit';
import { restrictToWindowEdges } from '../ui/DnDKit';
import { cn, exportToCSV } from '../../lib/utils';
import { runFullSeeder } from '../../seeders/fullSeeder';

import { useNotifications } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';

import { SortableKPI } from './shared/SortableKPI';
import { SortableAlert } from './dashboard/SortableAlert';
import { SectionLayout } from './dashboard/SectionLayout';


const AnalyticsChartLazy = lazy(() => import('./dashboard/AnalyticsChart').then(m => ({ default: m.AnalyticsChart })));

export const DashboardModule: React.FC<any> = ({
  roleKPIs, revenueData, criticalAlerts, filteredMembers, 
  onEditMember, onNavigate, onSeedSuccess, 
  kpiOrder, setKpiOrder, alertOrder, setAlertOrder
}) => {
  const { t } = useTranslation();
  const { member, permissions, isAdmin } = useAuth();
  const { showConfirm, showNotification, showAlert } = useNotifications();
  const [isSeeding, setIsSeeding] = React.useState(false);
  const [analyticsView, setAnalyticsView] = React.useState<'finance' | 'activity' | 'riders' | 'horses' | 'stocks' | 'exploitation'>('finance');
  const [alertFilter, setAlertFilter] = React.useState<'all' | 'horses' | 'finance' | 'stock'>('all');
  const [kpiCols, setKpiCols] = React.useState(4);
  const [alertCols, setAlertCols] = React.useState(2);
  const [shouldWipeOnSeed, setShouldWipeOnSeed] = React.useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const orderedKPIs = React.useMemo(() => {
    const availableKPIs = isAdmin 
      ? roleKPIs 
      : roleKPIs.filter((k: any) => permissions.dashboards.includes(k.id));

    if (!kpiOrder || kpiOrder.length === 0) return availableKPIs;
    return [...availableKPIs].sort((a, b) => {
      const idxA = kpiOrder.indexOf(a.id);
      const idxB = kpiOrder.indexOf(b.id);
      if (idxA === -1 && idxB === -1) return 0;
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });
  }, [roleKPIs, kpiOrder, permissions.dashboards, isAdmin]);

  const filteredAlerts = React.useMemo(() => {
    const base = alertFilter === 'all' ? criticalAlerts : criticalAlerts.filter((a: any) => a.category === alertFilter);
    const permittedBase = isAdmin 
      ? base 
      : base.filter((a: any) => permissions.dashboards.includes(a.category + 'Alerts') || permissions.dashboards.includes(a.category));

    if (!alertOrder || alertOrder.length === 0) return permittedBase;
    return [...permittedBase].sort((a, b) => {
      const idxA = alertOrder.indexOf(a.id);
      const idxB = alertOrder.indexOf(b.id);
      if (idxA === -1 && idxB === -1) return 0;
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });
  }, [criticalAlerts, alertFilter, alertOrder, permissions.dashboards, isAdmin]);

  const handleDragEndKPI = (event: any) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = orderedKPIs.findIndex((item: any) => item.id === active.id);
      const newIndex = orderedKPIs.findIndex((item: any) => item.id === over.id);
      const newOrder = arrayMove(orderedKPIs.map((k: any) => k.id), oldIndex, newIndex);
      setKpiOrder(newOrder);
    }
  };

  const handleDragEndAlert = (event: any) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = filteredAlerts.findIndex((item: any) => item.id === active.id);
      const newIndex = filteredAlerts.findIndex((item: any) => item.id === over.id);
      const newOrder = arrayMove(filteredAlerts.map((a: any) => a.id), oldIndex, newIndex);
      setAlertOrder(newOrder);
    }
  };

  const handleSeed = async () => {
    const msgTitle = t('dashboard.seedTitle');
    const msg = shouldWipeOnSeed 
      ? t('dashboard.seedWarning')
      : t('dashboard.seedAdd');
    
    showConfirm({
      title: msgTitle,
      message: msg,
      onConfirm: async () => {
        setIsSeeding(true);
        try {
          await runFullSeeder(shouldWipeOnSeed, member?.roles || []);
          onSeedSuccess?.();
          showNotification({ message: t('dashboard.seedSuccess'), type: 'success' });
        } catch (e: any) {
          showAlert({ title: t('dashboard.seedError'), message: e.message || t('dashboard.seedFailed'), type: 'error' });
        } finally {
          setIsSeeding(false);
        }
      }
    });
  };

  return (
    <MotionLazy component="motion.div" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-10 md:gap-16 pb-20 relative">
      <ModuleControls 
        title={t('dashboard.strategicBoard')}
        viewMode="grid"
        setViewMode={() => {}}
        search=""
        setSearch={() => {}}
        sortBy=""
        setSortBy={() => {}}
        sortOptions={[]}
        placeholder={t('dashboard.searchCockpit') || 'Rechercher un module, action ou raccourci...'}
      />
      
      <MotionLazy component="AnimatePresence">
        {isSeeding && (
          <MotionLazy component="div"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[99999] flex items-center justify-center p-6 bg-stone-900/60 backdrop-blur-md"
          >
            <MotionLazy component="div"
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="bg-white rounded-[40px] p-10 md:p-14 shadow-[0_30px_100px_rgba(0,0,0,0.2)] border border-stone-100 max-w-xl w-full relative z-10 flex flex-col items-center text-center gap-10 overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1.5 bg-stone-50">
                <MotionLazy component="div" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 15, ease: "easeInOut" }} className="h-full bg-gold shadow-[0_0_15px_rgba(197,160,89,0.5)]" />
              </div>
              <div className="w-24 h-24 rounded-[32px] bg-stone-900 flex items-center justify-center relative overflow-hidden group shadow-2xl">
                <Icon name="Loader2" className="w-10 h-10 text-white animate-spin relative z-10" />
                <div className="absolute inset-0 bg-gold/20 animate-pulse" />
              </div>
              <div className="space-y-4">
                <h3 className="text-4xl font-serif italic text-stone-900">{t('dashboard.generatingIntelligence')}</h3>
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-gold pl-2">{t('dashboard.ecosystemInit')}</p>
              </div>
            </MotionLazy>
          </MotionLazy>
        )}
      </MotionLazy>

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
           <p className="text-[10px] uppercase font-black tracking-widest text-stone-300">{t('dashboard.kpiReorderable')}</p>
           <div className="flex items-center gap-3">
              <span className="text-[9px] font-black uppercase text-stone-400">{t('dashboard.columns')}</span>
              <div className="flex bg-stone-50 p-1 rounded-xl">
                 {[2, 3, 4].map(cols => (
                   <button key={cols} onClick={() => setKpiCols(cols)} className={cn("w-8 h-8 rounded-lg flex items-center justify-center transition-all text-[10px] font-bold", kpiCols === cols ? "bg-white text-olive shadow-sm" : "text-stone-300 hover:text-stone-500")}>
                     {cols}
                   </button>
                 ))}
              </div>
           </div>
        </div>
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEndKPI} modifiers={[restrictToWindowEdges]}>
          <SortableContext items={orderedKPIs.map((k: any) => k.id)} strategy={rectSortingStrategy}>
            <div className={cn(
              "grid gap-6 transition-all duration-500",
              kpiCols === 2 ? "grid-cols-1 sm:grid-cols-2" : kpiCols === 3 ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
            )}>
              {orderedKPIs.map((kpi: any) => (
                <SortableKPI key={kpi.id} kpi={kpi} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>

      <SectionLayout 
        title={t('dashboard.analysisCenter')} 
        subtitle={t('dashboard.strategicPilot')} 
        icon={LayoutDashboard}
        sideContent={
          <div className="flex flex-col h-full justify-between gap-10">
            <div className="space-y-6">
              <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">{t('dashboard.keyIndicators')}</h5>
              <div className="space-y-8">
                {[
                  { label: t('dashboard.revenue'), value: (revenueData || []).reduce((s:number, d:any)=>s+d.revenue, 0), color: 'olive' },
                  { label: t('dashboard.globalExpenses'), value: (revenueData || []).reduce((s:number, d:any)=>s+d.expenses, 0), color: 'rose-500' },
                  { label: t('dashboard.operatingResult'), value: ((revenueData || []).reduce((s:number, d:any)=>s+d.revenue, 0) - (revenueData || []).reduce((s:number, d:any)=>s+d.expenses, 0)), color: 'emerald-600' }
                ].map((item, i) => (
                  <div key={i} className={cn("flex flex-col border-l-2 pl-5", `border-${item.color}/10`)}>
                    <span className="text-[9px] font-black text-stone-300 uppercase">{item.label}</span>
                    <span className={cn("text-xl font-bold", `text-${item.color}`)}>{item.value.toLocaleString()} DH</span>
                  </div>
                ))}
              </div>
            </div>
            <Button variant="ghost" onClick={() => exportToCSV(revenueData || [], 'analytics_centre')} className="w-full border-stone-200 text-[9px] font-black uppercase tracking-widest py-4">
              <Download className="w-4 h-4 mr-2" /> {t('dashboard.exportReport')}
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-10 w-full h-full">
          <div className="flex flex-wrap gap-6 items-center justify-between w-full">
            <div className="flex bg-stone-100 p-1.5 rounded-[24px] border border-stone-200 shadow-inner overflow-x-auto max-w-full no-scrollbar">
              {[
                { id: 'finance', label: t('dashboard.finances'), icon: DollarSign },
                { id: 'activity', label: t('dashboard.activity'), icon: Calendar },
                { id: 'riders', label: t('dashboard.riders'), icon: Users },
                { id: 'horses', label: t('dashboard.cavalry'), icon: Activity },
                { id: 'stocks', label: t('dashboard.stocks'), icon: Package },
                { id: 'exploitation', label: t('dashboard.operations'), icon: Activity }
              ].map(v => (
                <button 
                  key={v.id} 
                  onClick={() => setAnalyticsView(v.id as any)} 
                  className={cn(
                    "px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 whitespace-nowrap", 
                    analyticsView === v.id ? "bg-white text-olive shadow-lg scale-[1.02]" : "text-stone-400 hover:text-stone-600 hover:bg-stone-50/50"
                  )}
                >
                  <v.icon className={cn("w-4 h-4", analyticsView === v.id ? "text-gold" : "text-stone-300")} /> {v.label}
                </button>
              ))}
            </div>
            <button onClick={() => onNavigate('analytics')} className="text-[10px] font-black uppercase tracking-widest text-olive hover:text-gold transition-colors flex items-center gap-2 group whitespace-nowrap">
              {t('dashboard.goToFullCockpit')} <ArrowRightCircle className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
          
          <div className="h-[550px] w-full relative min-w-0">
            <Suspense fallback={<div className="text-center py-8">Chargement du graphique...</div>}>
              <AnalyticsChartLazy data={revenueData} view={analyticsView} />
            </Suspense>
          </div>
        </div>
      </SectionLayout>

      {/* 3. CENTRE D'ALERTE DYNAMIQUE */}
      <div className="flex flex-col gap-8">
        <div className="flex items-center justify-between">
           <div className="flex items-center gap-4">
              <h4 className="text-3xl font-serif italic text-olive">{t('dashboard.requiredActions')}</h4>
              <span className="px-3 py-1 rounded-full bg-rose-50 text-rose-600 text-[10px] font-black uppercase tracking-widest">{criticalAlerts.length} {t('dashboard.priorities')}</span>
           </div>
           <div className="flex items-center gap-6">
              <div className="flex bg-stone-100 p-1 rounded-2xl">
                 {[
                   { id: 'all', label: t('dashboard.all') },
                   { id: 'finance', label: t('dashboard.financeFilter') },
                   { id: 'stock', label: t('dashboard.stocks') },
                   { id: 'horses', label: t('dashboard.cavalry') }
                 ].map(f => (
                   <button key={f.id} onClick={() => setAlertFilter(f.id as any)} className={cn("px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all", alertFilter === f.id ? "bg-white text-olive shadow-sm" : "text-stone-300 hover:text-stone-500")}>
                     {f.label}
                   </button>
                 ))}
              </div>
              <div className="flex bg-stone-50 p-1 rounded-xl">
                 {[2, 3].map(cols => (
                   <button key={cols} onClick={() => setAlertCols(cols)} className={cn("w-8 h-8 rounded-lg flex items-center justify-center transition-all text-[10px] font-bold", alertCols === cols ? "bg-white text-olive shadow-sm" : "text-stone-300 hover:text-stone-500")}>
                     {cols}
                   </button>
                 ))}
              </div>
           </div>
        </div>

        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEndAlert} modifiers={[restrictToWindowEdges]}>
          <SortableContext items={filteredAlerts.map((a: any) => a.id)} strategy={rectSortingStrategy}>
            <div className={cn(
              "grid gap-6",
              alertCols === 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
            )}>
              {filteredAlerts.map((alert: any) => (
                <SortableAlert key={alert.id} alert={alert} onEdit={onEditMember} members={filteredMembers} />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        {filteredAlerts.length === 0 && (
          <div className="py-20 text-center bg-stone-50 rounded-[48px] border border-dashed border-stone-100 space-y-4">
             <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
                <Bell className="w-8 h-8 text-emerald-500" />
             </div>
             <div>
                <p className="text-xl font-serif italic text-olive">{t('dashboard.underControl')}</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-stone-300">{t('dashboard.noCriticalAlerts')}</p>
             </div>
          </div>
        )}
      </div>
    </MotionLazy>
  );
};
