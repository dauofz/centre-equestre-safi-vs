import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Search, Plus, ShieldCheck, Lock, LayoutGrid, List, Download, Upload } from 'lucide-react';
import { ActionMenu } from '../ui/ActionMenu';
import { Button } from '../ui/Button';
import { cn, sortData, exportToCSV } from '../../lib/utils';
import { ModuleControls } from '../ui/ModuleControls';

interface Member {
  uid: string;
  displayName: string;
  email: string;
  roles?: string[];
  modules?: string[];
  status?: string;
}

interface StaffModuleProps {
  filteredStaff: Member[];
  searchStaff: string;
  setSearchStaff: (v: string) => void;
  onEditStaff: (s: any) => void;
  onDeleteStaff: (uid: string) => void;
  sidebarItems: any[];
  onImport?: (file: File) => void;
  allStaff: Member[];
  customRoles?: any[];
}

export const StaffModule: React.FC<StaffModuleProps> = ({
  filteredStaff,
  searchStaff,
  setSearchStaff,
  onEditStaff,
  onDeleteStaff,
  sidebarItems,
  onImport,
  allStaff,
  customRoles = []
}) => {
  const { t } = useTranslation();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = React.useState('displayName');
  const [activeFilters, setActiveFilters] = React.useState({
    role: '',
    status: ''
  });

  const filtered = sortData(filteredStaff.filter(s => {
    const searchLower = (searchStaff || '').toLowerCase();
    const matchesSearch = (s.displayName?.toLowerCase() || '').includes(searchLower) ||
                         (s.email?.toLowerCase() || '').includes(searchLower);
    
    if (!matchesSearch) return false;

    if (activeFilters.role && !s.roles?.includes(activeFilters.role)) return false;
    if (activeFilters.status && s.status !== activeFilters.status) return false;

    return true;
  }), sortBy);
  const sortOptions = [
    { id: 'displayName', label: t('sort_name') },
    { id: 'role', label: t('sort_type') },
    { id: 'createdAt', label: t('sort_date') },
  ];

  return (
    <motion.div 
      key="users"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-4"
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file && onImport) onImport(file);
        }}
        className="hidden" 
        accept=".csv,.json"
      />
      <ModuleControls 
        title={t('staffAccounts')}
        viewMode={viewMode}
        setViewMode={setViewMode}
        search={searchStaff}
        setSearch={setSearchStaff}
        sortBy={sortBy}
        setSortBy={setSortBy}
        sortOptions={sortOptions}
        placeholder={t('searchStaff') || t('admin.searchStaff') || "Rechercher un membre du staff..."}
        count={filtered.length}
        countLabel={t('staffAccountsCount')}
        actions={
          <div className="flex gap-2 w-full sm:w-auto">
            <Button 
              variant="outline" 
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 text-[10px] items-center"
            >
              <Plus className="w-3 h-3 mr-2" /> {t('importData')}
            </Button>
            <Button 
              variant="outline" 
              onClick={() => exportToCSV(allStaff, 'staff')}
              className="px-4 py-2 text-[10px] items-center"
            >
              <Download className="w-3 h-3 mr-2" /> {t('exportData')}
            </Button>
            <Button onClick={() => onEditStaff({ roles: ['manager'], status: 'active' })} className="px-6 py-2 bg-olive text-white rounded-xl text-[10px] grow sm:grow-0">
              <Plus className="w-3 h-3 mr-2" /> {t('createStaffAccess')}
            </Button>
          </div>
        }
      />

      {/* FILTRES AVANCÉS */}
      <div className="bg-white/60 backdrop-blur-md rounded-[32px] p-6 border border-white/40 shadow-sm space-y-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-gold" />
            <span className="text-[10px] uppercase font-black tracking-widest text-olive/60">{t('admin:multiCriteriaFilters')}</span>
          </div>
          <button 
            type="button"
            onClick={() => setActiveFilters({
              role: '', status: ''
            })}
            className="text-[9px] font-black uppercase text-rose-500/60 hover:text-rose-500 transition-colors"
          >
            {t('admin:resetFilters')}
          </button>
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="md:col-span-2 flex items-center gap-4 bg-cream/30 px-6 py-3 rounded-2xl border border-olive/5">
            <Search className="w-5 h-5 text-olive/20 shrink-0" />
            <input 
              type="text" 
              value={searchStaff}
              onChange={(e) => setSearchStaff(e.target.value)}
              placeholder={t('searchStaff') || t('admin.searchStaff') || "Rechercher un membre du staff..."} 
              className="bg-transparent border-none focus:ring-0 text-sm font-medium placeholder:text-olive/20 w-full"
            />
          </div>
          <div className="md:col-span-2 space-y-1">
            <label className="text-[8px] uppercase font-black text-olive/30 ml-2">{t('admin:sortBy')}</label>
            <select 
              className="w-full bg-white/50 rounded-xl border-none text-[10px] font-bold p-2.5 focus:ring-1 focus:ring-gold"
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
            >
              {sortOptions.map(opt => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[8px] uppercase font-black text-olive/30 ml-2">{t('role') || 'Rôle'}</label>
            <select 
              className="w-full bg-white/50 rounded-xl border-none text-[10px] font-bold p-2.5 focus:ring-1 focus:ring-gold"
              value={activeFilters.role}
              onChange={e => setActiveFilters({...activeFilters, role: e.target.value})}
            >
              <option value="">{t('admin:allRoles')}</option>
              <option value="admin">{t('admin:administrator')}</option>
              <option value="manager">{t('admin:manager')}</option>
              <option value="instructor">{t('admin:instructor')}</option>
              <option value="secretary">{t('admin:secretary')}</option>
              {customRoles.map(r => (
                <option key={r.id} value={r.name}>{r.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[8px] uppercase font-black text-olive/30 ml-2">{t('status')}</label>
            <select 
              className="w-full bg-white/50 rounded-xl border-none text-[10px] font-bold p-2.5 focus:ring-1 focus:ring-gold"
              value={activeFilters.status}
              onChange={e => setActiveFilters({...activeFilters, status: e.target.value})}
            >
              <option value="">{t('admin:allStatuses')}</option>
              <option value="active">{t('active')}</option>
              <option value="archived">{t('archived')}</option>
            </select>
          </div>
        </div>
      </div>

      <div className={cn(
        viewMode === 'grid' 
          ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 3xl:grid-cols-5 gap-4 sm:gap-6"
          : "bg-white rounded-[40px] shadow-sm border border-olive/5 overflow-hidden"
      )}>
        {viewMode === 'grid' ? (
          filtered.map(s => (
            <motion.div 
              key={s.uid} 
              layout
              whileHover={{ y: -5 }}
              className="p-6 sm:p-8 rounded-[32px] sm:rounded-[40px] bg-white border border-olive/5 hover:border-gold transition-all group flex flex-col gap-4 sm:gap-6 shadow-sm hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-3xl bg-olive text-cream flex items-center justify-center font-serif text-xl sm:text-2xl italic shadow-lg shrink-0">
                    {s.displayName?.[0]}
                  </div>
                  <div className="min-w-0">
                    <h5 className="text-lg sm:text-xl font-bold text-olive mb-0.5 truncate">{s.displayName}</h5>
                    <p className="text-[10px] sm:text-xs text-olive/40 font-mono truncate">{s.email}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  {(s.roles || []).map((r: string) => {
                    const labelKey = `role_${r}`;
                    const label = t(labelKey);
                    return (
                      <span key={r} className="px-2.5 py-1 rounded-full bg-gold/10 text-gold text-[7px] sm:text-[8px] font-black uppercase tracking-widest whitespace-nowrap">
                        {label === labelKey ? r : label}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="p-4 bg-cream/40 rounded-2xl border border-olive/5">
                  <p className="text-[7px] sm:text-[8px] uppercase font-black text-ink/30 mb-2 tracking-widest">{t('activeModules')}</p>
                  <div className="flex flex-wrap gap-2">
                    {(s.modules || []).length > 0 ? (
                      s.modules?.map((m: string) => {
                        const Icon = sidebarItems.find((item: any) => item.id === m)?.icon || ShieldCheck;
                        return (
                          <div key={m} title={m} className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm border border-olive/5">
                            <Icon className="w-4 h-4 text-gold" />
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-[9px] sm:text-[10px] text-olive/30 italic">{t('roleHeritage')}</p>
                    )}
                  </div>
                </div>
                
                <div className="p-4 bg-olive/5 rounded-2xl border border-olive/5 flex flex-col justify-center">
                  <p className="text-[7px] sm:text-[8px] uppercase font-black text-ink/30 mb-2 tracking-widest">{t('lastActivity')}</p>
                  <p className="text-[10px] sm:text-xs font-bold text-olive">{t('today')}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-olive/5 mt-auto">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-emerald-500/40" />
                  <span className="text-[8px] font-black uppercase text-olive/30">{t('secureAccess')}</span>
                </div>
                  <div className="flex items-center gap-3">
                  <div className="flex items-center justify-end">
                    <ActionMenu 
                      variant="list"
                      onOpen={() => onEditStaff(s)}
                      onEdit={() => onEditStaff(s)}
                      onArchive={() => onEditStaff({...s, status: 'archived'})}
                      onDelete={() => onDeleteStaff(s.uid)}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-olive/[0.02] border-b border-olive/5">
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('name')}</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('email')}</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('roles')}</th>
                <th className="px-8 py-6 text-right text-[10px] font-black uppercase tracking-widest text-olive/40">{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.uid} className="border-b border-olive/5 hover:bg-olive/[0.01] transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-olive flex items-center justify-center font-serif text-lg italic text-cream border border-olive/10 transition-colors">
                        {s.displayName?.[0]}
                      </div>
                      <span className="font-bold text-olive">{s.displayName}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-sm text-olive/60 font-mono">{s.email}</td>
                  <td className="px-8 py-6">
                    <div className="flex flex-wrap gap-1">
                      {(s.roles || []).map((r: string) => {
                        const labelKey = `role_${r}`;
                        const label = t(labelKey);
                        return (
                          <span key={r} className="px-2 py-0.5 rounded-full bg-gold/10 text-gold text-[7px] font-black uppercase tracking-widest whitespace-nowrap">
                            {label === labelKey ? r : label}
                          </span>
                        );
                      })}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex justify-end">
                      <ActionMenu 
                        variant="list"
                        onOpen={() => onEditStaff(s)}
                        onEdit={() => onEditStaff(s)}
                        onArchive={() => onEditStaff({...s, status: 'archived'})}
                        onDelete={() => onDeleteStaff(s.uid)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {filteredStaff.length === 0 && (
          <div className="py-20 text-center">
            <p className="text-sm text-olive/30 italic font-bold">{t('noData')}</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};
