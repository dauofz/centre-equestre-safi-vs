import React from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Activity, Clock, TrendingUp, User, ChevronRight, Zap } from 'lucide-react';
import { HorseTrainingSession } from '../../../types';
import { cn } from '../../../lib/utils';
import { Button } from '../../ui/Button';

interface TrainingSectionProps {
  horseId: string;
  sessions: HorseTrainingSession[];
  onAddSession: () => void;
}

export const TrainingSection: React.FC<TrainingSectionProps> = ({ horseId, sessions, onAddSession }) => {
  const { t } = useTranslation();

  const getIntensityColor = (intensity: string) => {
    switch (intensity) {
      case 'low': return 'text-emerald-500';
      case 'medium': return 'text-gold';
      case 'high': return 'text-rose-500';
      default: return 'text-olive/40';
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h4 className="text-2xl font-serif italic text-olive">{t('training')}</h4>
        <Button onClick={onAddSession} size="sm">
          <Plus className="w-4 h-4 mr-2" /> {t('addSession') || 'Enregistrer une séance'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-[32px] border border-olive/5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center">
            <Activity className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('sessionsNum') || 'Séances ce mois'}</p>
            <p className="font-bold text-olive">{sessions.length}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-olive/5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-gold/10 rounded-2xl flex items-center justify-center">
            <Clock className="w-6 h-6 text-gold" />
          </div>
          <div>
            <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('totalTime') || 'Temps total'}</p>
            <p className="font-bold text-olive">{sessions.reduce((acc, s) => acc + s.duration, 0)} min</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-olive/5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-emerald-500" />
          </div>
          <div>
            <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('progress')}</p>
            <p className="font-bold text-olive">Stable</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[40px] border border-olive/5 shadow-sm">
        <div className="p-8 border-b border-olive/5 bg-olive/[0.02]">
          <h5 className="text-[10px] font-black uppercase tracking-widest text-olive">{t('history')}</h5>
        </div>
        
        <div className="divide-y divide-olive/5">
          {sessions.length > 0 ? sessions.map((session) => (
            <div key={session.id} className="p-6 md:p-8 hover:bg-olive/[0.01] transition-colors group">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                  <div className="text-center shrink-0 w-16">
                    <p className="text-[10px] font-black uppercase text-olive/20 tracking-tighter">
                      {session.date?.toDate().toLocaleDateString('fr-FR', { month: 'short' })}
                    </p>
                    <p className="text-2xl font-serif italic text-olive leading-none">
                      {session.date?.toDate().getDate()}
                    </p>
                  </div>
                  
                  <div className="w-px h-12 bg-olive/10 hidden md:block" />
                  
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className="px-2 py-0.5 rounded-full bg-olive/5 text-olive/60 border border-olive/10 text-[8px] font-black uppercase tracking-widest">
                        {session.type}
                      </span>
                      <h6 className="font-bold text-olive">{session.duration} min</h6>
                    </div>
                    <p className="text-xs text-olive/40 max-w-xl line-clamp-1">{session.notes || 'Pas de notes pour cette séance.'}</p>
                    
                    <div className="flex items-center gap-4 mt-3">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-olive/30">
                        <User className="w-3 h-3" />
                        {session.trainerId}
                      </div>
                      <div className={cn("flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest", getIntensityColor(session.intensity))}>
                        <Zap className="w-3 h-3" />
                        {session.intensity}
                      </div>
                    </div>
                  </div>
                </div>
                
                <button className="p-3 bg-olive/5 opacity-0 group-hover:opacity-100 transition-all rounded-xl hover:bg-gold hover:text-white">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )) : (
            <div className="p-12 text-center">
              <p className="text-[10px] uppercase font-black text-olive/20 tracking-[0.2em]">{t('noData')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
