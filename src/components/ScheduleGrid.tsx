import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Calendar, Users, Clock, Target, ShieldCheck } from 'lucide-react';
import { format } from 'date-fns';
import { fr, arSA, enUS } from 'date-fns/locale';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { cn } from '../lib/utils';

interface ScheduleGridProps {
  onBooking: (id: string) => void;
  onCancelBooking: (id: string) => void;
}

export function ScheduleGrid({ onBooking, onCancelBooking }: ScheduleGridProps) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { lessons } = useData();

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <span className="text-olive font-semibold tracking-widest text-xs uppercase">{t('planning')}</span>
          <h2 className="text-4xl font-bold mt-2">{t('nextSessions')}</h2>
        </div>
      </div>

      {lessons.length === 0 ? (
        <Card className="text-center py-20">
          <Calendar className="w-12 h-12 text-ink/10 mx-auto mb-4" />
          <p className="text-ink/60 italic font-serif text-lg">{t('noMoreSessions')}</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {lessons.map((lesson) => {
            const isFull = lesson.riderIds.length >= lesson.maxRiders;
            const isBooked = user && lesson.riderIds.includes(user.uid);
            const locale = i18n.language === 'ar' ? arSA : i18n.language === 'en' ? enUS : fr;

            return (
              <motion.div key={lesson.id} layout>
                <Card className={cn(
                  "relative group hover:border-gold transition-all overflow-hidden",
                  isBooked ? "bg-olive/[0.02] border-olive/20" : ""
                )}>
                  <div className="flex justify-between items-start mb-6">
                    <div className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                      lesson.lessonType === 'Jumping' ? "bg-red-100 text-red-600" :
                      lesson.lessonType === 'Dressage' ? "bg-blue-100 text-blue-600" :
                      "bg-green-100 text-green-600"
                    )}>
                      {lesson.lessonType ? t(lesson.lessonType.toLowerCase()) : ''}
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-black text-gold uppercase tracking-tighter">
                      <Users className="w-3 h-3" />
                      {lesson.riderIds.length}/{lesson.maxRiders} {t('placesLeft')}
                    </div>
                  </div>

                  <h3 className="text-2xl font-bold mb-2">{lesson.title}</h3>
                  
                  <div className="space-y-3 mb-8">
                    <div className="flex items-center gap-2 text-sm text-ink/60 font-serif italic">
                      <Clock className="w-4 h-4 text-gold/60" />
                      {format(lesson.start, 'EEEE d MMMM', { locale })} • {format(lesson.start, 'HH:mm')} - {format(lesson.end, 'HH:mm')}
                    </div>
                    <div className="flex items-center gap-2 text-[10px] uppercase font-black tracking-widest text-olive/40">
                      <Target className="w-4 h-4 text-gold/40" />
                      {t('minLevel')} : {lesson.levelRequired}
                    </div>
                  </div>

                  <Button 
                    variant={isBooked ? 'outline' : isFull ? 'ghost' : 'secondary'}
                    disabled={isFull && !isBooked}
                    onClick={() => isBooked ? onCancelBooking(lesson.id) : onBooking(lesson.id)}
                    className="w-full py-4 text-[10px] uppercase tracking-widest font-black"
                  >
                    {isBooked ? t('cancelBooking') : isFull ? t('full') : t('confirmBooking')}
                  </Button>

                  {isBooked && (
                    <motion.div 
                      initial={{ scale: 0 }} 
                      animate={{ scale: 1 }} 
                      className="absolute -top-12 -right-12 w-24 h-24 bg-gold rounded-full flex items-center justify-center rotate-12"
                    >
                      <ShieldCheck className="w-6 h-6 text-white translate-y-4 -translate-x-4" />
                    </motion.div>
                  )}
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
