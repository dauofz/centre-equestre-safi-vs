import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Plus, Search, Trash2, Calendar as CalendarIcon, List, Users, LayoutGrid, Download, Upload, Clock } from 'lucide-react';
import { Button } from '../ui/Button';
import { ActionMenu } from '../ui/ActionMenu';
import { format } from 'date-fns';
import { fr, enUS, es, arSA, de, it } from 'date-fns/locale';
import { cn, sortData, exportToCSV } from '../../lib/utils';
import { ModuleControls } from '../ui/ModuleControls';

const dateLocales: Record<string, any> = {
  fr: fr,
  en: enUS,
  es: es,
  ar: arSA,
  de: de,
  it: it
};

interface PlanningModuleProps {
  lessons: any[];
  onAddLesson: () => void;
  onEditLesson: (lesson: any) => void;
  onDeleteLesson: (id: string) => void;
  onImport?: (file: File) => void;
}

export const PlanningModule: React.FC<PlanningModuleProps> = ({ 
  lessons,
  onAddLesson,
  onEditLesson,
  onDeleteLesson,
  onImport
}) => {
  const { t, i18n } = useTranslation();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const [search, setSearch] = React.useState('');
  const [sortBy, setSortBy] = React.useState('start');

  const lang = i18n.language.split('-')[0];
  const currentLocale = dateLocales[lang] || fr;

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
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file && onImport) onImport(file);
        }}
        className="hidden" 
        accept=".csv,.json"
      />
      <ModuleControls 
        title={t('planning.planningModule')}
        viewMode={viewMode}
        setViewMode={setViewMode}
        search={search}
        setSearch={setSearch}
        sortBy={sortBy}
        setSortBy={setSortBy}
        sortOptions={sortOptions}
        placeholder={t('planning.searchLesson')}
        count={filteredLessons.length}
        countLabel={t('planning.sessionsCount')}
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
              onClick={() => exportToCSV(lessons, 'planning')}
              className="px-4 py-2 text-[10px] items-center"
            >
              <Download className="w-3 h-3 mr-2" /> {t('exportData')}
            </Button>
            <Button onClick={onAddLesson} className="px-6 py-2 bg-olive text-white rounded-xl text-[10px] grow sm:grow-0">
              <Plus className="w-3 h-3 mr-2 shadow-xl" /> {t('planning.addLesson')}
            </Button>
          </div>
        }
      />

      {nextSession && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-gold/10 border border-gold/20 p-4 rounded-3xl flex items-center justify-between gap-4 mb-2"
        >
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gold rounded-2xl flex items-center justify-center text-white shadow-lg shadow-gold/20">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-gold">{t('planning.nextSessionTitle')}</p>
              <h4 className="text-lg font-serif italic text-olive">{nextSession.title}</h4>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-black uppercase tracking-widest text-olive/40">
              {format(new Date(nextSession.start), 'EEEE d MMMM', { locale: currentLocale })}
            </p>
            <p className="text-xl font-black text-olive">{format(new Date(nextSession.start), 'HH:mm')}</p>
          </div>
        </motion.div>
      )}

      <div className="bg-white/40 backdrop-blur-xl border border-white/20 p-6 sm:p-8 rounded-[40px] shadow-sm relative overflow-hidden">
        {viewMode === 'grid' ? (
          <>
            <div className="grid grid-cols-7 gap-px bg-olive/5 border border-olive/5 rounded-3xl overflow-hidden backdrop-blur-sm shadow-sm">
              {[t('mon'), t('tue'), t('wed'), t('thu'), t('fri'), t('sat'), t('sun')].map(day => (
                <div key={day} className="bg-white/60 p-4 text-center text-[10px] font-black uppercase tracking-widest text-olive/40 border-b border-olive/5">{day}</div>
              ))}
              {Array.from({ length: 14 }).map((_, i) => {
                const date = new Date(new Date().setDate(new Date().getDate() + i));
                const dayLessons = lessons.filter(l => {
                  const d = l.start;
                  return d && d.getDate() === date.getDate() && d.getMonth() === date.getMonth();
                });
                return (
                  <div key={i} className="bg-white/40 min-h-[140px] p-4 relative group hover:bg-gold/5 transition-all">
                    <span className="text-[10px] font-black text-olive/20">{date.getDate()}</span>
                    <div className="flex flex-col gap-2 mt-2">
                      {dayLessons.map(lesson => (
                        <div 
                          key={lesson.id} 
                          onClick={() => onEditLesson(lesson)}
                          className="p-2 rounded-xl bg-gold/10 border border-gold/20 text-[9px] font-bold text-gold cursor-pointer hover:bg-gold/20 transition-all group/item relative"
                        >
                          <div className="flex justify-between items-center mb-1">
                            <span>{format(lesson.start, 'HH:mm')}</span>
                            <button 
                              onClick={(e) => { e.stopPropagation(); onDeleteLesson(lesson.id); }}
                              className="opacity-0 group-hover/item:opacity-100 p-1 hover:text-rose-500 transition-all"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                          <div className="truncate">{lesson.title}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            {lessons.length === 0 && (
              <div className="mt-8 py-10 text-center bg-olive/5 rounded-3xl border-2 border-dashed border-olive/10">
                <p className="text-olive/40 italic font-serif">{t('planning.noLessonsFound')}</p>
                <Button onClick={onAddLesson} variant="ghost" className="mt-4 text-gold hover:bg-gold/5 text-[10px] font-black uppercase tracking-widest">
                  {t('planning.addLesson')}
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="space-y-4">
            {filteredLessons.length === 0 ? (
              <div className="py-24 flex flex-col items-center justify-center bg-olive/5 rounded-[40px] border-2 border-dashed border-olive/10 text-center">
                <div className="w-20 h-20 bg-olive/5 rounded-full flex items-center justify-center text-olive/20 mb-6">
                  <CalendarIcon className="w-10 h-10" />
                </div>
                <h4 className="text-xl font-serif italic text-olive mb-2">{t('planning.noLessonsFound')}</h4>
                <p className="text-sm text-olive/40 mb-8 max-w-xs mx-auto">Essayez d'ajuster votre recherche ou planifiez une nouvelle séance.</p>
                <Button onClick={onAddLesson} className="bg-olive text-white px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-olive/20">
                  <Plus className="w-4 h-4 mr-2" /> {t('planning.addLesson')}
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredLessons.map(lesson => (
                  <div key={lesson.id} className="p-6 rounded-3xl bg-white border border-olive/5 hover:border-gold transition-all group shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-12 h-12 rounded-2xl bg-gold/5 flex flex-col items-center justify-center text-gold">
                         <span className="text-xs font-black uppercase">{format(lesson.start, 'MMM')}</span>
                         <span className="text-xl font-serif italic">{format(lesson.start, 'dd')}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <ActionMenu
                          variant="list"
                          onOpen={() => onEditLesson(lesson)}
                          onEdit={() => onEditLesson(lesson)}
                          onArchive={() => {/* Archive lesson logic if exists */}}
                          onDelete={() => onDeleteLesson(lesson.id)}
                        />
                      </div>
                    </div>
                    <h5 className="font-bold text-olive mb-1">{lesson.title}</h5>
                    <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-olive/40">
                      <span className="flex items-center gap-1"><CalendarIcon className="w-3 h-3" /> {format(lesson.start, 'HH:mm')}</span>
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {isNaN(parseInt(lesson.capacity)) ? '0' : lesson.capacity} {t('planning.places')}</span>
                      <span className="px-2 py-0.5 rounded-full bg-olive/5 text-olive/60">{lesson.level}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};
