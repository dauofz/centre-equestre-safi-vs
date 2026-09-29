import React from 'react';
import { useTranslation } from 'react-i18next';
import { useData } from '../../../context/DataContext';
import { motion } from 'motion/react';
import { Download, Plus, Upload } from 'lucide-react';
import { Button } from '../../ui/Button';
import { cn, exportToCSV, sortData } from '../../../lib/utils';
import { ModuleControls } from '../../ui/ModuleControls';
import { MemberGridCard } from './MemberGridCard';
import { MemberTableView } from './MemberTableView';
import { MemberAdvancedFilters } from './MemberAdvancedFilters';

interface Member {
  uid: string;
  displayName: string;
  email: string;
  roles: string[];
  galop?: number;
  type?: 'adult' | 'minor';
  status?: string;
  isUnpaid?: boolean;
}

interface MembersListViewProps {
  members: Member[];
  searchMember: string;
  setSearchMember: (v: string) => void;
  onEditMember: (m: Partial<Member> | null) => void;
  onDeleteMember: (id: string) => void;
  onArchiveMember: (id: string) => void;
  isModalOpen: boolean;
  setIsModalOpen: (v: boolean) => void;
  onImport?: (file: File) => void;
}

export const MembersListView: React.FC<MembersListViewProps> = ({
  members,
  searchMember,
  setSearchMember,
  onEditMember,
  onDeleteMember,
  onArchiveMember,
  isModalOpen,
  setIsModalOpen,
  onImport,
}) => {
  const { t } = useTranslation();
  const { galopLevels } = useData();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = React.useState('displayName');
  const [activeFilters, setActiveFilters] = React.useState({
    status: '',
    galop: '',
    type: '',
    role: ''
  });

  const [currentPage, setCurrentPage] = React.useState(1);
  const itemsPerPage = 12;

  const filtered = sortData(members.filter(m => {
    const searchLower = (searchMember || '').toLowerCase();
    const nameMatch = (m.displayName?.toLowerCase() || '').includes(searchLower);
    const emailMatch = (m.email?.toLowerCase() || '').includes(searchLower);
    
    if (!nameMatch && !emailMatch) return false;

    if (activeFilters.status && m.status !== activeFilters.status) return false;
    if (activeFilters.galop && m.galop?.toString() !== activeFilters.galop) return false;
    if (activeFilters.role && !m.roles?.includes(activeFilters.role)) return false;
    if (activeFilters.type === 'isUnpaid' && !m.isUnpaid) return false;

    return true;
  }), sortBy);

  const paginatedData = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  const sortOptions = [
    { id: 'displayName', label: t('sort_name') },
    { id: 'status', label: t('sort_status') },
    { id: 'galop', label: t('sort_type') },
    { id: 'createdAt', label: t('sort_date') },
  ];

  return (
    <motion.div 
      key="members"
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
        title={t('membersModule')}
        viewMode={viewMode}
        setViewMode={setViewMode}
        search={searchMember}
        setSearch={setSearchMember}
        sortBy={sortBy}
        setSortBy={setSortBy}
        sortOptions={sortOptions}
        placeholder={t('searchMember') || 'Rechercher un membre ou cavalier...'}
        count={filtered.length}
        countLabel={t('membersCount')}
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
              onClick={() => exportToCSV(members, 'members')}
              className="px-4 py-2 text-[10px] items-center"
            >
              <Download className="w-3 h-3 mr-2" /> {t('exportData')}
            </Button>
            <Button onClick={() => { onEditMember(null); setIsModalOpen(true); }} className="px-6 py-2 bg-olive text-white rounded-xl text-[10px] grow sm:grow-0">
              <Plus className="w-3 h-3 mr-2" /> {t('addMember')}
            </Button>
          </div>
        }
      />

      <MemberAdvancedFilters
        search={searchMember}
        onSearchChange={setSearchMember}
        sortBy={sortBy}
        setSortBy={setSortBy}
        sortOptions={sortOptions}
        activeFilters={activeFilters}
        setActiveFilters={setActiveFilters}
        galopLevels={galopLevels}
      />

      <div className={cn(
        viewMode === 'grid' 
          ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 gap-6"
          : ""
      )}>
        {viewMode === 'grid' ? (
          paginatedData.map(m => (
            <MemberGridCard
              key={m.uid}
              member={m}
              onEdit={onEditMember}
              onArchive={onArchiveMember}
              onDelete={onDeleteMember}
              onOpenModal={() => setIsModalOpen(true)}
            />
          ))
        ) : (
          <MemberTableView
            members={paginatedData}
            onEdit={onEditMember}
            onArchive={onArchiveMember}
            onDelete={onDeleteMember}
            onOpenModal={() => setIsModalOpen(true)}
          />
        )}
        {filtered.length === 0 && (
          <div className="py-20 text-center col-span-full">
            <p className="text-sm text-olive/30 italic font-bold">{t('noData')}</p>
          </div>
        )}
      </div>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-8">
          <Button 
            variant="outline" 
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => prev - 1)}
            className="px-4 py-2"
          >
            {t('admin:previous')}
          </Button>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={cn(
                  "w-10 h-10 rounded-xl text-[10px] font-black transition-all",
                  currentPage === page ? "bg-olive text-white shadow-lg" : "bg-white text-olive/40 hover:bg-stone-50"
                )}
              >
                {page}
              </button>
            ))}
          </div>
          <Button 
            variant="outline" 
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(prev => prev + 1)}
            className="px-4 py-2"
          >
            {t('admin:next')}
          </Button>
        </div>
      )}
    </motion.div>
  );
};
