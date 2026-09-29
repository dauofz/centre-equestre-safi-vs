import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MotionLazy } from '../ui/MotionLazy';
import { Icon } from '../ui/Icon';
import { cn, sortData } from '../../lib/utils';
import { Tooltip } from '../ui/Tooltip';
import { ModuleControls } from '../ui/ModuleControls';

interface ArchivesModuleProps {
  members: any[];
  horses: any[];
  transactions: any[];
  stocks: any[];
  onRestore: (collection: string, id: string) => void;
  onPermanentDelete: (collection: string, id: string) => void;
  onViewDetails?: (type: string, item: any) => void;
}

export const ArchivesModule: React.FC<ArchivesModuleProps> = ({
  members,
  horses,
  transactions,
  stocks,
  onRestore,
  onPermanentDelete,
  onViewDetails
}) => {
  const { t } = useTranslation();
  
  // Categorization
  const archivedMembers = members.filter(m => 
    (m.status === 'archived' || m.archived === true) && 
    (!m.roles || m.roles.length === 0 || (m.roles.length === 1 && m.roles[0] === 'rider'))
  );
  
  const archivedStaff = members.filter(m => 
    (m.status === 'archived' || m.archived === true) && 
    (m.roles && m.roles.length > 0 && !m.roles.every((r: string) => r === 'rider'))
  );

  const archivedHorses = horses.filter(h => h.status === 'Retired' || h.archived === true);
  const archivedTransactions = transactions.filter(tx => tx.status === 'archived' || tx.archived === true);
  const archivedStocks = stocks.filter(s => s.status === 'archived' || s.archived === true);

  const tabs = [
    { id: 'members', label: t('archive_members'), icon: 'Users', count: archivedMembers.length, collection: 'members' },
    { id: 'staff', label: t('archive_staff'), icon: 'ShieldCheck', count: archivedStaff.length, collection: 'members' },
    { id: 'horses', label: t('archive_horses'), icon: 'Activity', count: archivedHorses.length, collection: 'horses' },
    { id: 'finances', label: t('archive_finances'), icon: 'DollarSign', count: archivedTransactions.length, collection: 'transactions' },
    { id: 'stocks', label: t('archive_inventory'), icon: 'Package', count: archivedStocks.length, collection: 'stocks' },
  ] as const;

  const [activeTab, setActiveTab] = useState<typeof tabs[number]['id']>('members');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState('displayName');
  const tabsRef = React.useRef<HTMLDivElement>(null);

  const currentTabConfig = tabs.find(tab => tab.id === activeTab);

  // Auto-center active domain tab
  React.useEffect(() => {
    const activeElement = tabsRef.current?.querySelector(`[data-active="true"]`);
    if (activeElement && tabsRef.current) {
      const container = tabsRef.current;
      const scrollLeft = (activeElement as HTMLElement).offsetLeft - (container.offsetWidth / 2) + ((activeElement as HTMLElement).offsetWidth / 2);
      container.scrollTo({ left: scrollLeft, behavior: 'smooth' });
    }
  }, [activeTab]);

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
        {/* Tabs Mobile First Scrollable */}
        <div ref={tabsRef} className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-6 -mx-2 px-2 border-b border-olive/5 mb-8">
          {tabs.map(tab => (
            <button
              key={tab.id}
              data-active={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex-shrink-0 px-6 py-3 rounded-2xl btn-text flex items-center gap-3 transition-all",
                activeTab === tab.id 
                  ? "bg-olive text-white shadow-lg" 
                  : "bg-white/50 text-olive/40 hover:bg-white hover:text-olive"
              )}
            >
              <Icon name={tab.icon} className={cn("w-4 h-4", activeTab === tab.id ? "text-gold" : "text-olive/20")} />
              <span className="whitespace-nowrap">{tab.label}</span>
              <span className={cn(
                "px-2 py-0.5 rounded-full text-[10px] font-black",
                activeTab === tab.id ? "bg-white/10 text-white" : "bg-olive/5 text-olive/40"
              )}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        <div className={cn(
          viewMode === 'grid' 
            ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 gap-6"
            : "bg-white rounded-[40px] shadow-sm border border-olive/5 overflow-hidden"
        )}>
          <MotionLazy component="AnimatePresence">
            {filteredData.length > 0 ? (
              viewMode === 'grid' ? (
                filteredData.map((item) => (
                  <MotionLazy component="motion.div"
                    key={item.uid || item.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="p-8 rounded-[40px] bg-white border border-olive/5 hover:border-amber-500/30 transition-all group relative overflow-hidden shadow-sm hover:shadow-md"
                  >
                    <div className="flex items-start justify-between mb-6">
                      {item.portraitUrl && item.portraitUrl.trim() !== "" ? (
                        <img src={item.portraitUrl} alt="" className="w-16 h-16 rounded-[24px] object-cover border-2 border-cream shadow-sm" />
                      ) : (
                        <div className="w-16 h-16 rounded-[24px] bg-amber-50 flex items-center justify-center font-serif text-2xl italic text-amber-700 border border-amber-100 uppercase">
                          {(item.displayName || item.name || item.itemName || '?')[0]}
                        </div>
                      )}
                      <div className="flex flex-col items-end gap-2">
                        <div className="px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-[9px] font-black uppercase tracking-wider">
                          {t('archived')}
                        </div>
                        {item.roles && (
                          <div className="flex flex-wrap gap-1 justify-end max-w-[150px]">
                            {item.roles.map((r: string) => (
                              <span key={r} className="text-[7px] font-black uppercase tracking-tighter text-olive/30 px-1.5 py-0.5 bg-olive/5 rounded-md">
                                {r}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1 mb-8">
                      <h5 className="font-bold text-lg text-olive truncate">{item.displayName || item.name || item.itemName}</h5>
                      <p className="text-xs text-olive/40 truncate italic">{item.email || item.category || item.description || t('noDescription')}</p>
                    </div>

                    <div className="flex items-center justify-center gap-4 pt-6 border-t border-olive/5 mt-auto">
                        <Tooltip content={t('view_archive')}>
                          <button
                            onClick={() => onViewDetails?.(activeTab, item)}
                            className="w-12 h-12 rounded-2xl bg-white border border-olive/10 flex items-center justify-center text-olive hover:bg-gold/10 hover:border-gold/30 hover:text-gold transition-all shadow-sm"
                          >
                            <Icon name="Eye" className="w-5 h-5" />
                          </button>
                        </Tooltip>

                        <Tooltip content={t('restore_archive')}>
                          <button
                            onClick={() => onRestore(currentTabConfig?.collection || 'members', item.uid || item.id)}
                            className="w-12 h-12 rounded-2xl bg-white border border-emerald-100 flex items-center justify-center text-emerald-600 hover:bg-emerald-50 hover:border-emerald-300 transition-all shadow-sm"
                          >
                            <Icon name="RotateCcw" className="w-5 h-5" />
                          </button>
                        </Tooltip>

                        <Tooltip content={t('delete_archive')}>
                          <button
                            onClick={() => onPermanentDelete(currentTabConfig?.collection || 'members', item.uid || item.id)}
                            className="w-12 h-12 rounded-2xl bg-white border border-rose-100 flex items-center justify-center text-rose-500 hover:bg-rose-50 hover:border-rose-300 transition-all shadow-sm"
                          >
                            <Icon name="Trash2" className="w-5 h-5" />
                          </button>
                        </Tooltip>
                    </div>
                  </MotionLazy>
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
                                <Icon name="Eye" className="w-4 h-4" />
                              </button>
                            </Tooltip>
                            <Tooltip content={t('restore_archive')}>
                              <button
                                onClick={() => onRestore(currentTabConfig?.collection || 'members', item.uid || item.id)}
                                className="w-9 h-9 rounded-xl bg-white border border-emerald-100 flex items-center justify-center text-emerald-600 hover:bg-emerald-50 transition-all"
                              >
                                <Icon name="RotateCcw" className="w-4 h-4" />
                              </button>
                            </Tooltip>
                            <Tooltip content={t('delete_archive')}>
                              <button
                                onClick={() => onPermanentDelete(currentTabConfig?.collection || 'members', item.uid || item.id)}
                                className="w-9 h-9 rounded-xl bg-white border border-rose-100 flex items-center justify-center text-rose-500 hover:bg-rose-50 transition-all"
                              >
                                <Icon name="Trash2" className="w-4 h-4" />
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
                   <Icon name="Archive" className="w-10 h-10 text-olive/20" />
                </div>
                <div>
                   <p className="text-olive/40 font-serif italic">{t('noArchivesFound')}</p>
                </div>
              </div>
            )}
          </MotionLazy>
        </div>
      </div>
    </div>
  );
};
