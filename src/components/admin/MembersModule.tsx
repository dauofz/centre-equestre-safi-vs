import React from 'react';
import { useTranslation } from 'react-i18next';
import { useData } from '../../context/DataContext';
import { MotionLazy } from '../ui/MotionLazy';
import { Icon } from '../ui/Icon';
import { Button } from '../ui/Button';
import { cn, exportToCSV, sortData } from '../../lib/utils';
import { ActionMenu } from '../ui/ActionMenu';
import { ModuleControls } from '../ui/ModuleControls';
import { Tooltip } from '../ui/Tooltip';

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

interface MembersModuleProps {
  members: Member[];
  filteredMembers: Member[];
  searchMember: string;
  setSearchMember: (v: string) => void;
  onEditMember: (m: Partial<Member> | null) => void;
  onDeleteMember: (id: string) => void;
  onArchiveMember: (id: string) => void;
  isModalOpen: boolean;
  setIsModalOpen: (v: boolean) => void;
  onImport?: (file: File) => void;
}

export const MembersModule: React.FC<MembersModuleProps> = ({
  members,
  filteredMembers,
  searchMember,
  setSearchMember,
  onEditMember,
  onDeleteMember,
  onArchiveMember,
  isModalOpen,
  setIsModalOpen,
  onImport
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
    { id: 'galop', label: t('sort_type') }, // Using galop as a proxy for level/type here
    { id: 'createdAt', label: t('sort_date') },
  ];

  return (
    <MotionLazy component="motion.div"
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
              <Icon name="Upload" className="w-3 h-3 mr-2" /> {t('importData')}
            </Button>
            <Button
              variant="outline"
              onClick={() => exportToCSV(members, 'members')}
              className="px-4 py-2 text-[10px] items-center"
            >
              <Icon name="Download" className="w-3 h-3 mr-2" /> {t('exportData')}
            </Button>
            <Button onClick={() => { onEditMember(null); setIsModalOpen(true); }} className="px-6 py-2 bg-olive text-white rounded-xl text-[10px] grow sm:grow-0">
              <Icon name="Plus" className="w-3 h-3 mr-2" /> {t('addMember')}
            </Button>
          </div>
        }
      />

      {/* FILTRES AVANCÉS */}
      <div className="bg-white/60 backdrop-blur-md rounded-[32px] p-6 border border-white/40 shadow-sm space-y-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Icon name="Search" className="w-4 h-4 text-gold" />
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
            <Icon name="Search" className="w-5 h-5 text-olive/20 shrink-0" />
            <input 
              type="text" 
              value={searchMember}
              onChange={(e) => setSearchMember(e.target.value)}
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

      <div className={cn(
        viewMode === 'grid' 
          ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 gap-6"
          : "bg-white rounded-[40px] shadow-sm border border-olive/5 overflow-hidden"
      )}>
        {viewMode === 'grid' ? (
          paginatedData.map(m => (
            <MotionLazy component="motion.div"
              key={m.uid}
              layout
              whileHover={{ y: -5 }}
              className="p-6 rounded-[32px] bg-white border border-olive/5 hover:border-gold transition-all group shadow-sm hover:shadow-md"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-14 h-14 rounded-2xl bg-olive/5 flex items-center justify-center font-serif text-2xl italic text-olive border border-olive/10 group-hover:bg-gold/20 transition-colors">
                  {m.displayName?.[0]}
                </div>
                <div className={cn(
                  "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider",
                  m.status === 'active' ? "bg-emerald-100 text-emerald-700" :
                  m.status === 'archived' ? "bg-slate-100 text-slate-700" : "bg-amber-100 text-amber-700"
                )}>
                  {m.status === 'active' ? t('activeMember') :
                   m.status === 'archived' ? t('archived') : t('pendingActivation')}
                </div>
              </div>
              <h5 className="text-lg font-bold text-olive mb-1">{m.displayName}</h5>
              <p className="text-xs text-olive/40 font-mono mb-4">{m.email}</p>
                <div className="flex items-center justify-between pt-4 border-t border-olive/5">
                <span className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('galopLevel')} {m.galop || 0}</span>

                <ActionMenu
                  variant="list"
                  onOpen={() => { onEditMember(m); setIsModalOpen(true); }}
                  onEdit={() => { onEditMember(m); setIsModalOpen(true); }}
                  onArchive={() => onArchiveMember(m.uid)}
                  onDelete={() => onDeleteMember(m.uid)}
                />
              </div>
            </MotionLazy>
          ))
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-olive/[0.02] border-b border-olive/5">
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('name')}</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('email')}</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('galopLevel')}</th>
                <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('status')}</th>
                <th className="px-8 py-6 text-right text-[10px] font-black uppercase tracking-widest text-olive/40">{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map(m => (
                <tr key={m.uid} className="border-b border-olive/5 hover:bg-olive/[0.01] transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-olive/5 flex items-center justify-center font-serif text-lg italic text-olive border border-olive/10 group-hover:bg-gold/20 transition-colors">
                        {m.displayName?.[0]}
                      </div>
                      <span className="font-bold text-olive">{m.displayName}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-sm text-olive/60 font-mono">{m.email}</td>
                  <td className="px-8 py-6 text-sm font-bold text-olive/40">{m.galop || 0}</td>
                  <td className="px-8 py-6">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider",
                      m.status === 'active' ? "bg-emerald-100 text-emerald-700" : 
                      m.status === 'archived' ? "bg-slate-100 text-slate-700" : "bg-amber-100 text-amber-700"
                    )}>
                      {m.status === 'active' ? t('active') : m.status}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex justify-end">
                      <ActionMenu 
                        variant="list"
                        onOpen={() => { onEditMember(m); setIsModalOpen(true); }}
                        onEdit={() => { onEditMember(m); setIsModalOpen(true); }}
                        onArchive={() => onArchiveMember(m.uid)}
                        onDelete={() => onDeleteMember(m.uid)}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {filtered.length === 0 && (
          <div className="py-20 text-center">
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
    </MotionLazy>
  );
};
