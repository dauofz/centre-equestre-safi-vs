import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence } from 'motion/react';
import { Plus, Download, Upload } from 'lucide-react';
import { Button } from '../../ui/Button';
import { sortData, exportToCSV } from '../../../lib/utils';
import { Horse } from '../../../types';
import { HorseDetail } from './HorseDetail';
import { ModuleControls } from '../../ui/ModuleControls';
import { HorseGridCard } from './HorseGridCard';
import { HorseTableView } from './HorseTableView';
import { HorseAdvancedFilters } from './HorseAdvancedFilters';

interface HorseListViewProps {
  horses: Horse[];
  onAddHorse: () => void;
  onEditHorse: (h: Horse) => void;
  onArchiveHorse: (h: Horse) => void;
  onDeleteHorse: (h: Horse) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onImport?: (file: File) => void;
}

export const HorseListView: React.FC<HorseListViewProps> = ({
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
        placeholder={t('searchHorse') || 'Rechercher un cheval...'}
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
      <HorseAdvancedFilters
        search={search}
        onSearchChange={onSearchChange ? onSearchChange : setLocalSearch}
        sortBy={sortBy}
        setSortBy={setSortBy}
        sortOptions={sortOptions}
        activeFilters={activeFilters}
        setActiveFilters={setActiveFilters}
        breeds={breeds}
      />

      {/* Grid View */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 gap-8 md:gap-12">
          {displayed.map(h => (
            <HorseGridCard
              key={h.id || h.uid}
              horse={h}
              onSelect={setSelectedHorse}
              onEdit={onEditHorse}
              onArchive={onArchiveHorse}
              onDelete={onDeleteHorse}
            />
          ))}
        </div>
      ) : (
        <HorseTableView
          horses={displayed}
          onSelect={setSelectedHorse}
          onEdit={onEditHorse}
          onArchive={onArchiveHorse}
          onDelete={onDeleteHorse}
        />
      )}

      {hasMore && (
        <div className="flex justify-center mt-8">
          <Button 
            variant="outline" 
            onClick={loadMore}
            className="px-12 py-4 rounded-full text-[10px] uppercase font-black tracking-[0.2em] border-olive/20 hover:border-gold hover:text-gold transition-all group"
          >
            {t('showMore')} ({filteredHorses.length - displayed.length} restants)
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
