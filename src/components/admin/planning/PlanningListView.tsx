import React from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarIcon, Plus } from 'lucide-react';
import { Button } from '../../ui/Button';
import { LessonCard } from './LessonCard';

interface PlanningListViewProps {
  lessons: any[];
  onAddLesson: () => void;
  onEditLesson: (lesson: any) => void;
  onDeleteLesson: (id: string) => void;
}

export const PlanningListView: React.FC<PlanningListViewProps> = ({
  lessons, onAddLesson, onEditLesson, onDeleteLesson
}) => {
  const { t } = useTranslation();

  if (lessons.length === 0) {
    return (
      <div className="py-24 flex flex-col items-center justify-center bg-olive/5 rounded-[40px] border-2 border-dashed border-olive/10 text-center">
        <div className="w-20 h-20 bg-olive/5 rounded-full flex items-center justify-center text-olive/20 mb-6">
          <CalendarIcon className="w-10 h-10" />
        </div>
        <h4 className="text-xl font-serif italic text-olive mb-2">{t('planning.noLessonsFound')}</h4>
        <p className="text-sm text-olive/40 mb-8 max-w-xs mx-auto">{t('admin:adjustSearchHint')}</p>
        <Button onClick={onAddLesson}
          className="bg-olive text-white px-8 py-3 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-olive/20">
          <Plus className="w-4 h-4 mr-2" /> {t('planning.addLesson')}
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {lessons.map(lesson => (
        <LessonCard key={lesson.id} lesson={lesson} onEdit={onEditLesson} onDelete={onDeleteLesson} />
      ))}
    </div>
  );
};
