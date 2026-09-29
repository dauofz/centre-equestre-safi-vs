import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Download, Upload, Search } from 'lucide-react';
import { Button } from './ui/Button';
import { cn, sortData, exportToCSV } from '../lib/utils';
import { Horse } from '../types';
import { HorseDetail } from './HorseDetail';
import { ActionMenu } from './ui/ActionMenu';
import { ModuleControls } from './ui/ModuleControls';

interface HorseListProps {
  horses: Horse[];
  onAddHorse: () => void;
  onEditHorse: (h: Horse) => void;
  onArchiveHorse: (h: Horse) => void;
  onDeleteHorse: (h: Horse) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onImport?: (file: File) => void;
}

export const HorseList: React.FC<HorseListProps> = ({
  horses,
  onAddHorse,
  onEditHorse,
  onArchiveHorse,
  onDeleteHorse,
  searchQuery = '',
  onSearchChange,
  onImport
}) => {
  const { t } = useTranslation();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [selectedHorse, setSelectedHorse] = useState<Horse | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [localSearch, setLocalSearch] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [activeFilters, setActiveFilters] = useState({
    status: '',
    healthStatus: '',
    breed: ''
  });
  const [displayLimit, setDisplayLimit] = useState(20);

  const search = onSearchChange ? searchQuery : localSearch;
  const filteredHorses = sortData(horses.filter(h => {
    const searchLower = (search || '').toLowerCase();
    const matchesSearch = (h.name?.toLowerCase() || '').includes(searchLower) ||
                         (h.breed?.toLowerCase() || '').includes(searchLower) ||
                         (h.status?.toLowerCase() || '').includes(searchLower);
    
    if (!matchesSearch) return false;

    if (activeFilters.status && h.status !== activeFilters.status) return false;
    if (activeFilters.healthStatus && h.healthStatus !== activeFilters.healthStatus) return false;
    if (activeFilters.breed && h.breed !== activeFilters.breed) return false;

    return true;
  }), sortBy);

  const displayed = filteredHorses.slice(0, displayLimit);
  const hasMore = filteredHorses.length > displayLimit;

  const loadMore = () => setDisplayLimit(prev => prev + 20);

  const breeds = Array.from(new Set(horses.map(h => h.breed).filter(Boolean)));

  const sortOptions = [
    { id: 'name', label: t('sort_name') },
    { id: 'status', label: t('sort_status') },
    { id: 'breed', label: t('sort_type') },
    { id: 'createdAt', label: t('sort_date') },
  ];

  return (
    <div className="flex flex-col gap-6 md:gap-8">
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
        title={t('horsesModule')}
        viewMode={viewMode}
        setViewMode={setViewMode}
        search={search}
        setSearch={onSearchChange ? onSearchChange : setLocalSearch}
        sortBy={sortBy}
        setSortBy={setSortBy}
        sortOptions={sortOptions}
        placeholder={t('searchHorse') || t('horses.searchHorse') || "Rechercher un cheval..."}
        count={filteredHorses.length}
        countLabel={t('horsesCount')}
        actions={
          <div className="flex gap-2 w-full sm:w-auto">
            <Button 
              variant="outline" 
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 text-[10px] items-center"
            >
              <Upload className="w-3 h-3 mr-2" /> {t('importData')}
            </Button>
            <Button 
              variant="outline" 
              onClick={() => exportToCSV(horses, 'horses')}
              className="px-4 py-2 text-[10px] items-center"
            >
              <Download className="w-3 h-3 mr-2" /> {t('exportData')}
            </Button>
            <Button onClick={onAddHorse} className="px-6 py-2 bg-olive text-white rounded-xl text-[10px] grow sm:grow-0">
              <Plus className="w-3 h-3 mr-2 shadow-xl" /> {t('addHorse')}
            </Button>
          </div>
        }
      />

      {/* FILTRES AVANCÉS */}
      <div className="bg-white/60 backdrop-blur-md rounded-[32px] p-6 border border-white/40 shadow-sm space-y-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-gold" />
            <span className="text-[10px] uppercase font-black tracking-widest text-olive/60">{t('filterMultiCriteria')}</span>
          </div>
          <button 
            type="button"
            onClick={() => setActiveFilters({
              status: '', healthStatus: '', breed: ''
            })}
            className="text-[9px] font-black uppercase text-rose-500/60 hover:text-rose-500 transition-colors"
          >
            {t('resetFilters')}
          </button>
        </div>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="md:col-span-2 flex items-center gap-4 bg-cream/30 px-6 py-3 rounded-2xl border border-olive/5">
            <Search className="w-5 h-5 text-olive/20 shrink-0" />
            <input 
              type="text" 
              value={search}
              onChange={(e) => onSearchChange ? onSearchChange(e.target.value) : setLocalSearch(e.target.value)}
              placeholder={t('searchHorse') || t('horses.searchHorse') || "Rechercher un cheval..."} 
              className="bg-transparent border-none focus:ring-0 text-sm font-medium placeholder:text-olive/20 w-full"
            />
          </div>
          <div className="md:col-span-2 space-y-1">
            <label className="text-[8px] uppercase font-black text-olive/30 ml-2">{t('sortBy')}</label>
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
              <option value="">{t('filterAllStatuses')}</option>
              <option value="Active">{t('status_active')}</option>
              <option value="Club">{t('status_club') || 'Club'}</option>
              <option value="Pension">{t('status_pension') || 'Pension'}</option>
              <option value="Owner">{t('status_owner') || 'Propriétaire'}</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[8px] uppercase font-black text-olive/30 ml-2">{t('filterHealthStatus')}</label>
            <select 
              className="w-full bg-white/50 rounded-xl border-none text-[10px] font-bold p-2.5 focus:ring-1 focus:ring-gold"
              value={activeFilters.healthStatus}
              onChange={e => setActiveFilters({...activeFilters, healthStatus: e.target.value})}
            >
              <option value="">{t('filterAllHealth')}</option>
              <option value="healthy">{t('status_healthy_badge')}</option>
              <option value="sick">{t('status_sick_badge') || 'Indisponible'}</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[8px] uppercase font-black text-olive/30 ml-2">{t('filterBreedType')}</label>
            <select 
              className="w-full bg-white/50 rounded-xl border-none text-[10px] font-bold p-2.5 focus:ring-1 focus:ring-gold"
              value={activeFilters.breed}
              onChange={e => setActiveFilters({...activeFilters, breed: e.target.value})}
            >
              <option value="">{t('filterAllBreeds')}</option>
              {breeds.map(b => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 gap-8 md:gap-12">
          {displayed.map(h => (
            <motion.div 
              layout
              key={h.id || h.uid}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card p-4 sm:p-10 group relative flex flex-col h-full"
            >
              <div className="aspect-square rounded-[40px] overflow-hidden bg-olive/5 relative mb-6 border border-olive/5 shadow-sm">
                <img 
                  src={h.portraitUrl || `https://picsum.photos/seed/${h.id || h.uid}/600/800`} 
                  className="w-full h-full object-cover transition-transform duration-700 lg:group-hover:scale-110" 
                  loading="lazy"
                  alt={h.name}
                  referrerPolicy="no-referrer"
                />
                
                {/* Status Badge */}
                <div className="absolute top-4 right-4 z-10">
                   <div className={cn(
                     "px-3 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest shadow-xl backdrop-blur-md border border-white/20",
                     h.healthStatus === 'healthy' ? "bg-emerald-500/80 text-white" : "bg-rose-500/80 text-white animate-pulse"
                   )}>
                     {t(`status_${h.healthStatus || 'healthy'}_badge`)}
                   </div>
                </div>

                {/* Actions Layer */}
                <div className="absolute inset-0 bg-olive/60 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center p-4">
                  <div className="flex justify-center w-full">
                    <ActionMenu 
                      className="gap-3 sm:gap-6"
                      onOpen={() => setSelectedHorse(h)}
                      onEdit={() => onEditHorse(h)}
                      onArchive={() => onArchiveHorse(h)}
                      onDelete={() => onDeleteHorse(h)}
                    />
                  </div>
                </div>
              </div>

              <div className="px-2 pb-2">
                <h5 className="text-xl md:text-2xl font-serif italic text-olive group-hover:text-gold transition-colors truncate">{h.name}</h5>
                <div className="flex items-center justify-between mt-2">
                  <p className="text-[10px] uppercase font-black tracking-widest text-olive/30 italic truncate">
                    {h.breed || t('unknownBreed')}
                  </p>
                  <span className={cn(
                    "text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border shrink-0",
                    h.status === 'Active' ? "border-emerald-500/20 text-emerald-600 bg-emerald-50" : "border-gold/20 text-gold bg-gold/5"
                  )}>
                    {t(`status_${(h.status || 'Active').toLowerCase()}`) || t('status_default')}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        /* List View */
        <div className="bg-white rounded-[40px] shadow-sm border border-olive/5 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
          <table className="w-full text-left border-collapse min-w-[700px] md:min-w-0">
            <thead>
              <tr className="bg-olive/[0.02] border-b border-olive/5">
                <th className="px-6 sm:px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('horseName')}</th>
                <th className="px-4 sm:px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40 hidden sm:table-cell">{t('race')}</th>
                <th className="px-4 sm:px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('status')}</th>
                <th className="px-4 sm:px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40 hidden md:table-cell">{t('health')}</th>
                <th className="px-4 sm:px-8 py-6 text-right text-[10px] font-black uppercase tracking-widest text-olive/40">{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {displayed.map(h => (
                <tr key={h.id || h.uid} className="border-b border-olive/5 hover:bg-olive/[0.01] transition-colors group">
                  <td className="px-6 sm:px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl overflow-hidden bg-olive/5 shrink-0 border border-olive/5">
                        <img 
                          src={h.portraitUrl || `https://picsum.photos/seed/${h.id}/200/200`} 
                          alt={h.name} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <span className="font-serif italic text-lg sm:text-xl text-olive group-hover:text-gold transition-colors">{h.name}</span>
                    </div>
                  </td>
                  <td className="px-4 sm:px-8 py-6 hidden sm:table-cell">
                    <span className="text-sm font-bold text-olive/60">{h.breed || '—'}</span>
                  </td>
                  <td className="px-4 sm:px-8 py-6">
                     <span className={cn(
                      "text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-full",
                      h.status === 'Active' ? "bg-emerald-50 text-emerald-600" : "bg-gold/5 text-gold"
                    )}>
                      {t(`status_${(h.status || 'Active').toLowerCase()}`) || t('status_default')}
                    </span>
                  </td>
                  <td className="px-4 sm:px-8 py-6 hidden md:table-cell">
                     <div className="flex items-center gap-2">
                        <div className={cn("w-2 h-2 rounded-full", h.healthStatus === 'healthy' ? "bg-emerald-500" : "bg-rose-500 animate-pulse")}></div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-olive/60">{t(`status_${h.healthStatus || 'healthy'}_badge`)}</span>
                     </div>
                  </td>
                  <td className="px-6 sm:px-8 py-6">
                    <div className="flex items-center justify-end">
                      <ActionMenu 
                        onOpen={() => setSelectedHorse(h)}
                        onEdit={() => onEditHorse(h)}
                        onArchive={() => onArchiveHorse(h)}
                        onDelete={() => onDeleteHorse(h)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {displayed.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-sm text-olive/30 italic font-bold">{t('noData')}</p>
            </div>
          )}
        </div>
      )}

      {hasMore && (
        <div className="flex justify-center mt-8">
          <Button 
            variant="outline" 
            onClick={loadMore}
            className="px-12 py-4 rounded-full text-[10px] uppercase font-black tracking-[0.2em] border-olive/20 hover:border-gold hover:text-gold transition-all group"
          >
            {t('showMore')} {t('xRemaining', { count: filteredHorses.length - displayed.length })}
          </Button>
        </div>
      )}

      {/* Profile Detail Overlay */}
      <AnimatePresence>
        {selectedHorse && (
          <HorseDetail 
            horse={selectedHorse} 
            onClose={() => setSelectedHorse(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
};
