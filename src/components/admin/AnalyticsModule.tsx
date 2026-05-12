<<<<<<< HEAD
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  DollarSign, 
  Users, 
  ArrowUpRight, 
  ArrowDownRight, 
  Calendar, 
  Filter, 
  Download, 
  Activity,
  CreditCard,
  PieChart as PieIcon,
  BarChart3,
  FileText,
  Clock,
  ArrowRight,
  Package,
  Trophy as HorseIcon,
  AlertTriangle,
  CheckCircle2,
  Stethoscope,
  BarChart,
  Target,
  GripVertical
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart as ReBarChart, Bar, Cell, PieChart, Pie, ComposedChart, Line, Legend
} from 'recharts';
import {
  DndContext, 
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
import { cn, exportToCSV, parseDate } from '../../lib/utils';
import { useNotifications } from '../../context/NotificationContext';

// --- Components Metabase-Style ---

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
      <KPICard title={kpi.title} value={kpi.value} trend={kpi.trend} icon={kpi.icon} suffix={kpi.suffix} color={kpi.color} />
    </div>
  );
};

const KPICard: React.FC<{ title: string, value: string | number, trend: string, icon: any, suffix?: string, color?: string }> = ({ title, value, trend, icon: Icon, suffix, color = "olive" }) => (
  <div className="bg-white p-6 rounded-2xl border border-stone-100 shadow-sm flex flex-col gap-3 hover:shadow-md transition-all group h-full">
    <div className="flex justify-between items-start">
      <div className={cn("p-2.5 rounded-xl transition-colors bg-stone-50 text-stone-400 group-hover:bg-olive group-hover:text-cream")}>
        <Icon className="w-5 h-5" />
      </div>
      <div className={cn(
        "flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full",
        trend.startsWith('+') || trend === 'Stable' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
      )}>
        {trend.startsWith('+') ? <ArrowUpRight className="w-3 h-3" /> : (trend === 'Stable' ? <Activity className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />)}
        {trend.replace('+', '').replace('-', '')}
      </div>
    </div>
    <div>
      <p className="text-[10px] uppercase font-black tracking-widest text-stone-400 mb-1">{title}</p>
      <div className="flex items-baseline gap-1">
        <h3 className="text-2xl font-bold text-stone-800">{value}</h3>
        {suffix && <span className="text-sm font-medium text-stone-400">{suffix}</span>}
      </div>
    </div>
  </div>
);

const ChartBox: React.FC<{ title: string, description?: string, children: React.ReactNode, className?: string, icon?: any }> = ({ title, description, children, className, icon: Icon }) => (
  <div className={cn("bg-white p-8 rounded-3xl border border-stone-100 shadow-sm flex flex-col gap-6", className)}>
    <div className="flex justify-between items-start">
      <div>
        <div className="flex items-center gap-2 mb-1">
          {Icon && <Icon className="w-4 h-4 text-olive/40" />}
          <h5 className="text-sm font-black uppercase tracking-widest text-stone-800">{title}</h5>
        </div>
        {description && <p className="text-[10px] text-stone-400">{description}</p>}
      </div>
    </div>
    <div className="flex-1 min-h-[300px]">
      {children}
    </div>
  </div>
);

export const AnalyticsModule: React.FC<any> = ({ transactions, members, lessons, horses, stocks, revenueData, kpiOrder, setKpiOrder }) => {
  const { t } = useTranslation();
  const { showNotification } = useNotifications();
  const [timeRange, setTimeRange] = useState('year');
  const [kpiCols, setKpiCols] = useState(6);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [filterHorseType, setFilterHorseType] = useState('all');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // --- Logic Data Enriched ---
  const filteredData = useMemo(() => {
    let data = revenueData;
    
    if (filterStartDate) {
      data = data.filter((d: any) => {
        const [monthLabel, yearShort] = d.month.split(' ');
        const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
        const mIdx = monthNames.indexOf(monthLabel);
        const year = 2000 + parseInt(yearShort);
        const dDate = new Date(year, mIdx, 1);
        const sDate = new Date(filterStartDate);
        return dDate >= new Date(sDate.getFullYear(), sDate.getMonth(), 1);
      });
    }

    if (filterEndDate) {
      data = data.filter((d: any) => {
        const [monthLabel, yearShort] = d.month.split(' ');
        const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
        const mIdx = monthNames.indexOf(monthLabel);
        const year = 2000 + parseInt(yearShort);
        const dDate = new Date(year, mIdx, 1);
        const eDate = new Date(filterEndDate);
        return dDate <= new Date(eDate.getFullYear(), eDate.getMonth(), 1);
      });
    }

    return data;
  }, [revenueData, filterStartDate, filterEndDate]);

  const stats = useMemo(() => {
    const currentYear = new Date().getFullYear();
    let currentTransactions = transactions?.filter((tx: any) => parseDate(tx.date)?.getFullYear() === currentYear) || [];
    
    // Apply filters to transactions list for consistency if date filters are active
    if (filterStartDate || filterEndDate) {
      currentTransactions = transactions.filter((tx: any) => {
        const d = parseDate(tx.date);
        if (!d) return false;
        if (filterStartDate && d < new Date(filterStartDate)) return false;
        if (filterEndDate && d > new Date(filterEndDate)) return false;
        return true;
      });
    }

    const totalCA = currentTransactions.filter((tx: any) => (tx.type === 'invoice' || tx.type === 'payment') && tx.status === 'paid').reduce((sum: number, tx: any) => sum + (tx.totalTTC || tx.amount || 0), 0);
    const totalExpenses = currentTransactions.filter((tx: any) => tx.type === 'expense').reduce((sum: number, tx: any) => sum + (tx.totalTTC || tx.amount || 0), 0);
    const unpaid = transactions?.filter((tx: any) => tx.status === 'unpaid').reduce((sum: number, tx: any) => sum + (tx.totalTTC || tx.amount || 0), 0) || 0;
    
    const activeMembers = members?.filter((m: any) => m.status === 'active').length || 0;
    
    const totalCapacity = lessons?.reduce((sum: number, l: any) => sum + (l.maxRiders || 8), 0) || 0;
    const totalRiders = lessons?.reduce((sum: number, l: any) => sum + (l.riderIds?.length || 0), 0) || 0;
    const occupationRate = totalCapacity > 0 ? Math.round((totalRiders / totalCapacity) * 100) : 0;

    let filteredHorses = horses || [];
    if (filterHorseType === 'club') filteredHorses = horses.filter((h: any) => h.ownerType === 'CES');
    if (filterHorseType === 'private') filteredHorses = horses.filter((h: any) => h.ownerType === 'Private');
    if (filterHorseType === 'ponies') filteredHorses = horses.filter((h: any) => (h.height || 0) < 148);

    const criticalStocks = stocks?.filter((s: any) => s.quantity <= s.threshold).length || 0;
    const sickHorses = filteredHorses.filter((h: any) => h.status === 'Sick' || h.status === 'Injured' || h.healthStatus === 'critical').length || 0;
    
    return {
      ca: totalCA,
      expenses: totalExpenses,
      margin: totalCA - totalExpenses,
      unpaid,
      activeMembers,
      occupationRate,
      criticalStocks,
      sickHorses,
      horsesCount: filteredHorses.length,
      avgInvoice: totalCA > 0 ? Math.round(totalCA / (currentTransactions.filter((tx:any)=>tx.type==='invoice').length || 1)) : 0
    };
  }, [transactions, members, lessons, horses, stocks, filterStartDate, filterEndDate, filterHorseType]);

  const baseKPIs = useMemo(() => [
    { id: 'ca', title: "Chiffre d'Affaires", value: stats.ca.toLocaleString(), trend: "+12%", icon: DollarSign, suffix: "DH", color: "olive" },
    { id: 'occupation', title: "Taux Occupation", value: `${stats.occupationRate}%`, trend: "+5%", icon: Target, color: "gold" },
    { id: 'members', title: "Membres Actifs", value: stats.activeMembers, trend: "+8", icon: Users, color: "blue" },
    { id: 'unpaid', title: "Impayés Globaux", value: stats.unpaid.toLocaleString(), trend: "-2%", icon: Clock, suffix: "DH", color: "rose" },
    { id: 'health', title: "Santé Cavalerie", value: `${stats.horsesCount - stats.sickHorses}/${stats.horsesCount}`, trend: "Stable", icon: HorseIcon, color: "emerald" },
    { id: 'stocks', title: "Alertes Stocks", value: stats.criticalStocks, trend: "Urgences", icon: Package, color: "amber" }
  ], [stats]);

  const orderedKPIs = useMemo(() => {
    if (!kpiOrder || kpiOrder.length === 0) return baseKPIs;
    return [...baseKPIs].sort((a, b) => {
      const idxA = kpiOrder.indexOf(a.id);
      const idxB = kpiOrder.indexOf(b.id);
      if (idxA === -1 && idxB === -1) return 0;
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });
  }, [baseKPIs, kpiOrder]);

  const handleDragEndKPI = (event: any) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = orderedKPIs.findIndex(item => item.id === active.id);
      const newIndex = orderedKPIs.findIndex(item => item.id === over.id);
      const newOrder = arrayMove(orderedKPIs.map(k => k.id), oldIndex, newIndex);
      setKpiOrder(newOrder);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-10 pb-20">
      
      {/* HEADER & FILTERS */}
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="space-y-2">
          <h2 className="text-[clamp(1.5rem,5vw,2.5rem)] font-serif italic text-olive">Cockpit de Pilotage</h2>
          <p className="text-[10px] uppercase font-black tracking-[0.4em] text-gold pl-2">Analytics Premium Powered by CES Intelligence</p>
        </div>
        
        <div className="flex flex-wrap gap-3 items-center justify-center bg-white/60 backdrop-blur-md p-4 rounded-[32px] border border-white/40 shadow-sm">
          <div className="flex items-center gap-3 bg-stone-50/50 p-1 rounded-xl mr-2 border border-stone-100">
             <span className="text-[8px] font-black uppercase text-stone-400 px-2 tracking-tighter">Colonnes :</span>
             {[3, 4, 6].map(cols => (
               <button key={cols} onClick={() => setKpiCols(cols)} className={cn("w-8 h-8 rounded-lg flex items-center justify-center transition-all text-[10px] font-bold", kpiCols === cols ? "bg-white text-olive shadow-sm" : "text-stone-300 hover:text-stone-500")}>
                 {cols}
               </button>
             ))}
          </div>

          <div className="h-8 w-px bg-stone-200 mx-2 hidden sm:block" />

          <div className="flex items-center gap-2">
            <select 
              value={timeRange} 
              onChange={(e) => setTimeRange(e.target.value)}
              className="bg-stone-50 border-none rounded-xl text-[10px] font-black uppercase px-4 py-2 focus:ring-1 focus:ring-gold tracking-widest cursor-pointer"
            >
              <option value="year">Année en cours</option>
              <option value="last12">12 derniers mois</option>
              <option value="quarter">Trimestre</option>
              <option value="month">Mois actuel</option>
            </select>
          </div>

          <Button variant="outline" onClick={() => setIsFiltersOpen(!isFiltersOpen)} className={cn("border-stone-200 text-[10px] font-black uppercase transition-all px-6", isFiltersOpen ? "bg-olive text-cream" : "text-stone-600")}>
            <Filter className={cn("w-4 h-4 mr-2", isFiltersOpen && "animate-pulse")} /> 
            {isFiltersOpen ? "Fermer Filtres" : "Filtres Avancés"}
          </Button>
          
          <Button onClick={() => exportToCSV(transactions, 'full_report')} className="bg-olive text-cream hover:bg-stone-800 text-[10px] font-black uppercase px-6">
            <Download className="w-4 h-4 mr-2" /> Rapport Complet
          </Button>
        </div>

        {/* ADVANCED FILTERS PANEL */}
        <AnimatePresence>
          {isFiltersOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden w-full max-w-4xl"
            >
              <div className="bg-white/80 backdrop-blur-xl border border-white/40 rounded-[32px] p-8 mt-4 grid grid-cols-1 md:grid-cols-3 gap-6 text-left shadow-2xl">
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-olive/40 ml-2">Période d'analyse</label>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <span className="text-[7px] uppercase font-bold text-stone-400 ml-1">Début</span>
                      <input 
                        type="month" 
                        value={filterStartDate}
                        onChange={(e) => setFilterStartDate(e.target.value)}
                        className="w-full bg-stone-50 border-none rounded-xl text-xs font-bold p-3" 
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[7px] uppercase font-bold text-stone-400 ml-1">Fin</span>
                      <input 
                        type="month" 
                        value={filterEndDate}
                        onChange={(e) => setFilterEndDate(e.target.value)}
                        className="w-full bg-stone-50 border-none rounded-xl text-xs font-bold p-3" 
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-olive/40 ml-2">Segmentation Cavalerie</label>
                  <div className="space-y-2">
                    <select 
                      value={filterHorseType}
                      onChange={(e) => setFilterHorseType(e.target.value)}
                      className="w-full bg-stone-50 border-none rounded-xl text-[10px] font-bold p-4"
                    >
                      <option value="all">Toute la cavalerie</option>
                      <option value="club">Chevaux de club</option>
                      <option value="private">Chevaux de propriétaires</option>
                      <option value="ponies">Poneys</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-olive/40 ml-2">Indicateurs Cibles</label>
                  <div className="flex flex-wrap gap-2">
                    {['Chiffre d\'affaires', 'Dépenses', 'Taux de remplissage', 'Inscriptions'].map(f => (
                      <button key={f} className="px-3 py-1.5 rounded-full bg-stone-50 text-[8px] font-black uppercase tracking-widest border border-stone-100 hover:bg-gold hover:text-white transition-all">{f}</button>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-3 pt-6 border-t border-stone-100 flex justify-end gap-4">
                  <button onClick={() => setIsFiltersOpen(false)} className="text-[10px] font-black uppercase tracking-widest text-rose-500 hover:underline">Annuler</button>
                  <Button onClick={() => { showNotification({ message: "Application des filtres analytiques..." }); setIsFiltersOpen(false); }} className="bg-olive text-cream px-8 py-3 rounded-2xl text-[10px] font-black uppercase">Appliquer l'analyse</Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 1. KPIs RIBBON - DRAG AND DROP */}
      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEndKPI} modifiers={[restrictToWindowEdges]}>
        <SortableContext items={orderedKPIs.map(k => k.id)} strategy={rectSortingStrategy}>
          <div className={cn(
            "grid gap-4 transition-all duration-500",
            kpiCols === 3 ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : 
            kpiCols === 4 ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : 
            "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
          )}>
            {orderedKPIs.map((kpi: any) => (
              <SortableKPI key={kpi.id} kpi={kpi} />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {/* 2. FINANCIAL & ACTIVITY FLOWS */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <ChartBox title="Santé Financière" description="Flux de trésorerie mensuels (Recettes vs Dépenses)" icon={DollarSign}>
          <ResponsiveContainer width="100%" height={350}>
            <ComposedChart data={filteredData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#A0A0A0', fontSize: 11 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#A0A0A0', fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }} />
              <Legend verticalAlign="top" align="right" />
              <Bar name="Recettes" dataKey="revenue" fill="#1B3022" radius={[4, 4, 0, 0]} barSize={20} />
              <Bar name="Dépenses" dataKey="expenses" fill="#C5A059" radius={[4, 4, 0, 0]} barSize={20} opacity={0.6} />
              <Line name="Solde Net" type="monotone" dataKey="net" stroke="#8B9D67" strokeWidth={3} dot={{ r: 4, fill: '#8B9D67' }} />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartBox>

        <ChartBox title="Dynamique d'Activité" description="Volume de séances et nouvelles adhésions" icon={Activity}>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={filteredData}>
              <defs>
                <linearGradient id="colorSeances" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1B3022" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#1B3022" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#A0A0A0', fontSize: 11 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#A0A0A0', fontSize: 11 }} />
              <Tooltip />
              <Legend verticalAlign="top" align="right" />
              <Area name="Séances réalisées" type="monotone" dataKey="realized" stroke="#1B3022" fillOpacity={1} fill="url(#colorSeances)" strokeWidth={3} />
              <Bar name="Nouveaux Adhérents" dataKey="inscriptions" fill="#C5A059" barSize={12} radius={[2, 2, 0, 0]} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartBox>
      </div>

      {/* 3. CAVALERIE & STOCKS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <ChartBox title="État de la Cavalerie" description="Disponibilité et santé du cheptel" icon={HorseIcon}>
          <div className="h-full flex flex-col justify-center">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Actifs', value: horses?.filter((h:any)=>h.status==='Active').length || 0 },
                    { name: 'Repos', value: horses?.filter((h:any)=>h.status==='Resting').length || 0 },
                    { name: 'Blessés', value: horses?.filter((h:any)=>h.status==='Injured' || h.status==='Sick').length || 0 },
                  ]}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  <Cell fill="#1B3022" />
                  <Cell fill="#C5A059" />
                  <Cell fill="#f43f5e" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-6 mt-4">
               <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-olive" /><span className="text-[10px] font-bold text-stone-500 uppercase tracking-tighter">Actifs</span></div>
               <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-gold" /><span className="text-[10px] font-bold text-stone-500 uppercase tracking-tighter">Repos</span></div>
               <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-rose-500" /><span className="text-[10px] font-bold text-stone-500 uppercase tracking-tighter">Soins</span></div>
            </div>
          </div>
        </ChartBox>

        <ChartBox title="Niveaux de Stocks" description="Articles sous le seuil critique" className="lg:col-span-2" icon={Package}>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {stocks?.filter((s:any)=>s.quantity <= s.threshold).map((item: any) => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-stone-50 rounded-2xl border border-stone-100 hover:border-amber-200 transition-colors">
                   <div className="flex items-center gap-4">
                      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", item.quantity === 0 ? "bg-rose-100 text-rose-600" : "bg-amber-100 text-amber-600")}>
                         <AlertTriangle className="w-5 h-5" />
                      </div>
                      <div>
                         <h6 className="text-sm font-bold text-stone-800 line-clamp-1">{item.name}</h6>
                         <p className="text-[9px] font-black uppercase text-stone-400">{item.category}</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <div className="text-xs font-black text-rose-600">{item.quantity} {item.unit}</div>
                      <div className="text-[8px] font-bold text-stone-400">Seuil: {item.threshold}</div>
                   </div>
                </div>
              ))}
              {(!stocks || stocks.filter((s:any)=>s.quantity <= s.threshold).length === 0) && (
                <div className="col-span-full h-full flex flex-col items-center justify-center py-20 opacity-20">
                   <CheckCircle2 className="w-16 h-16 mb-4" />
                   <p className="text-sm font-bold uppercase tracking-widest">Tous les stocks sont à jour</p>
                </div>
              )}
           </div>
        </ChartBox>
      </div>

      {/* 4. BUSINESS INSIGHTS */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 bg-stone-900 p-8 rounded-[40px] text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10"><TrendingUp className="w-32 h-32" /></div>
          <div className="z-10">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gold/60">Insight Stratégique</span>
            <h4 className="text-2xl font-serif italic mt-4 leading-tight">Optimisation de l'activité.</h4>
            <p className="text-[11px] text-stone-400 mt-4 leading-relaxed italic">"Envisagez d'augmenter la fréquence des séances de Galop 4-7, la demande est forte."</p>
          </div>
        </div>

        <ChartBox title="Répartition par Niveau" description="Segmentation Galops" className="lg:col-span-3">
           <ResponsiveContainer width="100%" height={300}>
              <ReBarChart data={[0,1,2,3,4,5,6,7].map(g => ({
                name: `G${g}`,
                count: members?.filter((m:any)=>(m.galop||0)===g).length || 0
              }))}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                  cursor={{ fill: 'transparent' }}
                />
                <Bar name="Cavaliers" dataKey="count" fill="#1B3022" radius={[4, 4, 0, 0]} barSize={40} />
              </ReBarChart>
           </ResponsiveContainer>
        </ChartBox>
      </div>

    </motion.div>
  );
};
=======
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  DollarSign, 
  Users, 
  ArrowUpRight, 
  ArrowDownRight, 
  Calendar, 
  Filter, 
  Download, 
  Activity,
  CreditCard,
  PieChart as PieIcon,
  BarChart3,
  FileText,
  Clock,
  ArrowRight,
  Package,
  Trophy as HorseIcon,
  AlertTriangle,
  CheckCircle2,
  Stethoscope,
  BarChart,
  Target,
  GripVertical
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart as ReBarChart, Bar, Cell, PieChart, Pie, ComposedChart, Line, Legend
} from 'recharts';
import {
  DndContext, 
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
import { cn, exportToCSV, parseDate } from '../../lib/utils';
import { useNotifications } from '../../context/NotificationContext';

// --- Components Metabase-Style ---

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
      <KPICard title={kpi.title} value={kpi.value} trend={kpi.trend} icon={kpi.icon} suffix={kpi.suffix} color={kpi.color} />
    </div>
  );
};

const KPICard: React.FC<{ title: string, value: string | number, trend: string, icon: any, suffix?: string, color?: string }> = ({ title, value, trend, icon: Icon, suffix, color = "olive" }) => (
  <div className="bg-white p-6 rounded-2xl border border-stone-100 shadow-sm flex flex-col gap-3 hover:shadow-md transition-all group h-full">
    <div className="flex justify-between items-start">
      <div className={cn("p-2.5 rounded-xl transition-colors bg-stone-50 text-stone-400 group-hover:bg-olive group-hover:text-cream")}>
        <Icon className="w-5 h-5" />
      </div>
      <div className={cn(
        "flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full",
        trend.startsWith('+') || trend === 'Stable' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
      )}>
        {trend.startsWith('+') ? <ArrowUpRight className="w-3 h-3" /> : (trend === 'Stable' ? <Activity className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />)}
        {trend.replace('+', '').replace('-', '')}
      </div>
    </div>
    <div>
      <p className="text-[10px] uppercase font-black tracking-widest text-stone-400 mb-1">{title}</p>
      <div className="flex items-baseline gap-1">
        <h3 className="text-2xl font-bold text-stone-800">{value}</h3>
        {suffix && <span className="text-sm font-medium text-stone-400">{suffix}</span>}
      </div>
    </div>
  </div>
);

const ChartBox: React.FC<{ title: string, description?: string, children: React.ReactNode, className?: string, icon?: any }> = ({ title, description, children, className, icon: Icon }) => (
  <div className={cn("bg-white p-8 rounded-3xl border border-stone-100 shadow-sm flex flex-col gap-6", className)}>
    <div className="flex justify-between items-start">
      <div>
        <div className="flex items-center gap-2 mb-1">
          {Icon && <Icon className="w-4 h-4 text-olive/40" />}
          <h5 className="text-sm font-black uppercase tracking-widest text-stone-800">{title}</h5>
        </div>
        {description && <p className="text-[10px] text-stone-400">{description}</p>}
      </div>
    </div>
    <div className="flex-1 min-h-[300px]">
      {children}
    </div>
  </div>
);

export const AnalyticsModule: React.FC<any> = ({ transactions, members, lessons, horses, stocks, revenueData, kpiOrder, setKpiOrder }) => {
  const { t } = useTranslation();
  const { showNotification } = useNotifications();
  const [timeRange, setTimeRange] = useState('year');
  const [kpiCols, setKpiCols] = useState(6);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [filterHorseType, setFilterHorseType] = useState('all');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // --- Logic Data Enriched ---
  const filteredData = useMemo(() => {
    let data = revenueData;
    
    if (filterStartDate) {
      data = data.filter((d: any) => {
        const [monthLabel, yearShort] = d.month.split(' ');
        const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
        const mIdx = monthNames.indexOf(monthLabel);
        const year = 2000 + parseInt(yearShort);
        const dDate = new Date(year, mIdx, 1);
        const sDate = new Date(filterStartDate);
        return dDate >= new Date(sDate.getFullYear(), sDate.getMonth(), 1);
      });
    }

    if (filterEndDate) {
      data = data.filter((d: any) => {
        const [monthLabel, yearShort] = d.month.split(' ');
        const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'];
        const mIdx = monthNames.indexOf(monthLabel);
        const year = 2000 + parseInt(yearShort);
        const dDate = new Date(year, mIdx, 1);
        const eDate = new Date(filterEndDate);
        return dDate <= new Date(eDate.getFullYear(), eDate.getMonth(), 1);
      });
    }

    return data;
  }, [revenueData, filterStartDate, filterEndDate]);

  const stats = useMemo(() => {
    const currentYear = new Date().getFullYear();
    let currentTransactions = transactions?.filter((tx: any) => parseDate(tx.date)?.getFullYear() === currentYear) || [];
    
    // Apply filters to transactions list for consistency if date filters are active
    if (filterStartDate || filterEndDate) {
      currentTransactions = transactions.filter((tx: any) => {
        const d = parseDate(tx.date);
        if (!d) return false;
        if (filterStartDate && d < new Date(filterStartDate)) return false;
        if (filterEndDate && d > new Date(filterEndDate)) return false;
        return true;
      });
    }

    const totalCA = currentTransactions.filter((tx: any) => (tx.type === 'invoice' || tx.type === 'payment') && tx.status === 'paid').reduce((sum: number, tx: any) => sum + (tx.totalTTC || tx.amount || 0), 0);
    const totalExpenses = currentTransactions.filter((tx: any) => tx.type === 'expense').reduce((sum: number, tx: any) => sum + (tx.totalTTC || tx.amount || 0), 0);
    const unpaid = transactions?.filter((tx: any) => tx.status === 'unpaid').reduce((sum: number, tx: any) => sum + (tx.totalTTC || tx.amount || 0), 0) || 0;
    
    const activeMembers = members?.filter((m: any) => m.status === 'active').length || 0;
    
    const totalCapacity = lessons?.reduce((sum: number, l: any) => sum + (l.maxRiders || 8), 0) || 0;
    const totalRiders = lessons?.reduce((sum: number, l: any) => sum + (l.riderIds?.length || 0), 0) || 0;
    const occupationRate = totalCapacity > 0 ? Math.round((totalRiders / totalCapacity) * 100) : 0;

    let filteredHorses = horses || [];
    if (filterHorseType === 'club') filteredHorses = horses.filter((h: any) => h.ownerType === 'CES');
    if (filterHorseType === 'private') filteredHorses = horses.filter((h: any) => h.ownerType === 'Private');
    if (filterHorseType === 'ponies') filteredHorses = horses.filter((h: any) => (h.height || 0) < 148);

    const criticalStocks = stocks?.filter((s: any) => s.quantity <= s.threshold).length || 0;
    const sickHorses = filteredHorses.filter((h: any) => h.status === 'Sick' || h.status === 'Injured' || h.healthStatus === 'critical').length || 0;
    
    return {
      ca: totalCA,
      expenses: totalExpenses,
      margin: totalCA - totalExpenses,
      unpaid,
      activeMembers,
      occupationRate,
      criticalStocks,
      sickHorses,
      horsesCount: filteredHorses.length,
      avgInvoice: totalCA > 0 ? Math.round(totalCA / (currentTransactions.filter((tx:any)=>tx.type==='invoice').length || 1)) : 0
    };
  }, [transactions, members, lessons, horses, stocks, filterStartDate, filterEndDate, filterHorseType]);

  const baseKPIs = useMemo(() => [
    { id: 'ca', title: "Chiffre d'Affaires", value: stats.ca.toLocaleString(), trend: "+12%", icon: DollarSign, suffix: "DH", color: "olive" },
    { id: 'occupation', title: "Taux Occupation", value: `${stats.occupationRate}%`, trend: "+5%", icon: Target, color: "gold" },
    { id: 'members', title: "Membres Actifs", value: stats.activeMembers, trend: "+8", icon: Users, color: "blue" },
    { id: 'unpaid', title: "Impayés Globaux", value: stats.unpaid.toLocaleString(), trend: "-2%", icon: Clock, suffix: "DH", color: "rose" },
    { id: 'health', title: "Santé Cavalerie", value: `${stats.horsesCount - stats.sickHorses}/${stats.horsesCount}`, trend: "Stable", icon: HorseIcon, color: "emerald" },
    { id: 'stocks', title: "Alertes Stocks", value: stats.criticalStocks, trend: "Urgences", icon: Package, color: "amber" }
  ], [stats]);

  const orderedKPIs = useMemo(() => {
    if (!kpiOrder || kpiOrder.length === 0) return baseKPIs;
    return [...baseKPIs].sort((a, b) => {
      const idxA = kpiOrder.indexOf(a.id);
      const idxB = kpiOrder.indexOf(b.id);
      if (idxA === -1 && idxB === -1) return 0;
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });
  }, [baseKPIs, kpiOrder]);

  const handleDragEndKPI = (event: any) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = orderedKPIs.findIndex(item => item.id === active.id);
      const newIndex = orderedKPIs.findIndex(item => item.id === over.id);
      const newOrder = arrayMove(orderedKPIs.map(k => k.id), oldIndex, newIndex);
      setKpiOrder(newOrder);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-10 pb-20">
      
      {/* HEADER & FILTERS */}
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="space-y-2">
          <h2 className="text-[clamp(1.5rem,5vw,2.5rem)] font-serif italic text-olive">Cockpit de Pilotage</h2>
          <p className="text-[10px] uppercase font-black tracking-[0.4em] text-gold pl-2">Analytics Premium Powered by CES Intelligence</p>
        </div>
        
        <div className="flex flex-wrap gap-3 items-center justify-center bg-white/60 backdrop-blur-md p-4 rounded-[32px] border border-white/40 shadow-sm">
          <div className="flex items-center gap-3 bg-stone-50/50 p-1 rounded-xl mr-2 border border-stone-100">
             <span className="text-[8px] font-black uppercase text-stone-400 px-2 tracking-tighter">Colonnes :</span>
             {[3, 4, 6].map(cols => (
               <button key={cols} onClick={() => setKpiCols(cols)} className={cn("w-8 h-8 rounded-lg flex items-center justify-center transition-all text-[10px] font-bold", kpiCols === cols ? "bg-white text-olive shadow-sm" : "text-stone-300 hover:text-stone-500")}>
                 {cols}
               </button>
             ))}
          </div>

          <div className="h-8 w-px bg-stone-200 mx-2 hidden sm:block" />

          <div className="flex items-center gap-2">
            <select 
              value={timeRange} 
              onChange={(e) => setTimeRange(e.target.value)}
              className="bg-stone-50 border-none rounded-xl text-[10px] font-black uppercase px-4 py-2 focus:ring-1 focus:ring-gold tracking-widest cursor-pointer"
            >
              <option value="year">Année en cours</option>
              <option value="last12">12 derniers mois</option>
              <option value="quarter">Trimestre</option>
              <option value="month">Mois actuel</option>
            </select>
          </div>

          <Button variant="outline" onClick={() => setIsFiltersOpen(!isFiltersOpen)} className={cn("border-stone-200 text-[10px] font-black uppercase transition-all px-6", isFiltersOpen ? "bg-olive text-cream" : "text-stone-600")}>
            <Filter className={cn("w-4 h-4 mr-2", isFiltersOpen && "animate-pulse")} /> 
            {isFiltersOpen ? "Fermer Filtres" : "Filtres Avancés"}
          </Button>
          
          <Button onClick={() => exportToCSV(transactions, 'full_report')} className="bg-olive text-cream hover:bg-stone-800 text-[10px] font-black uppercase px-6">
            <Download className="w-4 h-4 mr-2" /> Rapport Complet
          </Button>
        </div>

        {/* ADVANCED FILTERS PANEL */}
        <AnimatePresence>
          {isFiltersOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden w-full max-w-4xl"
            >
              <div className="bg-white/80 backdrop-blur-xl border border-white/40 rounded-[32px] p-8 mt-4 grid grid-cols-1 md:grid-cols-3 gap-6 text-left shadow-2xl">
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-olive/40 ml-2">Période d'analyse</label>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <span className="text-[7px] uppercase font-bold text-stone-400 ml-1">Début</span>
                      <input 
                        type="month" 
                        value={filterStartDate}
                        onChange={(e) => setFilterStartDate(e.target.value)}
                        className="w-full bg-stone-50 border-none rounded-xl text-xs font-bold p-3" 
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[7px] uppercase font-bold text-stone-400 ml-1">Fin</span>
                      <input 
                        type="month" 
                        value={filterEndDate}
                        onChange={(e) => setFilterEndDate(e.target.value)}
                        className="w-full bg-stone-50 border-none rounded-xl text-xs font-bold p-3" 
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-olive/40 ml-2">Segmentation Cavalerie</label>
                  <div className="space-y-2">
                    <select 
                      value={filterHorseType}
                      onChange={(e) => setFilterHorseType(e.target.value)}
                      className="w-full bg-stone-50 border-none rounded-xl text-[10px] font-bold p-4"
                    >
                      <option value="all">Toute la cavalerie</option>
                      <option value="club">Chevaux de club</option>
                      <option value="private">Chevaux de propriétaires</option>
                      <option value="ponies">Poneys</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest text-olive/40 ml-2">Indicateurs Cibles</label>
                  <div className="flex flex-wrap gap-2">
                    {['Chiffre d\'affaires', 'Dépenses', 'Taux de remplissage', 'Inscriptions'].map(f => (
                      <button key={f} className="px-3 py-1.5 rounded-full bg-stone-50 text-[8px] font-black uppercase tracking-widest border border-stone-100 hover:bg-gold hover:text-white transition-all">{f}</button>
                    ))}
                  </div>
                </div>

                <div className="md:col-span-3 pt-6 border-t border-stone-100 flex justify-end gap-4">
                  <button onClick={() => setIsFiltersOpen(false)} className="text-[10px] font-black uppercase tracking-widest text-rose-500 hover:underline">Annuler</button>
                  <Button onClick={() => { showNotification({ message: "Application des filtres analytiques..." }); setIsFiltersOpen(false); }} className="bg-olive text-cream px-8 py-3 rounded-2xl text-[10px] font-black uppercase">Appliquer l'analyse</Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 1. KPIs RIBBON - DRAG AND DROP */}
      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEndKPI} modifiers={[restrictToWindowEdges]}>
        <SortableContext items={orderedKPIs.map(k => k.id)} strategy={rectSortingStrategy}>
          <div className={cn(
            "grid gap-4 transition-all duration-500",
            kpiCols === 3 ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : 
            kpiCols === 4 ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : 
            "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
          )}>
            {orderedKPIs.map((kpi: any) => (
              <SortableKPI key={kpi.id} kpi={kpi} />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {/* 2. FINANCIAL & ACTIVITY FLOWS */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <ChartBox title="Santé Financière" description="Flux de trésorerie mensuels (Recettes vs Dépenses)" icon={DollarSign}>
          <ResponsiveContainer width="100%" height={350}>
            <ComposedChart data={filteredData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#A0A0A0', fontSize: 11 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#A0A0A0', fontSize: 11 }} />
              <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }} />
              <Legend verticalAlign="top" align="right" />
              <Bar name="Recettes" dataKey="revenue" fill="#1B3022" radius={[4, 4, 0, 0]} barSize={20} />
              <Bar name="Dépenses" dataKey="expenses" fill="#C5A059" radius={[4, 4, 0, 0]} barSize={20} opacity={0.6} />
              <Line name="Solde Net" type="monotone" dataKey="net" stroke="#8B9D67" strokeWidth={3} dot={{ r: 4, fill: '#8B9D67' }} />
            </ComposedChart>
          </ResponsiveContainer>
        </ChartBox>

        <ChartBox title="Dynamique d'Activité" description="Volume de séances et nouvelles adhésions" icon={Activity}>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={filteredData}>
              <defs>
                <linearGradient id="colorSeances" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1B3022" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#1B3022" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#A0A0A0', fontSize: 11 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#A0A0A0', fontSize: 11 }} />
              <Tooltip />
              <Legend verticalAlign="top" align="right" />
              <Area name="Séances réalisées" type="monotone" dataKey="realized" stroke="#1B3022" fillOpacity={1} fill="url(#colorSeances)" strokeWidth={3} />
              <Bar name="Nouveaux Adhérents" dataKey="inscriptions" fill="#C5A059" barSize={12} radius={[2, 2, 0, 0]} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartBox>
      </div>

      {/* 3. CAVALERIE & STOCKS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <ChartBox title="État de la Cavalerie" description="Disponibilité et santé du cheptel" icon={HorseIcon}>
          <div className="h-full flex flex-col justify-center">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'Actifs', value: horses?.filter((h:any)=>h.status==='Active').length || 0 },
                    { name: 'Repos', value: horses?.filter((h:any)=>h.status==='Resting').length || 0 },
                    { name: 'Blessés', value: horses?.filter((h:any)=>h.status==='Injured' || h.status==='Sick').length || 0 },
                  ]}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  <Cell fill="#1B3022" />
                  <Cell fill="#C5A059" />
                  <Cell fill="#f43f5e" />
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-6 mt-4">
               <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-olive" /><span className="text-[10px] font-bold text-stone-500 uppercase tracking-tighter">Actifs</span></div>
               <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-gold" /><span className="text-[10px] font-bold text-stone-500 uppercase tracking-tighter">Repos</span></div>
               <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-rose-500" /><span className="text-[10px] font-bold text-stone-500 uppercase tracking-tighter">Soins</span></div>
            </div>
          </div>
        </ChartBox>

        <ChartBox title="Niveaux de Stocks" description="Articles sous le seuil critique" className="lg:col-span-2" icon={Package}>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {stocks?.filter((s:any)=>s.quantity <= s.threshold).map((item: any) => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-stone-50 rounded-2xl border border-stone-100 hover:border-amber-200 transition-colors">
                   <div className="flex items-center gap-4">
                      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", item.quantity === 0 ? "bg-rose-100 text-rose-600" : "bg-amber-100 text-amber-600")}>
                         <AlertTriangle className="w-5 h-5" />
                      </div>
                      <div>
                         <h6 className="text-sm font-bold text-stone-800 line-clamp-1">{item.name}</h6>
                         <p className="text-[9px] font-black uppercase text-stone-400">{item.category}</p>
                      </div>
                   </div>
                   <div className="text-right">
                      <div className="text-xs font-black text-rose-600">{item.quantity} {item.unit}</div>
                      <div className="text-[8px] font-bold text-stone-400">Seuil: {item.threshold}</div>
                   </div>
                </div>
              ))}
              {(!stocks || stocks.filter((s:any)=>s.quantity <= s.threshold).length === 0) && (
                <div className="col-span-full h-full flex flex-col items-center justify-center py-20 opacity-20">
                   <CheckCircle2 className="w-16 h-16 mb-4" />
                   <p className="text-sm font-bold uppercase tracking-widest">Tous les stocks sont à jour</p>
                </div>
              )}
           </div>
        </ChartBox>
      </div>

      {/* 4. BUSINESS INSIGHTS */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 bg-stone-900 p-8 rounded-[40px] text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10"><TrendingUp className="w-32 h-32" /></div>
          <div className="z-10">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gold/60">Insight Stratégique</span>
            <h4 className="text-2xl font-serif italic mt-4 leading-tight">Optimisation de l'activité.</h4>
            <p className="text-[11px] text-stone-400 mt-4 leading-relaxed italic">"Envisagez d'augmenter la fréquence des séances de Galop 4-7, la demande est forte."</p>
          </div>
        </div>

        <ChartBox title="Répartition par Niveau" description="Segmentation Galops" className="lg:col-span-3">
           <ResponsiveContainer width="100%" height={300}>
              <ReBarChart data={[0,1,2,3,4,5,6,7].map(g => ({
                name: `G${g}`,
                count: members?.filter((m:any)=>(m.galop||0)===g).length || 0
              }))}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                  cursor={{ fill: 'transparent' }}
                />
                <Bar name="Cavaliers" dataKey="count" fill="#1B3022" radius={[4, 4, 0, 0]} barSize={40} />
              </ReBarChart>
           </ResponsiveContainer>
        </ChartBox>
      </div>

    </motion.div>
  );
};
>>>>>>> f8b234e26f3b17821c42fff1f15a68ce7993c93f
