import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  Users, 
  AlertTriangle, 
  DollarSign, 
  Package, 
  Calendar, 
  ChevronRight, 
  Download, 
  Bell, 
  CheckCircle2, 
  Activity, 
  FileText, 
  ShieldAlert, 
  ArrowUpRight,
  ArrowDownRight,
  Search,
  Database,
  Upload,
  Mail,
  MessageCircle,
  ArrowRightCircle,
  Stethoscope,
  Edit,
  LayoutDashboard,
  Filter,
  BarChart3,
  Clock,
  Trophy as HorseIcon,
  Loader2,
  GripVertical
} from 'lucide-react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Bar,
  ComposedChart,
  Line,
  Legend,
  Area
} from 'recharts';
import {
  DndContext, 
  closestCenter,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { restrictToWindowEdges } from '@dnd-kit/modifiers';

import { Button } from '../ui/Button';
import { ModuleControls } from '../ui/ModuleControls';
import { cn, exportToCSV } from '../../lib/utils';
import { useResponsive } from '../../hooks/useResponsive';
import { runFullSeeder } from '../../seeders/fullSeeder';
import { useNotifications } from '../../context/NotificationContext';

import { useAuth } from '../../context/AuthContext';

// --- Sortable Components ---

const SortableKPI: React.FC<{ kpi: any }> = ({ kpi }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: kpi.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
    opacity: isDragging ? 0.3 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="relative group cursor-grab active:cursor-grabbing">
      <div className="absolute top-4 right-4 p-2 opacity-0 group-hover:opacity-100 transition-opacity text-stone-300 hover:text-olive z-10">
        <GripVertical className="w-4 h-4" />
      </div>
      <KPICard kpi={kpi} />
    </div>
  );
};

const SortableAlert: React.FC<{ alert: any, onEdit: any, members: any[] }> = ({ alert, onEdit, members }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: alert.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
    opacity: isDragging ? 0.3 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="relative group cursor-grab active:cursor-grabbing">
      <div className="absolute top-4 right-4 p-2 opacity-0 group-hover:opacity-100 transition-opacity text-stone-300 hover:text-olive z-10">
        <GripVertical className="w-4 h-4" />
      </div>
      <AlertItem alert={alert} onEdit={onEdit} members={members} />
    </div>
  );
};

// --- UI Components ---

const KPICard: React.FC<{ kpi: any }> = ({ kpi }) => (
  <div className="bg-white border border-stone-100 p-8 rounded-[32px] shadow-sm hover:shadow-md transition-all group flex flex-col gap-5 h-full">
    <div className="flex justify-between items-start">
      <div className="w-14 h-14 rounded-2xl bg-stone-50 flex items-center justify-center text-stone-400 group-hover:bg-olive group-hover:text-cream transition-all duration-500">
        <kpi.icon className="w-7 h-7" />
      </div>
      <div className={cn(
        "px-3 py-1 rounded-full text-[10px] font-black tracking-wider flex items-center gap-1.5",
        kpi.trend === 'up' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
      )}>
        {kpi.trend === 'up' ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
        {kpi.change}
      </div>
    </div>
    <div>
      <p className="text-stone-400 text-[10px] uppercase font-black tracking-[0.2em] mb-1">{kpi.title}</p>
      <h3 className="text-3xl font-serif italic text-olive">{kpi.value}</h3>
    </div>
  </div>
);

const AlertItem: React.FC<{ alert: any, onEdit: any, members: any[] }> = ({ alert, onEdit, members }) => (
  <div className={cn("flex flex-col p-8 rounded-[32px] bg-white border transition-all hover:shadow-xl group min-h-[200px] h-full", alert.severity === 'critical' ? "border-rose-100 bg-rose-50/5" : "border-stone-100")}>
    <div className="flex justify-between items-center mb-6">
       <span className="text-[9px] uppercase font-black tracking-[0.2em] text-stone-400 flex items-center gap-2">
          <Clock className="w-3.5 h-3.5" /> {alert.date}
       </span>
       {alert.severity === 'critical' && <span className="px-2.5 py-1 rounded-full bg-rose-600 text-white text-[7px] font-black uppercase">Urgent</span>}
    </div>
    <div className="flex-1 space-y-2 mb-8">
       <div className="flex justify-between items-start gap-4">
          <h6 className="text-sm font-bold text-olive line-clamp-2">{alert.label.split(' - ')[0]}</h6>
          {alert.amount && <span className="text-sm font-black text-rose-600 whitespace-nowrap">{alert.amount.toLocaleString()} DH</span>}
       </div>
       <p className="text-xs text-stone-400 leading-relaxed italic">{alert.label.split(' - ')[1] || alert.label}</p>
    </div>
    <div className="flex items-center gap-2 pt-6 border-t border-stone-50 mt-auto">
       <button onClick={(e) => { e.stopPropagation(); window.open(`https://wa.me/${alert.memberPhone?.replace(/\+/g, '')}`, '_blank'); }} className="flex-1 py-3.5 rounded-2xl bg-emerald-600 text-white text-[9px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20">
          <MessageCircle className="w-4 h-4" /> WhatsApp
       </button>
       <button onClick={(e) => { e.stopPropagation(); if (alert.memberEmail) window.location.href=`mailto:${alert.memberEmail}`; }} className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center border border-blue-100" title="Email"><Mail className="w-4 h-4" /></button>
       <button onClick={(e) => { e.stopPropagation(); const m = members.find((member: any) => member.uid === alert.memberId); if(m) onEdit(m); }} className="w-12 h-12 rounded-2xl bg-stone-50 text-stone-400 hover:bg-gold hover:text-white transition-all flex items-center justify-center border border-stone-100" title="Éditer"><Edit className="w-4 h-4" /></button>
    </div>
  </div>
);

const SectionLayout: React.FC<{ title: string, subtitle?: string, icon: any, children: React.ReactNode, sideContent?: React.ReactNode }> = ({ title, subtitle, icon: Icon, children, sideContent }) => (
  <div className="bg-white border border-stone-100 rounded-[48px] shadow-sm flex flex-col xl:flex-row min-h-[450px] overflow-hidden">
    <div className="flex-1 p-6 md:p-10 flex flex-col gap-8 overflow-visible">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-stone-50 flex items-center justify-center text-stone-400">
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <h4 className="text-3xl font-serif italic text-olive">{title}</h4>
          {subtitle && <p className="text-[10px] uppercase font-black tracking-widest text-stone-300 mt-1">{subtitle}</p>}
        </div>
      </div>
      <div className="flex-1 overflow-visible">
        {children}
      </div>
    </div>
    {sideContent && (
      <div className="xl:w-[350px] bg-stone-50 border-l border-stone-100 p-8 md:p-10 flex flex-col gap-8 shadow-inner">
        {sideContent}
      </div>
    )}
  </div>
);

export const DashboardModule: React.FC<any> = ({
  roleKPIs, revenueData, criticalAlerts, filteredMembers, searchMember, setSearchMember,
  onEditMember, onNavigate, onFullExport, onFullImport, onSeedSuccess, onRecoveryAction,
  alertCols, setAlertCols, shouldWipeOnSeed, setShouldWipeOnSeed,
  kpiOrder, setKpiOrder, alertOrder, setAlertOrder
}) => {
  const { t } = useTranslation();
  const { member, permissions, isAdmin } = useAuth();
  const { showConfirm, showNotification, showAlert } = useNotifications();
  const fullImportRef = React.useRef<HTMLInputElement>(null);
  const [isSeeding, setIsSeeding] = React.useState(false);
  const [analyticsView, setAnalyticsView] = React.useState<'finance' | 'activity' | 'riders' | 'horses' | 'stocks' | 'exploitation'>('finance');
  const [alertFilter, setAlertFilter] = React.useState<'all' | 'horses' | 'finance' | 'stock'>('all');
  const [kpiCols, setKpiCols] = React.useState(4);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // --- Filter and Order KPIs ---
  const orderedKPIs = React.useMemo(() => {
    // Phase 3: Filter by permissions
    const availableKPIs = isAdmin 
      ? roleKPIs 
      : roleKPIs.filter((k: any) => permissions.dashboards.includes(k.id));

    if (!kpiOrder || kpiOrder.length === 0) return availableKPIs;
    const sorted = [...availableKPIs].sort((a, b) => {
      const idxA = kpiOrder.indexOf(a.id);
      const idxB = kpiOrder.indexOf(b.id);
      if (idxA === -1 && idxB === -1) return 0;
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });
    return sorted;
  }, [roleKPIs, kpiOrder, permissions.dashboards, isAdmin]);

  const filteredAlerts = React.useMemo(() => {
    // Phase 3: Filter by permissions
    const base = alertFilter === 'all' ? criticalAlerts : criticalAlerts.filter((a: any) => a.category === alertFilter);
    const permittedBase = isAdmin 
      ? base 
      : base.filter((a: any) => permissions.dashboards.includes(a.category + 'Alerts') || permissions.dashboards.includes(a.category));

    const sortedBase = [...permittedBase].sort((a: any, b: any) => a.priority - b.priority);
    
    if (!alertOrder || alertOrder.length === 0) return sortedBase;
    
    return sortedBase.sort((a, b) => {
      const idxA = alertOrder.indexOf(a.id);
      const idxB = alertOrder.indexOf(b.id);
      if (idxA === -1 && idxB === -1) return 0;
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });
  }, [criticalAlerts, alertFilter, alertOrder, permissions.dashboards, isAdmin]);

  const activeMembersCount = React.useMemo(() => filteredMembers.filter((m: any) => m.status === 'active').length, [filteredMembers]);
  const pendingMembersCount = React.useMemo(() => filteredMembers.filter((m: any) => m.status === 'pending').length, [filteredMembers]);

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
    const msg = shouldWipeOnSeed 
      ? "Attention : Cela va générer des données massives. Les données existantes seront TOTALEMENT SUPPRIMÉES. Continuer ?"
      : "Cela va générer des données additionnelles. Les données existantes seront CONSERVÉES. Continuer ?";
    
    showConfirm({
      title: 'Simulation de données',
      message: msg,
      onConfirm: async () => {
        setIsSeeding(true);
        try {
          await runFullSeeder(shouldWipeOnSeed, member?.roles || []);
          onSeedSuccess?.();
          showNotification({ message: 'Données simulées avec succès', type: 'success' });
        } catch (e: any) {
          showAlert({ title: 'Erreur de simulation', message: e.message || 'Échec de la simulation', type: 'error' });
        } finally {
          setIsSeeding(false);
        }
      }
    });
  };

  const renderAnalyticsChart = () => {
    return null;
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-10 md:gap-16 pb-20 relative">
      <ModuleControls 
        title="Tableau de Bord Stratégique"
        viewMode="grid"
        setViewMode={() => {}}
        search=""
        setSearch={() => {}}
        sortBy=""
        setSortBy={() => {}}
        sortOptions={[]}
        placeholder="Rechercher sur le cockpit..."
      />
      
      <AnimatePresence>
        {isSeeding && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[99999] flex items-center justify-center p-6 bg-stone-900/60 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="bg-white rounded-[40px] p-10 md:p-14 shadow-[0_30px_100px_rgba(0,0,0,0.2)] border border-stone-100 max-w-xl w-full relative z-10 flex flex-col items-center text-center gap-10 overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1.5 bg-stone-50">
                <motion.div 
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 15, ease: "easeInOut" }}
                  className="h-full bg-gold shadow-[0_0_15px_rgba(197,160,89,0.5)]"
                />
              </div>

              <div className="w-24 h-24 rounded-[32px] bg-stone-900 flex items-center justify-center relative overflow-hidden group shadow-2xl">
                <Loader2 className="w-10 h-10 text-white animate-spin relative z-10" />
                <div className="absolute inset-0 bg-gold/20 animate-pulse" />
              </div>
              
              <div className="space-y-4">
                <h3 className="text-4xl font-serif italic text-stone-900">Génération Intelligence</h3>
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-gold pl-2">Initialisation de l'écosystème Premium</p>
              </div>

              <div className="p-8 bg-stone-50 rounded-[32px] border border-stone-100 w-full">
                 <p className="text-sm text-stone-600 leading-relaxed font-medium italic">
                    "Nous construisons votre cockpit analytique de démonstration. Cette opération synchronise les flux financiers, le planning et la santé de la cavalerie pour une expérience cockpit complète."
                 </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-gold animate-bounce" />
                  <span className="w-2 h-2 rounded-full bg-gold animate-bounce [animation-delay:0.2s]" />
                  <span className="w-2 h-2 rounded-full bg-gold animate-bounce [animation-delay:0.4s]" />
                </div>
                <span className="text-[9px] font-black uppercase tracking-widest text-stone-400">Synchronisation des données Analytics</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
           <p className="text-[10px] uppercase font-black tracking-widest text-stone-300">Indicateurs de performance réorganisables</p>
           <div className="flex items-center gap-3">
              <span className="text-[9px] font-black uppercase text-stone-400">Colonnes :</span>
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

      {/* 2. CENTRE ANALYTIQUE MULTI-VUES */}
      <SectionLayout 
        title="Centre d'Analyse" 
        subtitle="Pilotage stratégique multi-domaines" 
        icon={LayoutDashboard}
        sideContent={
          <div className="flex flex-col h-full justify-between gap-10">
            <div className="space-y-6">
              <h5 className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">Indicateurs clés</h5>
              <div className="space-y-8">
                <div className="flex flex-col border-l-2 border-olive/10 pl-5">
                  <span className="text-[9px] font-black text-stone-300 uppercase">Chiffre d’affaires</span>
                  <span className="text-xl font-bold text-olive">{(revenueData || []).reduce((s:number, d:any)=>s+d.revenue, 0).toLocaleString()} DH</span>
                </div>
                <div className="flex flex-col border-l-2 border-rose-100 pl-5">
                  <span className="text-[9px] font-black text-stone-300 uppercase">Dépenses globales</span>
                  <span className="text-xl font-bold text-rose-500">{(revenueData || []).reduce((s:number, d:any)=>s+d.expenses, 0).toLocaleString()} DH</span>
                </div>
                <div className="flex flex-col border-l-2 border-emerald-100 pl-5">
                  <span className="text-[9px] font-black text-stone-300 uppercase">Résultat opérationnel</span>
                  <span className="text-xl font-bold text-emerald-600">{((revenueData || []).reduce((s:number, d:any)=>s+d.revenue, 0) - (revenueData || []).reduce((s:number, d:any)=>s+d.expenses, 0)).toLocaleString()} DH</span>
                </div>
                <div className="flex flex-col border-l-2 border-blue-100 pl-5">
                  <span className="text-[9px] font-black text-stone-300 uppercase">Volume d'Activité</span>
                  <span className="text-xl font-bold text-blue-600">{(revenueData || []).reduce((s:number, d:any)=>s+d.volume, 0).toLocaleString()} Séances</span>
                </div>
              </div>
            </div>
            <Button variant="ghost" onClick={() => exportToCSV(revenueData || [], 'analytics_centre')} className="w-full border-stone-200 text-[9px] font-black uppercase tracking-widest py-4">
              <Download className="w-4 h-4 mr-2" /> Exporter le rapport
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-10 w-full h-full">
          <div className="flex flex-wrap gap-6 items-center justify-between w-full">
            <div className="flex bg-stone-100 p-1.5 rounded-[24px] border border-stone-200 shadow-inner overflow-x-auto max-w-full no-scrollbar">
              {[
                { id: 'finance', label: 'Finances', icon: DollarSign },
                { id: 'activity', label: 'Activité', icon: Calendar },
                { id: 'riders', label: 'Cavaliers', icon: Users },
                { id: 'horses', label: 'Cavalerie', icon: HorseIcon },
                { id: 'stocks', label: 'Stocks', icon: Package },
                { id: 'exploitation', label: 'Exploitation', icon: Activity }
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
              Aller au Cockpit Complet <ArrowRightCircle className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
          
          <div className="h-[550px] w-full relative min-w-0">
            {!revenueData || revenueData.length === 0 ? (
              <div className="absolute inset-0 flex items-center justify-center bg-stone-50/50 rounded-[40px] border border-dashed border-stone-100">
                <div className="text-center space-y-2">
                  <BarChart3 className="w-12 h-12 text-stone-200 mx-auto" />
                  <p className="text-[10px] font-black uppercase tracking-widest text-stone-300">Aucune donnée analytique disponible</p>
                </div>
              </div>
            ) : (
              <ResponsiveContainer width="99%" height="100%">
                <ComposedChart data={revenueData} margin={{ top: 20, right: 30, left: 10, bottom: 90 }}>
                  <CartesianGrid strokeDasharray="8 8" vertical={false} stroke="#F0F0F0" />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#A0A0A0', fontSize: 10, fontWeight: '900' }} 
                    dy={20}
                    interval={0}
                    angle={-35}
                    textAnchor="end"
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#A0A0A0', fontSize: 10, fontWeight: '900' }} 
                    tickFormatter={(value) => value >= 1000 ? `${(value/1000).toFixed(1)}k` : value}
                  />
                  <Tooltip 
                    cursor={{ fill: '#F8F8F8' }}
                    contentStyle={{ 
                      borderRadius: '24px', 
                      border: 'none', 
                      boxShadow: '0 25px 50px rgba(0,0,0,0.1)',
                      padding: '16px',
                      zIndex: 100
                    }} 
                  />
                  <Legend 
                    verticalAlign="top" 
                    align="right" 
                    height={70} 
                    iconType="circle" 
                    iconSize={8}
                    wrapperStyle={{ paddingBottom: '30px' }}
                  />
                  
                  {/* Digitalization of renderAnalyticsChart - Removed Fragments to ensure Recharts can clone the children correctly */}
                  {analyticsView === 'finance' && [
                    <Bar key="rev" name="Recettes" dataKey="revenue" fill="#1B3022" radius={[4, 4, 0, 0]} barSize={28} />,
                    <Bar key="exp" name="Dépenses" dataKey="expenses" fill="#C5A059" radius={[4, 4, 0, 0]} barSize={28} opacity={0.6} />,
                    <Line key="net" name="Solde net" type="monotone" dataKey="net" stroke="#8B9D67" strokeWidth={4} dot={{ r: 6, fill: '#8B9D67', strokeWidth: 3, stroke: '#FFF' }} />
                  ]}
                  {analyticsView === 'activity' && [
                    <Area key="plan" name="Séances planifiées" type="monotone" dataKey="planned" fill="#1B3022" fillOpacity={0.1} stroke="#1B3022" strokeWidth={3} />,
                    <Bar key="real" name="Réalisées" dataKey="realized" fill="#C5A059" radius={[4, 4, 0, 0]} barSize={24} />
                  ]}
                  {analyticsView === 'riders' && [
                    <Bar key="insc" name="Inscriptions" dataKey="inscriptions" fill="#1B3022" radius={[4, 4, 0, 0]} barSize={28} />,
                    <Line key="abs" name="Absences" type="step" dataKey="absences" stroke="#f43f5e" strokeWidth={3} dot={{ r: 4, fill: '#f43f5e' }} />
                  ]}
                  {analyticsView === 'horses' && [
                    <Bar key="unav" name="Indisponibles" dataKey="unavailable" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={24} />,
                    <Bar key="rest" name="En repos" dataKey="resting" fill="#C5A059" radius={[4, 4, 0, 0]} barSize={24} />,
                    <Line key="heal" name="Alertes santé" type="monotone" dataKey="healthAlerts" stroke="#1B3022" strokeWidth={3} />
                  ]}
                  {analyticsView === 'stocks' && [
                    <Bar key="ent" name="Entrées" dataKey="stockEntries" fill="#1B3022" radius={[4, 4, 0, 0]} barSize={24} />,
                    <Bar key="exit" name="Sorties" dataKey="stockExits" fill="#C5A059" radius={[4, 4, 0, 0]} barSize={24} />,
                    <Line key="crit" name="Stock critique" type="monotone" dataKey="criticalStock" stroke="#f43f5e" strokeWidth={3} />
                  ]}
                  {analyticsView === 'exploitation' && [
                    <Area key="occ" name="Taux d'occupation (%)" type="monotone" dataKey="occupation" fill="#C5A059" fillOpacity={0.1} stroke="#C5A059" strokeWidth={3} />,
                    <Line key="vol" name="Volume d'activité" type="monotone" dataKey="volume" stroke="#1B3022" strokeWidth={3} />
                  ]}
                </ComposedChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </SectionLayout>

      {/* 3. ALERTES DE GESTION - DRAG AND DROP */}
      <SectionLayout 
        title="Alertes de gestion" 
        subtitle="Urgences et décisions immédiates" 
        icon={Bell}
        sideContent={
          <div className="space-y-10">
            <div className="p-8 bg-rose-600 rounded-[32px] text-white flex flex-col gap-4 shadow-xl shadow-rose-600/20">
               <ShieldAlert className="w-10 h-10 opacity-40 mb-2" />
               <h5 className="text-xl font-serif italic">Priorité santé</h5>
               <p className="text-[11px] leading-relaxed opacity-80 italic">"Suivez l'état de votre cavalerie en temps réel pour optimiser le bien-être animal."</p>
               <Button onClick={() => onNavigate('horses')} variant="ghost" className="mt-4 border-white/20 text-white hover:bg-white/10 text-[9px] font-black uppercase">Voir cavalerie</Button>
            </div>
            <div className="space-y-4">
              <h5 className="text-[10px] font-black uppercase tracking-widest text-stone-400 pl-2">Récapitulatif</h5>
              <div className="grid grid-cols-1 gap-2">
                 <div className="p-4 bg-white rounded-2xl border border-stone-100 flex justify-between items-center">
                    <span className="text-[10px] font-bold text-stone-500 italic">Paiements dus</span>
                    <span className="text-xs font-black text-rose-600">{criticalAlerts.filter((a:any)=>a.category==='finance').length}</span>
                 </div>
                 <div className="p-4 bg-white rounded-2xl border border-stone-100 flex justify-between items-center">
                    <span className="text-[10px] font-bold text-stone-500 italic">Articles critiques</span>
                    <span className="text-xs font-black text-amber-600">{criticalAlerts.filter((a:any)=>a.category==='stock').length}</span>
                 </div>
              </div>
            </div>
          </div>
        }
      >
        <div className="flex flex-col gap-8">
           <div className="flex flex-wrap items-center justify-between gap-6">
              <div className="flex bg-stone-50 p-1 rounded-2xl self-start border border-stone-200">
                  {['all', 'horses', 'finance', 'stock'].map(f => (
                    <button key={f} onClick={() => setAlertFilter(f as any)} className={cn("px-5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all", alertFilter === f ? "bg-white text-olive shadow-md" : "text-stone-400 hover:text-stone-600")}>
                      {f === 'all' ? 'Toutes' : f === 'horses' ? 'Santé' : f === 'finance' ? 'Finances' : 'Stocks'}
                    </button>
                  ))}
              </div>
              
              <div className="flex items-center gap-3">
                 <span className="text-[9px] font-black uppercase text-stone-400">Affichage :</span>
                 <div className="flex bg-stone-100 p-1 rounded-xl">
                    {[1, 2, 3, 4].map(cols => (
                      <button key={cols} onClick={() => setAlertCols(cols)} className={cn("w-8 h-8 rounded-lg flex items-center justify-center transition-all", alertCols === cols ? "bg-white text-olive shadow-sm" : "text-stone-400")}>
                        {cols}
                      </button>
                    ))}
                 </div>
              </div>
           </div>

           <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEndAlert} modifiers={[restrictToWindowEdges]}>
             <SortableContext items={filteredAlerts.map(a => a.id)} strategy={rectSortingStrategy}>
               <div className={cn(
                 "grid gap-6 overflow-y-auto max-h-[600px] pr-2 custom-scrollbar transition-all duration-500",
                 alertCols === 1 ? "grid-cols-1" : alertCols === 2 ? "grid-cols-1 lg:grid-cols-2" : alertCols === 3 ? "grid-cols-1 lg:grid-cols-2 xl:grid-cols-3" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"
               )}>
                 {filteredAlerts.length === 0 ? (
                   <div className="col-span-full py-24 text-center border-2 border-dashed border-stone-50 rounded-[40px]">
                     <CheckCircle2 className="w-16 h-16 text-emerald-100 mx-auto mb-4" />
                     <p className="text-[10px] font-black uppercase text-stone-200">Zéro dossier critique</p>
                   </div>
                 ) : (
                   filteredAlerts.map((alert: any) => (
                     <SortableAlert key={alert.id} alert={alert} onEdit={onEditMember} members={filteredMembers} />
                   ))
                 )}
               </div>
             </SortableContext>
           </DndContext>
        </div>
      </SectionLayout>

      {/* 4. GESTION ADHÉRENTS */}
      <SectionLayout 
        title="Annuaire des adhérents" 
        subtitle="Base de données et inscriptions" 
        icon={Users}
        sideContent={
          <div className="flex flex-col h-full gap-10">
             <div className="space-y-6">
                <h5 className="text-[10px] font-black uppercase tracking-widest text-stone-400">Synthèse registre</h5>
                <div className="grid grid-cols-1 gap-4">
                   <div className="p-6 bg-white rounded-[32px] border border-stone-100 flex flex-col gap-1">
                      <span className="text-[9px] font-black text-stone-300 uppercase">Membres actifs</span>
                      <span className="text-3xl font-bold text-olive">{activeMembersCount}</span>
                   </div>
                   <div className="p-6 bg-white rounded-[32px] border border-stone-100 flex flex-col gap-1">
                      <span className="text-[9px] font-black text-stone-300 uppercase">Dossiers à valider</span>
                      <span className="text-3xl font-bold text-amber-500">{pendingMembersCount}</span>
                   </div>
                </div>
             </div>
             <div className="pt-6 border-t border-stone-100">
                <p className="text-xs text-stone-400 italic leading-relaxed">"Gérez les accès au centre et suivez l'engagement de vos cavaliers."</p>
             </div>
          </div>
        }
      >
        <div className="flex flex-col gap-8">
           <div className="flex items-center gap-5 bg-stone-50 px-6 py-4 rounded-3xl border border-stone-100 focus-within:ring-2 focus-within:ring-gold/20 transition-all shadow-inner">
              <Search className="w-5 h-5 text-stone-200" />
              <input type="text" value={searchMember} onChange={(e) => setSearchMember(e.target.value)} placeholder="Rechercher par nom..." className="bg-transparent border-none focus:ring-0 text-sm font-bold placeholder:text-stone-200 grow" />
           </div>
           <div className="overflow-x-auto rounded-[32px] border border-stone-50 bg-white">
              <table className="w-full text-left">
                <thead className="bg-stone-50/50">
                  <tr className="border-b border-stone-50">
                    <th className="py-6 px-8 text-[10px] font-black text-stone-400 uppercase tracking-widest">Identité</th>
                    <th className="py-6 px-8 text-[10px] font-black text-stone-400 uppercase tracking-widest">Type</th>
                    <th className="py-6 px-8 text-[10px] font-black text-stone-400 uppercase tracking-widest">Galop</th>
                    <th className="py-6 px-8 text-[10px] font-black text-stone-400 uppercase tracking-widest text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-50">
                  {filteredMembers.slice(0, 6).map((m: any) => (
                    <tr key={m.uid} className="hover:bg-stone-50/30 transition-all text-sm group">
                      <td className="py-5 px-8 flex items-center gap-4 font-bold text-olive">{m.displayName}</td>
                      <td className="py-5 px-8"><span className="px-3 py-1 rounded-lg bg-stone-50 text-stone-500 uppercase font-black text-[9px]">{m.type === 'minor' ? 'Mineur' : 'Adulte'}</span></td>
                      <td className="py-5 px-8 font-black text-olive/30">Niveau {m.galop || 0}</td>
                      <td className="py-5 px-8 text-right"><button onClick={() => onEditMember(m)} className="w-10 h-10 rounded-xl bg-stone-50 text-stone-300 hover:text-gold transition-colors"><ChevronRight className="w-5 h-5 mx-auto" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
           </div>
        </div>
      </SectionLayout>

      {/* 5. INITIALISATION & MAINTENANCE */}
      <div className="bg-stone-100 p-8 md:p-10 rounded-[40px] flex flex-col md:flex-row items-center justify-between gap-8 border border-stone-200">
        <div className="flex items-center gap-5">
           <div className="w-12 h-12 rounded-2xl bg-olive/5 flex items-center justify-center text-olive/20"><Database className="w-6 h-6" /></div>
           <div className="flex flex-col">
              <h4 className="text-xl font-serif italic text-olive">Maintenance globale</h4>
              <p className="text-[10px] uppercase font-black tracking-widest text-stone-400">Gérer les données de simulation et sauvegardes</p>
           </div>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-3 cursor-pointer group">
             <input 
               type="checkbox" 
               className="hidden" 
               checked={shouldWipeOnSeed} 
               onChange={() => setShouldWipeOnSeed(!shouldWipeOnSeed)} 
             />
             <div className={cn("w-12 h-6 rounded-full transition-all relative", shouldWipeOnSeed ? "bg-rose-500" : "bg-stone-300")}>
                <div className={cn("absolute top-1 w-4 h-4 bg-white rounded-full transition-all", shouldWipeOnSeed ? "left-7" : "left-1")} />
             </div>
             <span className="text-[9px] font-black uppercase tracking-widest text-stone-500 group-hover:text-rose-500">Vider avant simulation</span>
          </label>
          <div className="flex flex-wrap gap-3">
            <Button onClick={onFullExport} className="bg-white text-olive border-stone-200 text-[9px] font-black uppercase py-4 px-8 rounded-2xl hover:bg-stone-50 shadow-sm">Exporter JSON</Button>
            <Button onClick={() => fullImportRef.current?.click()} className="bg-white text-olive border-stone-200 text-[9px] font-black uppercase py-4 px-8 rounded-2xl hover:bg-stone-50 shadow-sm">Importer CSV</Button>
            <Button onClick={handleSeed} disabled={isSeeding} className={cn("text-[9px] font-black uppercase py-4 px-8 rounded-2xl transition-all shadow-lg min-w-[180px]", shouldWipeOnSeed ? "bg-rose-600 text-white" : "bg-gold text-olive")}>
              {isSeeding ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" /> Simulation...
                </span>
              ) : "Simuler Big Data"}
            </Button>
          </div>
        </div>
        <input type="file" ref={fullImportRef} className="hidden" accept=".csv,.json" onChange={(e) => { const f = e.target.files?.[0]; if(f) onFullImport?.(f); }} />
      </div>

    </motion.div>
  );
};
