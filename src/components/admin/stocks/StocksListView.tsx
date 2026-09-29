import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Download, Plus, Upload } from 'lucide-react';
import { Button } from '../../ui/Button';
import { cn, sortData, exportToCSV } from '../../../lib/utils';
import { ModuleControls } from '../../ui/ModuleControls';
import { StockGridCard } from './StockGridCard';
import { StockTableView } from './StockTableView';
import { StockCategoriesBar } from './StockCategoriesBar';

interface StockItem {
  id: string;
  name: string;
  quantity: number;
  threshold: number;
  unit: string;
  category?: string;
}

interface StocksListViewProps {
  stock: StockItem[];
  search: string;
  setSearch: (v: string) => void;
  onAddItem: () => void;
  onEditItem: (item: StockItem) => void;
  onArchiveItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
  onImport?: (file: File) => void;
}

export const StocksListView: React.FC<StocksListViewProps> = ({
  stock,
  search,
  setSearch,
  onAddItem,
  onEditItem,
  onArchiveItem,
  onDeleteItem,
  onImport,
}) => {
  const { t } = useTranslation();

  const [activeCategory, setActiveCategory] = React.useState<string>('all');
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = React.useState('name');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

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
        <StockCategoriesBar
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />

        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 gap-6">
            {filteredStock.map(item => (
              <StockGridCard
                key={item.id}
                item={item}
                onEdit={onEditItem}
                onArchive={onArchiveItem}
                onDelete={onDeleteItem}
              />
            ))}
          </div>
        ) : (
          <StockTableView
            items={filteredStock}
            onEdit={onEditItem}
            onArchive={onArchiveItem}
            onDelete={onDeleteItem}
          />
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
