import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Plus, Upload, Download } from 'lucide-react';
import { Button } from '../../ui/Button';
import { sortData, exportToCSV } from '../../../lib/utils';
import { ModuleControls } from '../../ui/ModuleControls';
import { NextSessionBanner } from './NextSessionBanner';
import { PlanningGridView } from './PlanningGridView';
import { PlanningListView } from './PlanningListView';

interface PlanningScheduleViewProps {
  lessons: any[];
  onAddLesson: () => void;
  onEditLesson: (lesson: any) => void;
  onDeleteLesson: (id: string) => void;
  onImport?: (file: File) => void;
}

export const PlanningScheduleView: React.FC<PlanningScheduleViewProps> = ({
  lessons, onAddLesson, onEditLesson, onDeleteLesson, onImport
}) => {
  const { t, i18n } = useTranslation();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const [search, setSearch] = React.useState('');
  const [sortBy, setSortBy] = React.useState('start');

  const lang = i18n.language.split('-')[0];
  const now = new Date();

  const nextSession = [...lessons]
    .filter(l => l.start && new Date(l.start) > now)
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())[0];

  const filteredLessons = sortData(lessons.filter(l => {
    const s = search.toLowerCase();
    return (l.title?.toLowerCase() || '').includes(s) ||
           (l.level?.toLowerCase() || '').includes(s);
  }), sortBy);

  const sortOptions = [
    { id: 'start', label: t('sort_date') },
    { id: 'title', label: t('sort_name') },
    { id: 'capacity', label: t('sort_capacity') },
  ];

  return (
    <motion.div
      key="planning"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-4"
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={(e) => { const f = e.target.files?.[0]; if (f && onImport) onImport(f); }}
        className="hidden"
        accept=".csv,.json"
      />
      <ModuleControls
        title={t('planningModule')}
        viewMode={viewMode}
        setViewMode={setViewMode}
        search={search}
        setSearch={setSearch}
        sortBy={sortBy}
        setSortBy={setSortBy}
        sortOptions={sortOptions}
        placeholder={t('planning.searchLesson') || 'Rechercher une séance...'}
        count={filteredLessons.length}
        countLabel={t('planning.sessionsCount')}
        actions={
          <div className="flex gap-2 w-full sm:w-auto">
            <Button variant="outline" onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 text-[10px] items-center">
              <Upload className="w-3 h-3 mr-2" /> {t('importData')}
            </Button>
            <Button variant="outline" onClick={() => exportToCSV(lessons, 'planning')}
              className="px-4 py-2 text-[10px] items-center">
              <Download className="w-3 h-3 mr-2" /> {t('exportData')}
            </Button>
            <Button onClick={onAddLesson} className="px-6 py-2 bg-olive text-white rounded-xl text-[10px] grow sm:grow-0">
              <Plus className="w-3 h-3 mr-2 shadow-xl" /> {t('planning.addLesson')}
            </Button>
          </div>
        }
      />

      <NextSessionBanner nextSession={nextSession} language={lang} />

      <div className="bg-white/40 backdrop-blur-xl border border-white/20 p-6 sm:p-8 rounded-[40px] shadow-sm relative overflow-hidden">
        {viewMode === 'grid' ? (
          <PlanningGridView
            lessons={lessons}
            onAddLesson={onAddLesson}
            onEditLesson={onEditLesson}
            onDeleteLesson={onDeleteLesson}
          />
        ) : (
          <PlanningListView
            lessons={filteredLessons}
            onAddLesson={onAddLesson}
            onEditLesson={onEditLesson}
            onDeleteLesson={onDeleteLesson}
          />
        )}
      </div>
    </motion.div>
  );
};
