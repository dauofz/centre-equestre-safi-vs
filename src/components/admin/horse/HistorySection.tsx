import React from 'react';
import { useTranslation } from 'react-i18next';
import { History, Calendar, CheckCircle, Info, Activity, Heart, Clock } from 'lucide-react';
import { HorseEvent } from '../../../types';
import { cn } from '../../../lib/utils';

interface HistorySectionProps {
  horseId: string;
  events: HorseEvent[];
}

const getEventTypeLabel = (type: string, t: (key: string) => string) => {
  const labels: Record<string, string> = {
    health: t('health'),
    training: t('training'),
    feeding: t('feeding'),
  };
  return labels[type] || '—';
};

const getEventIcon = (type: string) => {
  switch (type) {
    case 'health': return Heart;
    case 'training': return Activity;
    case 'feeding': return Clock;
    default: return Info;
  }
};

const getEventColor = (severity: string) => {
  switch (severity) {
    case 'high': return 'bg-rose-500 text-white';
    case 'medium': return 'bg-amber-500 text-white';
    case 'low': return 'bg-blue-500 text-white';
    default: return 'bg-olive/10 text-olive/40';
  }
};

export const HistorySection: React.FC<HistorySectionProps> = ({ horseId, events }) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h4 className="text-2xl font-serif italic text-olive">{t('history')}</h4>
      </div>

      <div className="bg-white rounded-[40px] border border-olive/5 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-olive/5 bg-olive/[0.02] flex items-center justify-between">
          <h5 className="text-[10px] font-black uppercase tracking-widest text-olive">{t('eventLog') || 'Journal d\'activités'}</h5>
          <div className="flex items-center gap-2">
             <Calendar className="w-4 h-4 text-olive/20" />
             <span className="text-[9px] font-black uppercase text-olive/40">{t('allTime')}</span>
          </div>
        </div>
        
        <div className="relative p-8 px-12">
          {/* Vertical Line */}
          <div className="absolute left-[59px] top-8 bottom-8 w-px bg-olive/10" />

          <div className="space-y-12">
            {events.length > 0 ? events.map((event, idx) => {
              const Icon = getEventIcon(event.type);
              return (
                <div key={event.id || idx} className="relative flex items-start gap-12 group">
                  {/* Date Bubble */}
                  <div className="shrink-0 w-24 text-right">
                    <p className="text-[9px] font-black uppercase text-olive/20 tracking-tighter">
                      {event.timestamp?.toDate().toLocaleDateString('fr-FR', { month: 'short' })}
                    </p>
                    <p className="text-xl font-serif italic text-olive leading-none">
                      {event.timestamp?.toDate().getDate()}
                    </p>
                    <p className="text-[8px] font-bold text-olive/30 mt-1">
                      {event.timestamp?.toDate().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>

                  {/* Icon Node */}
                  <div className={cn(
                    "absolute left-[50px] w-5 h-5 rounded-full border-4 border-white flex items-center justify-center z-10 transition-transform group-hover:scale-125",
                    getEventColor(event.severity || 'low')
                  )}>
                    <Icon className="w-2.5 h-2.5" />
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                       <span className="px-1.5 py-0.5 rounded-md bg-olive/5 text-olive/40 text-[7px] font-black uppercase tracking-widest border border-olive/10">
                         {getEventTypeLabel(event.type, t)}
                       </span>
                    </div>
                    <h6 className="font-bold text-olive text-lg leading-tight mb-1 group-hover:text-gold transition-colors">{event.title}</h6>
                    <p className="text-sm text-olive/60 mb-3">{event.description}</p>
                    
                    <div className="flex items-center gap-2 text-[9px] font-bold text-olive/20 bg-olive/[0.02] inline-flex px-3 py-1 rounded-full italic">
                       {t('admin:modifiedBy', { author: event.triggeredBy || 'Système' })}
                    </div>
                  </div>
                </div>
              );
            }) : (
              <div className="py-12 text-center">
                <History className="w-12 h-12 text-olive/5 mx-auto mb-4" />
                <p className="text-[10px] uppercase font-black text-olive/20 tracking-widest">{t('admin:noEvent')}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
