import React from 'react';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { Trash2 } from 'lucide-react';
import { Button } from '../../ui/Button';

interface PlanningGridViewProps {
  lessons: any[];
  onAddLesson: () => void;
  onEditLesson: (lesson: any) => void;
  onDeleteLesson: (id: string) => void;
}

export const PlanningGridView: React.FC<PlanningGridViewProps> = ({
  lessons, onAddLesson, onEditLesson, onDeleteLesson
}) => {
  const { t } = useTranslation();

  const weekDays = [t('mon'), t('tue'), t('wed'), t('thu'), t('fri'), t('sat'), t('sun')];

  return (
    <>
      <div className="grid grid-cols-7 gap-px bg-olive/5 border border-olive/5 rounded-3xl overflow-hidden backdrop-blur-sm shadow-sm">
        {weekDays.map(day => (
          <div key={day} className="bg-white/60 p-4 text-center text-[10px] font-black uppercase tracking-widest text-olive/40 border-b border-olive/5">
            {day}
          </div>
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
  );
};
