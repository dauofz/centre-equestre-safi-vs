import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { MotionLazy } from '../ui/MotionLazy';
import { 
  TrendingUp, 
  DollarSign, 
  Users, 
  Calendar, 
  Filter, 
  Download, 
  Activity,
  Package,
  Trophy as HorseIcon,
  AlertTriangle,
  CheckCircle2,
  Target
} from '../ui/Icon';
import Chart from '../ui/Chart';
import {
  DndContext,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  restrictToWindowEdges,
} from '../ui/DnDKit';

import { Button } from '../ui/Button';
import { cn, exportToCSV, parseDate } from '../../lib/utils';
import { useNotifications } from '../../context/NotificationContext';
import { SortableKPI } from './shared/SortableKPI';
import { ChartBox } from './analytics/ChartBox';

export const AnalyticsModule: React.FC<any> = ({
  transactions, members, lessons, horses, stocks, revenueData, 
  kpiOrder, setKpiOrder
}) => {
  const { t } = useTranslation();
  const { showNotification } = useNotifications();
  const [timeRange, setTimeRange] = useState('year');
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [kpiCols, setKpiCols] = useState(6);
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [filterHorseType, setFilterHorseType] = useState<'all' | 'club' | 'private' | 'ponies'>('all');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const filteredData = useMemo(() => {
    if (!revenueData) return [];
    return revenueData;
  }, [revenueData]);

  const stats = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();

    const targetTransactions = transactions?.filter((tx: any) => {
      const d = parseDate(tx.date);
      if (!d) return false;
      return d.getFullYear() === currentYear;
    }) || [];

    const totalCA = targetTransactions.filter((tx: any) => (tx.type === 'invoice' || tx.type === 'payment') && tx.status === 'paid').reduce((sum: number, tx: any) => sum + (tx.totalTTC || tx.amount || 0), 0);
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
    const unpaid = transactions?.filter((tx: any) => tx.status === 'unpaid').reduce((sum: number, tx: any) => sum + (tx.totalTTC || tx.amount || 0), 0) || 0;

    return {
      ca: totalCA, caTrend: "+12%", activeMembers, membersTrend: "Stable",
      occupationRate, criticalStocks, sickHorses, horsesCount: filteredHorses.length,
      unpaid, insight: "Optimisation de l'activité. Concentration au Galop 4."
    };
  }, [transactions, members, lessons, horses, stocks, filterHorseType]);

  const baseKPIs = useMemo(() => [
    { id: 'ca', title: "Chiffre d'Affaires", value: stats.ca.toLocaleString(), trend: stats.caTrend, icon: DollarSign, suffix: "DH", color: "olive" },
    { id: 'occupation', title: "Taux Occupation", value: `${stats.occupationRate}%`, trend: "+5%", icon: Target, color: "gold" },
    { id: 'members', title: "Membres Actifs", value: stats.activeMembers, trend: stats.membersTrend, icon: Users, color: "blue" },
    { id: 'unpaid', title: "Impayés Globaux", value: stats.unpaid.toLocaleString(), trend: "-2%", icon: Activity, suffix: "DH", color: "rose" },
    { id: 'health', title: "Santé Cavalerie", value: `${stats.horsesCount - stats.sickHorses}/${stats.horsesCount}`, trend: "Stable", icon: HorseIcon, color: "emerald" },
    { id: 'stocks', title: "Alertes Stocks", value: stats.criticalStocks, trend: stats.criticalStocks > 0 ? "Urgences" : "OK", icon: Package, color: "amber" }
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
    <MotionLazy component="motion.div" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col gap-10 pb-20">
      
      {/* HEADER & FILTERS */}
      <div className="flex flex-col items-center gap-6 text-center">
        <div className="space-y-2">
          <h2 className="text-[clamp(1.5rem,5vw,2.5rem)] font-serif italic text-olive">Cockpit de Pilotage</h2>
          <p className="text-[10px] uppercase font-black tracking-[0.4em] text-gold pl-2">Analytics Premium Powered by CES Intelligence</p>
        </div>
        
        <div className="flex flex-wrap gap-3 items-center justify-center bg-white/60 backdrop-blur-md p-4 rounded-[32px] border border-white/40 shadow-sm">
          <div className="flex items-center gap-3 bg-stone-50/50 p-1 rounded-xl mr-2 border border-stone-100">
             {[3, 4, 6].map(cols => (
               <button key={cols} onClick={() => setKpiCols(cols)} className={cn("w-8 h-8 rounded-lg flex items-center justify-center transition-all text-[10px] font-bold", kpiCols === cols ? "bg-white text-olive shadow-sm" : "text-stone-300 hover:text-stone-500")}>
                 {cols}
               </button>
             ))}
          </div>
          <select value={timeRange} onChange={(e) => setTimeRange(e.target.value)} className="bg-stone-50 border-none rounded-xl text-[10px] font-black uppercase px-4 py-2 tracking-widest cursor-pointer">
            <option value="year">Année en cours</option>
            <option value="last12">12 derniers mois</option>
          </select>
          <Button variant="outline" onClick={() => setIsFiltersOpen(!isFiltersOpen)} className="border-stone-200 text-[10px] font-black uppercase px-6">
            <Icon name="Filter" className="w-4 h-4 mr-2" /> {isFiltersOpen ? "Fermer Filtres" : "Filtres Avancés"}
          </Button>
          <Button onClick={() => exportToCSV(transactions, 'full_report')} className="bg-olive text-cream hover:bg-stone-800 text-[10px] font-black uppercase px-6">
            <Icon name="Download" className="w-4 h-4 mr-2" /> Rapport Complet
          </Button>
        </div>

        <AnimatePresence>
          {isFiltersOpen && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden w-full max-w-4xl">
              <div className="bg-white/80 backdrop-blur-xl border border-white/40 rounded-[32px] p-8 mt-4 grid grid-cols-1 md:grid-cols-3 gap-6 text-left shadow-2xl">
                 <div className="md:col-span-3 pt-6 border-t border-stone-100 flex justify-end gap-4">
                    <button onClick={() => setIsFiltersOpen(false)} className="text-[10px] font-black uppercase tracking-widest text-rose-500 hover:underline">Annuler</button>
                    <Button onClick={() => setIsFiltersOpen(false)} className="bg-olive text-cream px-8 py-3 rounded-2xl text-[10px] font-black uppercase">Appliquer l'analyse</Button>
                 </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 1. KPIs RIBBON */}
      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEndKPI} modifiers={[restrictToWindowEdges]}>
        <SortableContext items={orderedKPIs.map(k => k.id)} strategy={rectSortingStrategy}>
          <div className={cn("grid gap-4 transition-all duration-500", kpiCols === 3 ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : kpiCols === 4 ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6")}>
            {orderedKPIs.map((kpi: any) => (
              <SortableKPI key={kpi.id} kpi={kpi} />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {/* 2. FINANCIAL & ACTIVITY FLOWS */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <ChartBox title="Santé Financière" description="Flux de trésorerie mensuels" icon={DollarSign}>
          <ResponsiveContainer width="100%" height={350}>
            <Chart component="ComposedChart" data={filteredData} margin={{ bottom: 60 }}>
              <Chart component="CartesianGrid" strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
              <Chart component="XAxis" dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#A0A0A0', fontSize: 10, fontWeight: '900' }} interval={0} angle={-20} textAnchor="end" dy={15} />
              <Chart component="YAxis" axisLine={false} tickLine={false} tick={{ fill: '#A0A0A0', fontSize: 11 }} />
              <Chart component="Tooltip" contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }} />
              <Chart component="Legend" verticalAlign="top" align="right" height={40} />
              <Chart component="Bar" name="Recettes" dataKey="revenue" fill="#1B3022" radius={[4, 4, 0, 0]} barSize={20} />
              <Chart component="Bar" name="Dépenses" dataKey="expenses" fill="#C5A059" radius={[4, 4, 0, 0]} barSize={20} opacity={0.6} />
              <Chart component="Line" name="Solde Net" type="monotone" dataKey="net" stroke="#8B9D67" strokeWidth={3} dot={{ r: 4, fill: '#8B9D67' }} />
            </Chart>
          </ResponsiveContainer>
        </ChartBox>

        <ChartBox title="Dynamique d'Activité" description="Volume de séances et nouvelles adhésions" icon={Activity}>
          <ResponsiveContainer width="100%" height={350}>
            <Chart component="AreaChart" data={filteredData} margin={{ bottom: 60 }}>
              <defs><linearGradient id="colorSeances" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#1B3022" stopOpacity={0.1}/><stop offset="95%" stopColor="#1B3022" stopOpacity={0}/></linearGradient></defs>
              <Chart component="CartesianGrid" strokeDasharray="3 3" vertical={false} stroke="#F0F0F0" />
              <Chart component="XAxis" dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#A0A0A0', fontSize: 10, fontWeight: '900' }} interval={0} angle={-20} textAnchor="end" dy={15} />
              <Chart component="YAxis" axisLine={false} tickLine={false} tick={{ fill: '#A0A0A0', fontSize: 11 }} />
              <Chart component="Tooltip" />
              <Chart component="Legend" verticalAlign="top" align="right" height={40} />
              <Chart component="Area" name="Séances réalisées" type="monotone" dataKey="realized" stroke="#1B3022" fillOpacity={1} fill="url(#colorSeances)" strokeWidth={3} />
              <Chart component="Bar" name="Nouveaux Adhérents" dataKey="inscriptions" fill="#C5A059" barSize={12} radius={[2, 2, 0, 0]} />
            </Chart>
          </ResponsiveContainer>
        </ChartBox>
      </div>

      {/* 3. CAVALERIE & STOCKS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <ChartBox title="État de la Cavalerie" description="Disponibilité et santé" icon={HorseIcon}>
          <div className="h-full flex flex-col justify-center">
            <ResponsiveContainer width="100%" height={250}>
              <Chart component="PieChart">
                <Chart component="Pie" data={[{ name: 'Actifs', value: horses?.filter((h:any)=>h.status==='Active').length || 0 }, { name: 'Repos', value: horses?.filter((h:any)=>h.status==='Resting').length || 0 }, { name: 'Blessés', value: horses?.filter((h:any)=>h.status==='Injured' || h.status==='Sick').length || 0 }]} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  <Chart component="Cell" fill="#1B3022" />
                  <Chart component="Cell" fill="#C5A059" />
                  <Chart component="Cell" fill="#f43f5e" />
                </Chart>
                <Chart component="Tooltip" />
              </Chart>
            </ResponsiveContainer>
          </div>
        </ChartBox>

        <ChartBox title="Niveaux de Stocks" description="Articles sous le seuil critique" className="lg:col-span-2" icon={Package}>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {stocks?.filter((s:any)=>s.quantity <= s.threshold).map((item: any) => (
                <div key={item.id} className="flex items-center justify-between p-4 bg-stone-50 rounded-2xl border border-stone-100 hover:border-amber-200 transition-colors">
                   <div className="flex items-center gap-4">
                      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", item.quantity === 0 ? "bg-rose-100 text-rose-600" : "bg-amber-100 text-amber-600")}>
                         <Icon name="AlertTriangle" className="w-5 h-5" />
                      </div>
                      <h6 className="text-sm font-bold text-stone-800 line-clamp-1">{item.name}</h6>
                   </div>
                   <div className="text-right">
                      <div className="text-xs font-black text-rose-600">{item.quantity} {item.unit}</div>
                   </div>
                </div>
              ))}
           </div>
        </ChartBox>
      </div>

    </MotionLazy>
  );
};
