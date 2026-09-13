import React from 'react';
import { useTranslation } from 'react-i18next';
import { Smile, Frown, Shield, AlertTriangle, MessageSquare, Plus } from 'lucide-react';
import { HorseBehaviorNote } from '../../../types';
import { Button } from '../../ui/Button';

interface BehaviorSectionProps {
  horseId: string;
  notes: HorseBehaviorNote[];
  onAddNote: () => void;
}

export const BehaviorSection: React.FC<BehaviorSectionProps> = ({ horseId, notes, onAddNote }) => {
  const { t } = useTranslation();

  const NOTE_TYPE_LABELS: Record<string, string> = {
    positive: t('positive'),
    negative: t('negative'),
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h4 className="text-2xl font-serif italic text-olive">{t('behavior')}</h4>
        <Button onClick={onAddNote} size="sm">
          <Plus className="w-4 h-4 mr-2" /> {t('admin:newNote')}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-[40px] border border-olive/5 shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-gold/10 rounded-2xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-gold" />
            </div>
            <div>
              <h5 className="font-bold text-olive">{t('admin:generalTemperament')}</h5>
              <p className="text-xs text-olive/40">{t('admin:globalEvaluation')}</p>
            </div>
          </div>
          <div className="space-y-4">
             {[t('admin:sociable'), t('admin:calm'), t('admin:attentive')].map(trait => (
               <div key={trait} className="flex items-center justify-between p-3 bg-olive/[0.02] rounded-2xl border border-olive/5">
                 <span className="text-sm text-olive">{trait}</span>
                 <CheckCircle className="w-4 h-4 text-emerald-500" />
               </div>
             ))}
          </div>
        </div>

        <div className="bg-white p-8 rounded-[40px] border border-olive/5 shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-rose-500/10 rounded-2xl flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-rose-500" />
            </div>
            <div>
              <h5 className="font-bold text-olive">{t('admin:attentionPoints')}</h5>
              <p className="text-xs text-olive/40">{t('admin:specificBehaviors')}</p>
            </div>
          </div>
          <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100 text-sm text-rose-700 italic">
            "Réagit vivement aux bruits métalliques soudains."
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[40px] border border-olive/5 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-olive/5 bg-olive/[0.02]">
          <h5 className="text-[10px] font-black uppercase tracking-widest text-olive">{t('admin:recentNotes')}</h5>
        </div>
        <div className="divide-y divide-olive/5">
          {notes.length > 0 ? notes.map((note) => (
            <div key={note.id} className="p-8 hover:bg-olive/[0.01] transition-colors">
              <div className="flex items-start gap-6">
                <div className="w-10 h-10 bg-olive/5 rounded-full flex items-center justify-center shrink-0">
                  <MessageSquare className="w-5 h-5 text-olive/40" />
                </div>
                <div>
                   <div className="flex items-center gap-2 mb-1">
                     <span className={cn(
                       "px-1.5 py-0.5 rounded-md text-[7px] font-black uppercase tracking-widest",
                       note.type === 'positive' ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
                     )}>
                       {NOTE_TYPE_LABELS[note.type] || '—'}
                     </span>
                     <span className="text-xs text-olive/20 font-bold">{note.date?.toDate().toLocaleDateString()}</span>
                   </div>
                   <p className="text-sm text-olive/70">{note.content}</p>
                </div>
              </div>
            </div>
          )) : (
            <div className="p-12 text-center text-olive/20 uppercase font-black text-[10px] tracking-widest">
              {t('admin:noNoteEntered')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

function CheckCircle(props: any) {
  return (
    <svg 
      {...props} 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(' ');
}
