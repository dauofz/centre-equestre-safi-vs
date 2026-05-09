import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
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
  Plus, 
  Activity, 
  FileText, 
  Share2, 
  ShieldAlert, 
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Search,
  Trophy,
  ShieldCheck,
  Database,
  Upload,
  Mail,
  MessageCircle
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import { Button } from '../ui/Button';
import { cn, exportToCSV } from '../../lib/utils';
import { useResponsive } from '../../hooks/useResponsive';
import { runFullSeeder } from '../../seeders/fullSeeder';

// --- Sub-Components ---
interface StatCardProps {
  title: string;
  value: string | number;
  change: string;
  icon: any;
  trend: 'up' | 'down';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, change, icon: Icon, trend }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="bg-white/40 backdrop-blur-xl border border-white/20 p-6 rounded-[32px] shadow-sm flex flex-col gap-4 relative overflow-hidden group"
  >
    <div className="flex justify-between items-start">
      <div className="w-12 h-12 rounded-2xl bg-olive/10 flex items-center justify-center text-olive group-hover:bg-olive group-hover:text-cream transition-all duration-500">
        <Icon className="w-6 h-6" />
      </div>
      <div className={cn(
        "px-2 py-1 rounded-full text-[10px] font-black tracking-wider flex items-center gap-1",
        trend === 'up' ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
      )}>
        {trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
        {change}
      </div>
    </div>
    <div>
      <p className="text-olive/60 text-[clamp(0.6rem,1.2vw,0.75rem)] uppercase tracking-[0.2em] font-bold mb-1">{title}</p>
      <h3 className="text-[clamp(1.5rem,4vw,2.25rem)] font-serif italic text-olive">{value}</h3>
    </div>
    <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-olive/5 rounded-full blur-2xl group-hover:bg-gold/10 transition-colors opacity-0 group-hover:opacity-100" />
  </motion.div>
);

interface DashboardModuleProps {
  roleKPIs: any[];
  revenueData: any[];
  criticalAlerts: any[];
  filteredMembers: any[];
  searchMember: string;
  setSearchMember: (v: string) => void;
  onEditMember: (m: any) => void;
  onImportMembers?: (file: File) => void;
  onNavigate?: (moduleId: string) => void;
  onFullExport?: () => void;
  onFullImport?: (file: File) => void;
  onSeedSuccess?: () => void;
  onSeedError?: (err: string) => void;
  onRecoveryAction?: (memberId: string, method: 'whatsapp' | 'email') => Promise<boolean>;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({
  roleKPIs,
  revenueData,
  criticalAlerts,
  filteredMembers,
  searchMember,
  setSearchMember,
  onEditMember,
  onImportMembers,
  onNavigate,
  onFullExport,
  onFullImport,
  onSeedSuccess,
  onSeedError,
  onRecoveryAction
}) => {
  const { t } = useTranslation();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const fullImportRef = React.useRef<HTMLInputElement>(null);
  const { isMobile } = useResponsive();
  const [isSeeding, setIsSeeding] = React.useState(false);
  const [chartType, setChartType] = React.useState<'area' | 'bar'>('area');

  const handleWhatsApp = (phone: string, label: string) => {
    const msg = encodeURIComponent(`Bonjour, nous vous contactons concernant un impayé : ${label}. Merci de régulariser au plus vite.`);
    window.open(`https://wa.me/${phone?.replace(/\+/g, '')}?text=${msg}`, '_blank');
  };

  const handleEmail = (email: string, label: string) => {
    const subject = encodeURIComponent("Rappel de paiement - Centre Équestre");
    const body = encodeURIComponent(`Bonjour, \n\nCeci est un rappel concernant l'impayé suivant : ${label}.\n\nMerci de nous contacter pour régulariser votre situation.\n\nCordialement,\nL'équipe du Centre.`);
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
  };

  const handleSeed = async () => {
    setIsSeeding(true);
    try {
      await runFullSeeder();
      if (onSeedSuccess) {
        onSeedSuccess();
      }
    } catch (e: any) {
      console.error(e);
      if (onSeedError) {
        onSeedError(e.message || 'Error');
      }
    } finally {
      setIsSeeding(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onImportMembers) {
      onImportMembers(file);
    }
  };

  const handleFullImportChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onFullImport) {
      onFullImport(file);
    }
  };

  return (
    <motion.div 
      key="dashboard"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col gap-4 md:gap-8"
    >
      {/* Full Init Banner */}
      <div className="bg-olive p-8 rounded-[48px] text-cream flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl overflow-hidden relative group">
        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
          <Database className="w-16 h-16 md:w-32 md:h-32" />
        </div>
        <div className="relative z-10 flex flex-col gap-2 text-center md:text-left">
          <h2 className="text-2xl md:text-3xl font-serif italic">{t('fullInit') || 'Initialisation Complète'}</h2>
          <p className="text-[10px] md:text-sm text-cream/60 uppercase tracking-widest font-black">
            {t('backupRestoreHint') || 'Sauvegardez ou restaurez l\'intégralité des données du centre (JSON)'}
          </p>
        </div>
        <div className="relative z-10 flex flex-wrap gap-4 w-full md:w-auto">
          <input 
            type="file" 
            ref={fullImportRef}
            className="hidden" 
            accept=".json"
            onChange={handleFullImportChange}
          />
          <Button 
            onClick={handleSeed}
            disabled={isSeeding}
            className={cn(
              "flex-1 md:flex-none px-8 py-5 rounded-3xl text-[10px] uppercase font-black tracking-widest border transition-all shadow-lg",
              isSeeding ? "bg-stone-100 text-stone-400 border-stone-200" : "bg-emerald-500/20 hover:bg-emerald-500/40 text-emerald-400 border-emerald-500/30"
            )}
          >
            <Database className={cn("w-4 h-4 mr-2", isSeeding && "animate-spin")} /> 
            {isSeeding ? t('seedingInProgress') || 'Simulation...' : t('seedData') || 'Simuler Données'}
          </Button>
          <Button 
            onClick={() => fullImportRef.current?.click()}
            className="flex-1 md:flex-none px-8 py-5 rounded-3xl bg-white/10 hover:bg-white/20 text-cream text-[10px] uppercase font-black tracking-widest border border-white/10"
          >
            <Upload className="w-4 h-4 mr-2" /> {t('importData')}
          </Button>
          <Button 
            onClick={onFullExport}
            className="flex-1 md:flex-none px-8 py-5 rounded-3xl bg-gold text-olive text-[10px] uppercase font-black tracking-widest hover:bg-cream transition-all shadow-xl"
          >
            <Download className="w-4 h-4 mr-2" /> {t('exportData')}
          </Button>
        </div>
      </div>

      {/* KPIs - Responsive Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {roleKPIs.map((kpi) => (
          <StatCard 
            key={kpi.id}
            title={kpi.title} 
            value={kpi.value} 
            change={kpi.change} 
            icon={kpi.icon} 
            trend={kpi.trend} 
          />
        ))}
      </div>

      {/* Mobile/Tablet Quick Access - Module Grid */}
      <div className="lg:hidden">
        <div className="flex items-center justify-between mb-4 px-2">
          <h4 className="label-text">{t('quickAccess') || 'Accès Rapides'}</h4>
        </div>
        <div className="grid grid-cols-2 xs:grid-cols-3 gap-3 md:gap-4">
          {[
            { id: 'horses', label: t('horsesModule'), icon: Activity },
            { id: 'planning', label: t('planningModule'), icon: Calendar },
            { id: 'finances', label: t('financeModule'), icon: DollarSign },
            { id: 'members', label: t('membersModule'), icon: Users },
            { id: 'stocks', label: t('stocksModule'), icon: Package },
            { id: 'comm', label: t('newsLabel'), icon: Share2 }
          ].map((link) => (
            <button
               key={link.id}
               onClick={() => onNavigate?.(link.id)}
               className="flex flex-col items-center gap-3 p-[clamp(1rem,3vw,1.5rem)] rounded-2xl bg-white border border-olive/5 shadow-sm active:scale-95 transition-all text-olive"
            >
               <div className="w-[clamp(2.5rem,5vw,3rem)] h-[clamp(2.5rem,5vw,3rem)] rounded-xl bg-olive/5 flex items-center justify-center text-gold">
                 <link.icon className="w-5 h-5 md:w-6 md:h-6" />
               </div>
               <span className="btn-text font-black text-center leading-tight">
                 {link.label}
               </span>
            </button>
          ))}
        </div>
      </div>

      {/* Large Chart & Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 md:gap-8">
        <div className="xl:col-span-2 glass-card p-[clamp(1rem,4vw,2rem)] min-h-[350px] sm:h-[450px] flex flex-col">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <h4 className="text-[clamp(1.25rem,3.5vw,1.75rem)] font-serif italic text-olive">{t('financeModule')}</h4>
              <p className="label-text !tracking-widest mt-1">{t('systemGenerated')}</p>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <div className="flex bg-olive/5 p-1 rounded-xl">
                <button 
                  onClick={() => setChartType('area')}
                  className={cn("px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all", chartType === 'area' ? "bg-white text-olive shadow-sm" : "text-olive/40 hover:text-olive")}
                >
                  Area
                </button>
                <button 
                  onClick={() => setChartType('bar')}
                  className={cn("px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all", chartType === 'bar' ? "bg-white text-olive shadow-sm" : "text-olive/40 hover:text-olive")}
                >
                  Bar
                </button>
              </div>
              <Button 
                variant="ghost" 
                className="px-[clamp(1rem,3vw,1.5rem)] py-[clamp(0.5rem,1.5vw,0.75rem)] text-xs border-olive/10"
                onClick={() => exportToCSV(revenueData, 'revenue_report')}
              >
                <Download className="w-4 h-4 mr-2" /> {t('exportCSV')}
              </Button>
            </div>
          </div>
          <div className="flex-1 min-h-[300px] w-full cursor-pointer">
            <ResponsiveContainer width="100%" height="100%" minHeight={300}>
              {chartType === 'area' ? (
                <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: isMobile ? -30 : 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4A5D23" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#4A5D23" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#4A5D2305" />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={isMobile ? false : { fill: '#4A5D2340', fontSize: 10, fontWeight: 'bold' }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    hide={isMobile}
                    tick={{ fill: '#4A5D2340', fontSize: 10, fontWeight: 'bold' }}
                  />
                  <Tooltip 
                    cursor={{ stroke: '#4A5D2320', strokeWidth: 2 }}
                    contentStyle={{ 
                      backgroundColor: '#FFF', 
                      border: '1px solid #4A5D2310', 
                      borderRadius: '24px',
                      boxShadow: '0 20px 40px rgba(74, 93, 35, 0.1)',
                      padding: '16px'
                    }}
                    itemStyle={{ color: '#4A5D23', fontWeight: '900', fontSize: '14px' }}
                    labelStyle={{ color: '#4A5D2340', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}
                    formatter={(val: number) => [`${val.toLocaleString()} DH`, t('revenue')]}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#4A5D23" 
                    strokeWidth={4}
                    fillOpacity={1} 
                    fill="url(#colorRev)" 
                    animationDuration={1500}
                    activeDot={{ r: 8, stroke: '#FFF', strokeWidth: 4, fill: '#4A5D23' }}
                  />
                </AreaChart>
              ) : (
                <BarChart data={revenueData} margin={{ top: 10, right: 10, left: isMobile ? -30 : 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#4A5D2305" />
                  <XAxis 
                    dataKey="month" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={isMobile ? false : { fill: '#4A5D2340', fontSize: 10, fontWeight: 'bold' }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    hide={isMobile}
                    tick={{ fill: '#4A5D2340', fontSize: 10, fontWeight: 'bold' }}
                  />
                  <Tooltip 
                    cursor={{ fill: '#4A5D2305' }}
                    contentStyle={{ backgroundColor: '#FFF', border: 'none', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                  />
                  <Bar 
                    dataKey="revenue" 
                    fill="#4A5D23" 
                    radius={[10, 10, 0, 0]} 
                    barSize={isMobile ? 15 : 30}
                    onClick={() => onNavigate?.('finances')}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* REFINED NERVE CENTER: Management Alerts */}
        <div className="bg-white/40 backdrop-blur-xl border border-white/20 p-6 md:p-8 rounded-[40px] shadow-sm flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h4 className="text-lg md:text-xl font-serif italic text-olive">{t('alertsTitle')}</h4>
            <div className="flex items-center gap-2">
               <span className="px-2 py-0.5 bg-rose-500 text-white text-[8px] font-black rounded-full animate-pulse">
                 {criticalAlerts.length}
               </span>
               <Bell className="w-5 h-5 text-gold shrink-0" />
            </div>
          </div>
          
          <div className="flex flex-wrap gap-1.5 mb-2">
            {[
              { id: 'horses', icon: Activity, moduleId: 'horses' },
              { id: 'riders', icon: Users, moduleId: 'members' },
              { id: 'stock', icon: Package, moduleId: 'stocks' },
              { id: 'finance', icon: DollarSign, moduleId: 'finances' },
              { id: 'comps', icon: Trophy, moduleId: 'planning' },
              { id: 'staff', icon: ShieldCheck, moduleId: 'users' },
              { id: 'safety', icon: ShieldAlert, moduleId: 'config' },
            ].map(cat => (
              <button 
                key={cat.id} 
                onClick={() => onNavigate?.(cat.moduleId)}
                className="group flex flex-1 sm:flex-initial items-center justify-center gap-2 px-2 py-1.5 rounded-xl bg-white border border-olive/5 hover:border-gold transition-all"
              >
                <cat.icon className="w-3 h-3 text-olive/20 group-hover:text-gold" />
                <span className="text-[7px] uppercase font-black tracking-widest text-olive/40 hidden xs:inline">{t(`alertCategory${cat.id.charAt(0).toUpperCase() + cat.id.slice(1)}`)}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-4 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
            {criticalAlerts.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle2 className="w-12 h-12 text-emerald-500/20 mx-auto mb-4" />
                <p className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('systemHealthy')}</p>
              </div>
            ) : (
              criticalAlerts.map((alert, idx) => (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  key={idx} 
                  onClick={() => {
                    if (alert.category === 'horses') onNavigate?.('horses');
                    if (alert.category === 'riders') onNavigate?.('members');
                    if (alert.category === 'stock') onNavigate?.('stocks');
                    if (alert.category === 'finance') onNavigate?.('finances');
                    if (alert.category === 'staff') onNavigate?.('users');
                  }}
                  className={cn(
                    "flex items-start gap-4 p-4 rounded-[24px] bg-white border-l-4 transition-all hover:scale-[1.03] cursor-pointer group relative shadow-sm",
                    alert.severity === 'critical' ? "border-rose-500" : "border-amber-400"
                  )}
                >
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110",
                    alert.severity === 'critical' ? "bg-rose-50 text-rose-500" : "bg-amber-50 text-amber-600"
                  )}>
                    {alert.category === 'horses' && <Activity className="w-5 h-5" />}
                    {alert.category === 'riders' && <Users className="w-5 h-5" />}
                    {alert.category === 'stock' && <Package className="w-5 h-5" />}
                    {alert.category === 'finance' && <DollarSign className="w-5 h-5" />}
                    {alert.category === 'comps' && <Trophy className="w-5 h-5" />}
                    {alert.category === 'staff' && <ShieldCheck className="w-5 h-5" />}
                    {alert.category === 'safety' && <ShieldAlert className="w-5 h-5" />}
                    {!alert.category && <AlertTriangle className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                       <span className="text-[7px] uppercase font-black tracking-widest text-olive/20 truncate">
                         {alert.category ? t(`alertCategory${alert.category.charAt(0).toUpperCase() + alert.category.slice(1)}`) : 'System'}
                       </span>
                    </div>
                    <p className="text-[11px] font-bold text-olive/80 leading-tight group-hover:text-gold transition-colors line-clamp-2">{alert.label}</p>
                    
                    {alert.lastRecoveryAction && (
                      <p className="mt-1 text-[8px] font-black uppercase text-gold/60 italic">
                        Dernière relance : {alert.lastRecoveryAction.method} le {alert.lastRecoveryAction.date?.toDate?.().toLocaleDateString() || new Date(alert.lastRecoveryAction.date).toLocaleDateString()}
                      </p>
                    )}

                    {alert.type === 'unpaid' && (
                      <div className="mt-4 flex items-center gap-2">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleWhatsApp(alert.memberPhone, alert.label);
                            onRecoveryAction?.(alert.memberId, 'whatsapp');
                          }}
                          className="px-3 py-2 rounded-xl bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest hover:bg-emerald-100 transition-all flex items-center gap-2 shadow-sm border border-emerald-100"
                        >
                          <MessageCircle className="w-3 h-3" /> WhatsApp
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEmail(alert.memberEmail, alert.label);
                            onRecoveryAction?.(alert.memberId, 'email');
                          }}
                          className="px-3 py-2 rounded-xl bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest hover:bg-blue-100 transition-all flex items-center gap-2 shadow-sm border border-blue-100"
                        >
                          <Mail className="w-3 h-3" /> Email
                        </button>
                      </div>
                    )}

                    <div className="mt-2 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-all transform translate-y-1 group-hover:translate-y-0">
                      <span className="text-[8px] font-bold text-olive/30 uppercase shrink-0">{alert.date || 'Jan 15'}</span>
                      <button className="text-[8px] font-black uppercase tracking-widest text-gold hover:text-olive flex items-center gap-1 transition-colors ml-2">
                        {t('actions')} <ChevronRight className="w-2 h-2 shrink-0" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
          
          <Button 
            variant="outline" 
            className="mt-auto w-full border-dashed border-2 hover:border-gold group rounded-2xl"
            onClick={() => fileInputRef.current?.click()}
          >
            <Plus className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform" /> {t('importExport')}
          </Button>
        </div>
      </div>

      {/* Recruitment List - Responsive: Table on Desktop, Cards on Mobile */}
      <div className="glass-card p-6 sm:p-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
          <h4 className="text-xl sm:text-2xl font-serif italic text-olive">{t('membersModule')}</h4>
          <div className="flex items-center gap-4 bg-cream/50 px-4 py-2 rounded-full border border-olive/10 w-full md:w-auto">
            <Search className="w-4 h-4 text-olive/40" />
            <input 
              type="text" 
              value={searchMember}
              onChange={(e) => setSearchMember(e.target.value)}
              placeholder={t('searchMember')} 
              className="bg-transparent border-none focus:ring-0 text-sm italic placeholder:text-olive/30 grow md:w-48"
            />
          </div>
        </div>

        {/* Mobile: Grid of Cards */}
        <div className="grid grid-cols-1 gap-4 sm:hidden">
          {filteredMembers.slice(0, 5).map((m) => (
            <div key={m.uid} className="p-4 rounded-2xl bg-white border border-olive/5 flex flex-col gap-3 shadow-sm active:bg-cream/50 transition-colors" onClick={() => onEditMember(m)}>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-olive/5 flex items-center justify-center font-serif italic text-olive border border-olive/10 group-hover:bg-gold/20 transition-colors">
                    {m.displayName?.[0] || 'U'}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-olive">{m.displayName}</p>
                    <p className="text-[10px] text-olive/40">{m.type === 'minor' ? t('minor') : t('adult')}</p>
                  </div>
                </div>
                <div className={cn(
                  "px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest",
                  m.status === 'active' ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600 shadow-sm"
                )}>
                  {m.status === 'active' ? 'Actif' : 'En attente'}
                </div>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-olive/5">
                <div className="flex items-center gap-2">
                   <Trophy className="w-3 h-3 text-gold/40" />
                   <span className="text-[10px] uppercase font-black text-olive/30 tracking-widest">Galop {m.galop || 0}</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gold" />
              </div>
            </div>
          ))}
        </div>

        {/* Tablet & Desktop: Table */}
        <div className="hidden sm:block table-wrapper">
          <table className="responsive-table">
            <thead>
              <tr className="border-b border-olive/5">
                <th className="pb-4 px-4 text-[10px] uppercase tracking-widest font-black text-olive/40">{t('fullName')}</th>
                <th className="pb-4 px-4 text-[10px] uppercase tracking-widest font-black text-olive/40">{t('memberType')}</th>
                <th className="pb-4 px-4 text-[10px] uppercase tracking-widest font-black text-olive/40">{t('galopLevel')}</th>
                <th className="pb-4 px-4 text-[10px] uppercase tracking-widest font-black text-olive/40">{t('activationStatus')}</th>
                <th className="pb-4 px-4 text-[10px] uppercase tracking-widest font-black text-olive/40 text-right">{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.slice(0, 5).map((m) => (
                <tr key={m.uid} className="group hover:bg-olive/[0.02] transition-colors border-b border-olive/5 last:border-0">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-olive/5 flex items-center justify-center font-serif italic text-olive border border-olive/10 group-hover:bg-gold/20 transition-colors shrink-0">
                        {m.displayName?.[0] || 'U'}
                      </div>
                      <span className="font-bold text-olive">{m.displayName}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className="px-3 py-1 rounded-full bg-sand text-olive text-[10px] font-black uppercase tracking-wider">
                      {m.type === 'minor' ? t('minor') : t('adult')}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="font-mono text-xs text-olive/60">G{m.galop || 0}</span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        "w-1.5 h-1.5 rounded-full shrink-0", 
                        m.status === 'active' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : 
                        m.status === 'archived' ? "bg-olive/20" : "bg-amber-500 animate-pulse"
                      )} />
                      <span className="text-[10px] uppercase tracking-widest font-black text-olive/60">
                        {m.status === 'active' ? t('activeMember') : 
                         m.status === 'archived' ? t('archived') : t('pendingActivation')}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button 
                      onClick={() => onEditMember(m)}
                      className="w-10 h-10 rounded-xl bg-olive/5 hover:bg-gold hover:text-white transition-all inline-flex items-center justify-center"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredMembers.length === 0 && (
          <div className="py-12 text-center text-[10px] uppercase font-black tracking-widest text-olive/20 italic">
            {t('noData')}
          </div>
        )}
      </div>
    </motion.div>
  );
};
