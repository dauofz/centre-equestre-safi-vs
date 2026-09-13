import React from 'react';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { CalendarIcon, Users } from 'lucide-react';
import { ActionMenu } from '../../ui/ActionMenu';

interface LessonCardProps {
  lesson: any;
  onEdit: (lesson: any) => void;
  onDelete: (id: string) => void;
}

export const LessonCard: React.FC<LessonCardProps> = ({ lesson, onEdit, onDelete }) => {
  const { t } = useTranslation();

  return (
    <div className="p-6 rounded-3xl bg-white border border-olive/5 hover:border-gold transition-all group shadow-sm">
      <div className="flex justify-between items-start mb-4">
        <div className="w-12 h-12 rounded-2xl bg-gold/5 flex flex-col items-center justify-center text-gold">
          <span className="text-xs font-black uppercase">{format(lesson.start, 'MMM')}</span>
          <span className="text-xl font-serif italic">{format(lesson.start, 'dd')}</span>
        </div>
        <div className="flex items-center gap-2">
          <ActionMenu
            variant="list"
            onOpen={() => onEdit(lesson)}
            onEdit={() => onEdit(lesson)}
            onArchive={() => {}}
            onDelete={() => onDelete(lesson.id)}
          />
        </div>
      </div>
      <h5 className="font-bold text-olive mb-1">{lesson.title}</h5>
      <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-olive/40">
        <span className="flex items-center gap-1">
          <CalendarIcon className="w-3 h-3" /> {format(lesson.start, 'HH:mm')}
        </span>
        <span className="flex items-center gap-1">
          <Users className="w-3 h-3" /> {isNaN(parseInt(lesson.capacity)) ? '0' : lesson.capacity} {t('planning.places')}
        </span>
        <span className="px-2 py-0.5 rounded-full bg-olive/5 text-olive/60">{lesson.level}</span>
      </div>
    </div>
  );
};
