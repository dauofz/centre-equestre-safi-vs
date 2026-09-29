import React from 'react';
import { useTranslation } from 'react-i18next';
import { Search } from 'lucide-react';

interface FiltersState {
  status: string;
  galop: string;
  type: string;
  role: string;
}

interface MemberAdvancedFiltersProps {
  search: string;
  onSearchChange: (v: string) => void;
  sortBy: string;
  setSortBy: (v: string) => void;
  sortOptions: { id: string; label: string }[];
  activeFilters: FiltersState;
  setActiveFilters: (filters: FiltersState) => void;
  galopLevels?: any[];
}

export const MemberAdvancedFilters: React.FC<MemberAdvancedFiltersProps> = ({
  search,
  onSearchChange,
  sortBy,
  setSortBy,
  sortOptions,
  activeFilters,
  setActiveFilters,
  galopLevels = [],
}) => {
  const { t } = useTranslation();

  return (
    <div className="bg-white/60 backdrop-blur-md rounded-[32px] p-6 border border-white/40 shadow-sm space-y-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Search className="w-4 h-4 text-gold" />
          <span className="text-[10px] uppercase font-black tracking-widest text-olive/60">{t('admin:multiCriteriaFilters')}</span>
        </div>
        <button 
          type="button"
          onClick={() => setActiveFilters({
            status: '', galop: '', type: '', role: ''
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
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('searchMember') || 'Rechercher un membre ou cavalier...'} 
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

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="space-y-1">
          <label className="text-[8px] uppercase font-black text-olive/30 ml-2">{t('status')}</label>
          <select 
            className="w-full bg-white/50 rounded-xl border-none text-[10px] font-bold p-2.5 focus:ring-1 focus:ring-gold"
            value={activeFilters.status}
            onChange={e => setActiveFilters({...activeFilters, status: e.target.value})}
          >
            <option value="">{t('admin:allStatuses')}</option>
            <option value="active">{t('active')}</option>
            <option value="pending">{t('admin:pending')}</option>
            <option value="archived">{t('admin:archived')}</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[8px] uppercase font-black text-olive/30 ml-2">{t('admin:galopLevel')}</label>
          <select 
            className="w-full bg-white/50 rounded-xl border-none text-[10px] font-bold p-2.5 focus:ring-1 focus:ring-gold"
            value={activeFilters.galop}
            onChange={e => setActiveFilters({...activeFilters, galop: e.target.value})}
          >
            <option value="">{t('admin:allLevels')}</option>
            {galopLevels.filter((l: any) => l.active !== false).map((lvl: any) => (
              <option key={lvl.id} value={lvl.order?.toString() || lvl.id}>{lvl.label}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[8px] uppercase font-black text-olive/30 ml-2">{t('admin:role')}</label>
          <select 
            className="w-full bg-white/50 rounded-xl border-none text-[10px] font-bold p-2.5 focus:ring-1 focus:ring-gold"
            value={activeFilters.role}
            onChange={e => setActiveFilters({...activeFilters, role: e.target.value})}
          >
            <option value="">{t('admin:allRoles')}</option>
            <option value="rider">{t('admin:rider')}</option>
            <option value="instructor">{t('admin:instructor')}</option>
            <option value="admin">{t('admin:administrator')}</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[8px] uppercase font-black text-olive/30 ml-2">{t('admin:situation')}</label>
          <select 
            className="w-full bg-white/50 rounded-xl border-none text-[10px] font-bold p-2.5 focus:ring-1 focus:ring-gold"
            value={activeFilters.type}
            onChange={e => setActiveFilters({...activeFilters, type: e.target.value})}
          >
            <option value="">{t('admin:allSituations')}</option>
            <option value="isUnpaid">{t('admin:unpaidDetected')}</option>
          </select>
        </div>
      </div>
    </div>
  );
};
