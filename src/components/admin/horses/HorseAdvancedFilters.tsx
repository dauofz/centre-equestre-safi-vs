import React from 'react';
import { useTranslation } from 'react-i18next';
import { Search } from 'lucide-react';

interface FiltersState {
  status: string;
  healthStatus: string;
  breed: string;
}

interface HorseAdvancedFiltersProps {
  search: string;
  onSearchChange: (v: string) => void;
  sortBy: string;
  setSortBy: (v: string) => void;
  sortOptions: { id: string; label: string }[];
  activeFilters: FiltersState;
  setActiveFilters: (filters: FiltersState) => void;
  breeds: string[];
}

export const HorseAdvancedFilters: React.FC<HorseAdvancedFiltersProps> = ({
  search,
  onSearchChange,
  sortBy,
  setSortBy,
  sortOptions,
  activeFilters,
  setActiveFilters,
  breeds
}) => {
  const { t } = useTranslation();

  return (
    <div className="bg-white/60 backdrop-blur-md rounded-[32px] p-6 border border-white/40 shadow-sm space-y-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Search className="w-4 h-4 text-gold" />
          <span className="text-[10px] uppercase font-black tracking-widest text-olive/60">Filtres multicritères</span>
        </div>
        <button 
          type="button"
          onClick={() => setActiveFilters({
            status: '', healthStatus: '', breed: ''
          })}
          className="text-[9px] font-black uppercase text-rose-500/60 hover:text-rose-500 transition-colors"
        >
          Réinitialiser
        </button>
      </div>
      
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="md:col-span-2 flex items-center gap-4 bg-cream/30 px-6 py-3 rounded-2xl border border-olive/5">
          <Search className="w-5 h-5 text-olive/20 shrink-0" />
          <input 
            type="text" 
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('searchHorse') || 'Rechercher un cheval...'} 
            className="bg-transparent border-none focus:ring-0 text-sm font-medium placeholder:text-olive/20 w-full"
          />
        </div>
        <div className="md:col-span-2 space-y-1">
          <label className="text-[8px] uppercase font-black text-olive/30 ml-2">Trier par</label>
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

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="space-y-1">
          <label className="text-[8px] uppercase font-black text-olive/30 ml-2">{t('status')}</label>
          <select 
            className="w-full bg-white/50 rounded-xl border-none text-[10px] font-bold p-2.5 focus:ring-1 focus:ring-gold"
            value={activeFilters.status}
            onChange={e => setActiveFilters({...activeFilters, status: e.target.value})}
          >
            <option value="">Tous les statuts</option>
            <option value="Active">{t('status_active')}</option>
            <option value="Club">{t('status_club') || 'Club'}</option>
            <option value="Pension">{t('status_pension') || 'Pension'}</option>
            <option value="Owner">{t('status_owner') || 'Propriétaire'}</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[8px] uppercase font-black text-olive/30 ml-2">État de santé</label>
          <select 
            className="w-full bg-white/50 rounded-xl border-none text-[10px] font-bold p-2.5 focus:ring-1 focus:ring-gold"
            value={activeFilters.healthStatus}
            onChange={e => setActiveFilters({...activeFilters, healthStatus: e.target.value})}
          >
            <option value="">Tous les états</option>
            <option value="healthy">{t('status_healthy_badge')}</option>
            <option value="sick">{t('status_sick_badge') || 'Indisponible'}</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[8px] uppercase font-black text-olive/30 ml-2">Race / Type</label>
          <select 
            className="w-full bg-white/50 rounded-xl border-none text-[10px] font-bold p-2.5 focus:ring-1 focus:ring-gold"
            value={activeFilters.breed}
            onChange={e => setActiveFilters({...activeFilters, breed: e.target.value})}
          >
            <option value="">Toutes les races</option>
            {breeds.map(b => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
