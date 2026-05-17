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
          <span className="text-olive font-semibold tracking-widest text-xs uppercase">{t('planning.planningModule')}</span>
          <h2 className="text-4xl font-bold mt-2">{t('planning.nextSessionTitle')}</h2>
        </div>
      </div>

      {lessons.length === 0 ? (
        <Card className="text-center py-20">
          <Calendar className="w-12 h-12 text-ink/10 mx-auto mb-4" />
          <p className="text-ink/60 italic font-serif text-lg">{t('planning.noMoreSessions')}</p>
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
                  "relative group transition-all overflow-hidden border-2",
                  isBooked ? "bg-gold/[0.03] border-gold shadow-lg shadow-gold/10" : 
                  isFull ? "bg-ink/5 border-olive/5 opacity-60 grayscale" : 
                  "bg-white border-olive/10 hover:border-gold"
                )}>
                  {/* Status Badge Overlays */}
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex flex-col gap-2">
                      <div className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest w-fit",
                        lesson.lessonType === 'Jumping' ? "bg-red-100 text-red-600" :
                        lesson.lessonType === 'Dressage' ? "bg-blue-100 text-blue-600" :
                        "bg-green-100 text-green-600"
                      )}>
                        {lesson.lessonType ? t(lesson.lessonType.toLowerCase()) : ''}
                      </div>
                      
                      {isBooked ? (
                        <div className="flex items-center gap-1.5 px-3 py-1 bg-gold text-white rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm">
                          <ShieldCheck className="w-3 h-3" />
                          {t('planning.booked')}
                        </div>
                      ) : isFull ? (
                        <div className="flex items-center gap-1.5 px-3 py-1 bg-ink/20 text-ink/60 rounded-full text-[9px] font-black uppercase tracking-widest">
                          <Users className="w-3 h-3" />
                          {t('planning.full')}
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-600 rounded-full text-[9px] font-black uppercase tracking-widest">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          {t('planning.available')}
                        </div>
                      )}
                    </div>

                    <div className={cn(
                      "flex items-center gap-1 text-[10px] font-black uppercase tracking-tighter",
                      isBooked ? "text-gold" : isFull ? "text-ink/40" : "text-gold"
                    )}>
                      <Users className="w-3 h-3" />
                      {lesson.riderIds.length}/{lesson.maxRiders} {t('planning.placesLeft')}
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
                      {t('planning.minLevel')} : Galop {lesson.levelRequired}
                    </div>
                  </div>

                  <Button 
                    variant={isBooked ? 'outline' : isFull ? 'ghost' : 'secondary'}
                    disabled={isFull && !isBooked}
                    onClick={() => isBooked ? onCancelBooking(lesson.id) : onBooking(lesson.id)}
                    className={cn(
                      "w-full py-4 text-[10px] uppercase tracking-widest font-black transition-all",
                      isBooked ? "border-gold text-gold hover:bg-gold hover:text-white" : ""
                    )}
                  >
                    {isBooked ? t('planning.cancelBooking') : isFull ? t('planning.full') : t('planning.confirmBooking')}
                  </Button>

                  {isBooked && (
                    <motion.div 
                      initial={{ scale: 0 }} 
                      animate={{ scale: 1 }} 
                      className="absolute -top-12 -right-12 w-24 h-24 bg-gold/10 rounded-full flex items-center justify-center rotate-12 -z-0"
                    >
                      <ShieldCheck className="w-6 h-6 text-gold/20 translate-y-4 -translate-x-4" />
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
