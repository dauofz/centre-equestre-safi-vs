import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Plus, Package, AlertTriangle, Search, ChevronDown, LayoutGrid, List, Download, Upload } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn, sortData, exportToCSV } from '../../lib/utils';
import { ActionMenu } from '../ui/ActionMenu';
import { ModuleControls } from '../ui/ModuleControls';

interface StockItem {
  id: string;
  name: string;
  quantity: number;
  threshold: number;
  unit: string;
  category?: string;
}

interface StocksModuleProps {
  stock: StockItem[];
  search: string;
  setSearch: (v: string) => void;
  onAddItem: () => void;
  onEditItem: (item: StockItem) => void;
  onArchiveItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onImport?: (file: File) => void;
}

export const StocksModule: React.FC<StocksModuleProps> = ({ 
  stock,
  search,
  setSearch,
  onAddItem,
  onEditItem,
  onArchiveItem,
  onDeleteItem,
  onImport
}) => {
  const { t } = useTranslation();

  const [activeCategory, setActiveCategory] = React.useState<string>('all');
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = React.useState('name');
  const tabsRef = React.useRef<HTMLDivElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Auto-center active category
  React.useEffect(() => {
    const activeElement = tabsRef.current?.querySelector(`[data-active="true"]`);
    if (activeElement && tabsRef.current) {
      const container = tabsRef.current;
      const scrollLeft = (activeElement as HTMLElement).offsetLeft - (container.offsetWidth / 2) + ((activeElement as HTMLElement).offsetWidth / 2);
      container.scrollTo({ left: scrollLeft, behavior: 'smooth' });
    }
  }, [activeCategory]);

  const categories = [
    { id: 'all', label: t('allCategories') },
    { id: 'alimentation', label: t('stockCat.alimentation') },
    { id: 'litiere', label: t('stockCat.litiere') },
    { id: 'sellerie', label: t('stockCat.sellerie') },
    { id: 'soins', label: t('stockCat.soins') },
    { id: 'pansage', label: t('stockCat.pansage') },
    { id: 'horsewear', label: t('stockCat.horsewear') },
    { id: 'entretien', label: t('stockCat.entretien') },
    { id: 'clotures', label: t('stockCat.clotures') },
    { id: 'pret', label: t('stockCat.pret') },
    { id: 'revente', label: t('stockCat.revente') },
  ];

  const filteredStock = sortData(stock.filter(item => {
    const s = (search || '').toLowerCase();
    const matchesSearch = (item.name?.toLowerCase() || '').includes(s);
    const matchesCategory = activeCategory === 'all' || (item as any).category === activeCategory;
    return matchesSearch && matchesCategory;
  }), sortBy);

  const sortOptions = [
    { id: 'name', label: t('sort_name') },
    { id: 'quantity', label: t('sort_quantity') },
    { id: 'threshold', label: t('stockAlert') },
    { id: 'createdAt', label: t('sort_date') },
  ];

  return (
    <motion.div 
      key="stocks"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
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
        title={t('stocksModule')}
        viewMode={viewMode}
        setViewMode={setViewMode}
        search={search}
        setSearch={setSearch}
        sortBy={sortBy}
        setSortBy={setSortBy}
        sortOptions={sortOptions}
        placeholder={t('searchStock') || t('stocks.searchStock') || "Rechercher un article..."}
        count={filteredStock.length}
        countLabel={t('inventoryItems')}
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
              onClick={() => exportToCSV(stock, 'stocks')}
              className="px-4 py-2 text-[10px] items-center"
            >
              <Download className="w-3 h-3 mr-2" /> {t('exportData')}
            </Button>
            <Button onClick={onAddItem} className="px-6 py-2 bg-olive text-white rounded-xl text-[10px] grow sm:grow-0">
              <Plus className="w-3 h-3 mr-2" /> {t('addItem')}
            </Button>
          </div>
        }
      />

      <div className="bg-white/40 backdrop-blur-xl border border-white/20 p-6 md:p-8 rounded-[40px] shadow-sm">
        {/* Categories Tabs */}
        <div ref={tabsRef} className="flex overflow-x-auto no-scrollbar gap-2 mb-8 pb-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              data-active={activeCategory === cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                "px-6 py-3 rounded-2xl whitespace-nowrap text-[10px] uppercase font-black tracking-widest transition-all",
                activeCategory === cat.id 
                  ? "bg-olive text-cream shadow-lg shadow-olive/10" 
                  : "bg-olive/5 text-olive/40 hover:bg-olive/10 hover:text-olive/60"
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 gap-6">
            {filteredStock.map(item => (
              <div key={item.id} className="p-6 rounded-[32px] bg-white border border-olive/5 hover:border-gold transition-all group shadow-sm relative overflow-hidden">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-olive/5 flex items-center justify-center text-olive border border-olive/10 group-hover:bg-gold/20 transition-colors">
                    <Package className="w-6 h-6" />
                  </div>
                    <div className="flex items-center gap-2">
                      {item.quantity < item.threshold && (
                        <div className="px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-[9px] font-black uppercase tracking-wider flex items-center gap-1 animate-pulse">
                          <AlertTriangle className="w-3 h-3" /> {t('stockAlert')}
                        </div>
                      )}
                      <ActionMenu 
                        variant="list"
                        onOpen={() => onEditItem(item)}
                        onEdit={() => onEditItem(item)}
                        onArchive={() => onArchiveItem(item.id)}
                        onDelete={() => onDeleteItem(item.id)}
                      />
                    </div>
                </div>
                <h5 className="text-lg font-bold text-olive mb-1">{item.name}</h5>
                <div className="flex flex-wrap gap-2 mb-4">
                  {item.category && (
                    <span className="px-2 py-0.5 rounded-md bg-olive/5 text-[8px] font-black uppercase text-olive/60 tracking-wider">
                      {t(`stockCat.${item.category}`)}
                    </span>
                  )}
                </div>
                <div className="flex items-end gap-2 mb-4">
                  <span className="text-3xl font-serif italic text-olive">{isNaN(item.quantity) ? '0' : item.quantity}</span>
                  <span className="text-xs text-olive/40 font-mono mb-1">{item.unit}</span>
                </div>
                <div className="w-full h-1.5 bg-olive/5 rounded-full overflow-hidden">
                  <div 
                    className={cn(
                      "h-full transition-all duration-1000",
                      item.quantity < item.threshold ? "bg-rose-500" : "bg-emerald-500"
                    )}
                    style={{ width: `${Math.min((item.threshold > 0 ? (item.quantity / (item.threshold * 2)) * 100 : 100), 100)}%` }}
                  />
                </div>
                <div className="flex justify-between items-center mt-2">
                  <span className="text-[8px] uppercase font-black text-olive/30 tracking-widest">{t('threshold')}: {isNaN(item.threshold) ? '0' : item.threshold} {item.unit}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-olive/5 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-olive/[0.02] border-b border-olive/5">
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('name')}</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('quantity')}</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-widest text-olive/40">{t('threshold')}</th>
                  <th className="px-8 py-6 text-right text-[10px] font-black uppercase tracking-widest text-olive/40">{t('actions')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredStock.map(item => (
                  <tr key={item.id} className="border-b border-olive/5 hover:bg-olive/[0.01] transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-olive/5 flex items-center justify-center text-olive border border-olive/10 group-hover:bg-gold/20 transition-colors">
                          <Package className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-olive">{item.name}</p>
                          {item.quantity < item.threshold && (
                            <span className="text-[8px] font-black uppercase text-rose-500 flex items-center gap-1">
                              <AlertTriangle className="w-2 h-2" /> {t('stockAlert')}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-lg font-serif italic text-olive">{item.quantity}</span>
                      <span className="ml-1 text-xs text-olive/40 font-mono">{item.unit}</span>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-sm font-bold text-olive/40">{item.threshold} {item.unit}</span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex justify-end">
                        <ActionMenu 
                          variant="list"
                          onOpen={() => onEditItem(item)}
                          onEdit={() => onEditItem(item)}
                          onArchive={() => onArchiveItem(item.id)}
                          onDelete={() => onDeleteItem(item.id)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {filteredStock.length === 0 && (
          <div className="py-20 text-center text-olive/30 italic font-bold">
            {t('noData')}
          </div>
        )}
      </div>
    </motion.div>
  );
};
