import React from 'react';
import { useTranslation } from 'react-i18next';
import { LayoutGrid, List, SortAsc, Search } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Tooltip } from './Tooltip';

interface ModuleControlsProps {
  viewMode: 'grid' | 'list';
  setViewMode: (mode: 'grid' | 'list') => void;
  search: string;
  setSearch: (val: string) => void;
  sortBy: string;
  setSortBy: (val: string) => void;
  sortOptions: { id: string; label: string }[];
  placeholder?: string;
  count?: number;
  countLabel?: string;
  title: string;
  actions?: React.ReactNode;
}

export function ModuleControls({
  viewMode,
  setViewMode,
  search,
  setSearch,
  sortBy,
  setSortBy,
  sortOptions,
  placeholder,
  count,
  countLabel,
  title,
  actions
}: ModuleControlsProps) {
  const { t } = useTranslation();

  return (
    <div className="glass-card p-6 sm:p-8 mb-8">
      <div className="flex flex-col lg:flex-row justify-between items-center gap-6">
        <div className="flex flex-col sm:flex-row lg:flex-col items-center sm:items-end lg:items-start gap-4 lg:gap-0 text-center lg:text-left">
          <h4 className="text-2xl sm:text-3xl font-serif italic text-olive">{title}</h4>
          {(count !== undefined) && (
            <div className="flex items-center justify-center lg:justify-start gap-2 mt-1">
              <span className="w-2 h-2 rounded-full bg-gold"></span>
              <p className="text-[10px] text-olive/30 uppercase tracking-widest font-black">
                {count} {countLabel || t('items')}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center gap-4 w-full lg:w-auto">
          {actions && (
            <div className="flex items-center gap-3 w-full lg:justify-end">
              {actions}
            </div>
          )}
          
          <div className="flex items-center justify-center lg:justify-end w-full sm:w-auto gap-3">
            {/* View Mode */}
            <div className="flex items-center bg-olive/5 p-1 rounded-2xl border border-olive/5">
              <Tooltip content={t('viewGrid')} position="top">
                <button 
                  onClick={() => setViewMode('grid')}
                  className={cn(
                    "p-2.5 rounded-xl transition-all flex justify-center",
                    viewMode === 'grid' ? "bg-white text-gold shadow-sm" : "text-olive/40 hover:text-olive"
                  )}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </Tooltip>
              <Tooltip content={t('viewList')} position="top">
                <button 
                  onClick={() => setViewMode('list')}
                  className={cn(
                    "p-2.5 rounded-xl transition-all flex justify-center",
                    viewMode === 'list' ? "bg-white text-gold shadow-sm" : "text-olive/40 hover:text-olive"
                  )}
                >
                  <List className="w-4 h-4" />
                </button>
              </Tooltip>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
