import React from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence } from 'motion/react';
import { Archive } from 'lucide-react';
import { cn, sortData } from '../../../lib/utils';
import { ModuleControls } from '../../ui/ModuleControls';
import { Tooltip } from '../../ui/Tooltip';
import { Eye, RotateCcw, Trash2 } from 'lucide-react';
import { ArchiveTabBar } from './ArchiveTabBar';
import { ArchiveGridCard } from './ArchiveGridCard';

interface ArchivesViewProps {
  archivedMembers: any[];
  archivedStaff: any[];
  archivedHorses: any[];
  archivedTransactions: any[];
  archivedStocks: any[];
  onRestore: (collection: string, id: string) => void;
  onPermanentDelete: (collection: string, id: string) => void;
  onViewDetails?: (type: string, item: any) => void;
}

export const ArchivesView: React.FC<ArchivesViewProps> = ({
  archivedMembers, archivedStaff, archivedHorses,
  archivedTransactions, archivedStocks,
  onRestore, onPermanentDelete, onViewDetails
}) => {
  const { t } = useTranslation();

  const tabs = [
    { id: 'members', label: t('archive_members'), icon: Archive, count: archivedMembers.length, collection: 'members' },
    { id: 'staff', label: t('archive_staff'), icon: Archive, count: archivedStaff.length, collection: 'members' },
    { id: 'horses', label: t('archive_horses'), icon: Archive, count: archivedHorses.length, collection: 'horses' },
    { id: 'finances', label: t('archive_finances'), icon: Archive, count: archivedTransactions.length, collection: 'transactions' },
    { id: 'stocks', label: t('archive_inventory'), icon: Archive, count: archivedStocks.length, collection: 'stocks' },
  ];

  const [activeTab, setActiveTab] = React.useState('members');
  const [search, setSearch] = React.useState('');
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = React.useState('displayName');

  const currentTabConfig = tabs.find(tab => tab.id === activeTab);

  const getCurrentData = () => {
    switch (activeTab) {
      case 'members': return archivedMembers;
      case 'staff': return archivedStaff;
      case 'horses': return archivedHorses;
      case 'finances': return archivedTransactions;
      case 'stocks': return archivedStocks;
      default: return [];
    }
  };

  const filteredData = sortData(getCurrentData().filter(item => {
    const s = (search || '').toLowerCase();
    const name = String(item.displayName || item.name || item.itemName || item.description || '').toLowerCase();
    const email = String(item.email || '').toLowerCase();
    return name.includes(s) || email.includes(s);
  }), sortBy === 'displayName' && activeTab !== 'members' && activeTab !== 'staff' ? 'name' : sortBy);

  const sortOptions = [
    { id: activeTab === 'members' || activeTab === 'staff' ? 'displayName' : 'name', label: t('sort_name') },
    { id: 'status', label: t('sort_status') },
    { id: 'updatedAt', label: t('sort_modified') },
    { id: 'createdAt', label: t('sort_date') },
  ];

  return (
    <div className="space-y-4">
      <ModuleControls
        title={t('archivesModule')}
        viewMode={viewMode}
        setViewMode={setViewMode}
        search={search}
        setSearch={setSearch}
        sortBy={sortBy}
        setSortBy={setSortBy}
        sortOptions={sortOptions}
        placeholder={t('searchInArchives') || 'Rechercher dans les archives...'}
        count={filteredData.length}
        countLabel={t('items')}
      />

      <div className="bg-white/40 backdrop-blur-xl border border-white/20 p-6 md:p-8 rounded-[40px] shadow-sm">
        <ArchiveTabBar tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />

        <div className={cn(
          viewMode === 'grid'
            ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 gap-6"
            : "bg-white rounded-[40px] shadow-sm border border-olive/5 overflow-hidden"
        )}>
          <AnimatePresence mode="popLayout">
            {filteredData.length > 0 ? (
              viewMode === 'grid' ? (
                filteredData.map((item) => (
                  <ArchiveGridCard
                    key={item.uid || item.id}
                    item={item}
                    activeTab={activeTab}
                    collection={currentTabConfig?.collection || 'members'}
                    onViewDetails={(type, item) => onViewDetails?.(type, item)}
                    onRestore={onRestore}
                    onPermanentDelete={onPermanentDelete}
                  />
                ))
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-olive/[0.02] border-b border-olive/5">
                      <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('name')}</th>
                      <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('type')}</th>
                      <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('status')}</th>
                      <th className="px-8 py-6 text-right text-[10px] font-black uppercase tracking-widest text-olive/40">{t('actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.map(item => (
                      <tr key={item.uid || item.id} className="border-b border-olive/5 hover:bg-olive/[0.01] transition-colors group">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center font-serif text-lg italic text-amber-700 border border-amber-100 uppercase">
                              {(item.displayName || item.name || item.itemName || '?')[0]}
                            </div>
                            <span className="font-bold text-olive">{item.displayName || item.name || item.itemName}</span>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-[10px] font-black uppercase text-olive/40">{activeTab}</td>
                        <td className="px-8 py-6">
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[8px] font-black uppercase tracking-widest">
                            {t('archived')}
                          </span>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex justify-end gap-2">
                            <Tooltip content={t('view_archive')}>
                              <button
                                onClick={() => onViewDetails?.(activeTab, item)}
                                className="w-9 h-9 rounded-xl bg-white border border-olive/10 flex items-center justify-center text-olive hover:bg-gold/10 hover:text-gold transition-all"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                            </Tooltip>
                            <Tooltip content={t('restore_archive')}>
                              <button
                                onClick={() => onRestore(currentTabConfig?.collection || 'members', item.uid || item.id)}
                                className="w-9 h-9 rounded-xl bg-white border border-emerald-100 flex items-center justify-center text-emerald-600 hover:bg-emerald-50 transition-all"
                              >
                                <RotateCcw className="w-4 h-4" />
                              </button>
                            </Tooltip>
                            <Tooltip content={t('delete_archive')}>
                              <button
                                onClick={() => onPermanentDelete(currentTabConfig?.collection || 'members', item.uid || item.id)}
                                className="w-9 h-9 rounded-xl bg-white border border-rose-100 flex items-center justify-center text-rose-500 hover:bg-rose-50 transition-all"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </Tooltip>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )
            ) : (
              <div className="col-span-full py-20 text-center space-y-4">
                <div className="w-20 h-20 bg-olive/5 rounded-full flex items-center justify-center mx-auto">
                  <Archive className="w-10 h-10 text-olive/20" />
                </div>
                <div>
                  <p className="text-olive/40 font-serif italic">{t('noArchivesFound')}</p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
