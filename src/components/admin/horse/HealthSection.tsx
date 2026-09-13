import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Heart, Calendar, User, FileText, ChevronRight, AlertCircle } from 'lucide-react';
import { HorseHealthRecord } from '../../../types';
import { cn } from '../../../lib/utils';
import { Button } from '../../ui/Button';

interface HealthSectionProps {
  horseId: string;
  records: HorseHealthRecord[];
  onAddRecord: () => void;
}

export const HealthSection: React.FC<HealthSectionProps> = ({ horseId, records, onAddRecord }) => {
  const { t } = useTranslation();

  const getTypeStyle = (type: string) => {
    switch (type) {
      case 'vaccine': return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
      case 'deworming': return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20';
      case 'vet': return 'bg-rose-500/10 text-rose-600 border-rose-500/20';
      case 'osteo': return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
      case 'dentist': return 'bg-purple-500/10 text-purple-600 border-purple-500/20';
      case 'treatment': return 'bg-rose-600 text-white border-rose-600';
      default: return 'bg-olive/5 text-olive/60 border-olive/10';
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h4 className="text-2xl font-serif italic text-olive">{t('health')}</h4>
        <Button onClick={onAddRecord} size="sm">
          <Plus className="w-4 h-4 mr-2" /> {t('addRecord') || 'Ajouter un soin'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Statistics Cards */}
        <div className="bg-white p-6 rounded-[32px] border border-olive/5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-rose-500/10 rounded-2xl flex items-center justify-center">
            <Heart className="w-6 h-6 text-rose-500" />
          </div>
          <div>
            <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('lastCheck')}</p>
            <p className="font-bold text-olive">{records[0]?.date ? new Date(records[0].date.toDate()).toLocaleDateString() : '—'}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-olive/5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center">
            <Calendar className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('nextCheck')}</p>
            <p className="font-bold text-olive">{t('admin:nextCheckDate')}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[32px] border border-olive/5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center">
            <AlertCircle className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <p className="text-[9px] uppercase font-black tracking-widest text-olive/30">{t('alerts')}</p>
            <p className="font-bold text-olive">1 {t('pending') || 'En attente'}</p>
          </div>
        </div>
      </div>

      {/* Records Timeline */}
      <div className="bg-white rounded-[40px] border border-olive/5 overflow-hidden shadow-sm">
        <div className="p-8 border-b border-olive/5 bg-olive/[0.02]">
          <h5 className="text-[10px] font-black uppercase tracking-widest text-olive">{t('history')}</h5>
        </div>
        
        <div className="divide-y divide-olive/5">
          {records.length > 0 ? records.map((record) => (
            <div key={record.id} className="p-6 md:p-8 hover:bg-olive/[0.01] transition-colors group">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                  <div className="text-center shrink-0 w-16">
                    <p className="text-[10px] font-black uppercase text-olive/20 tracking-tighter">
                      {record.date?.toDate().toLocaleDateString('fr-FR', { month: 'short' })}
                    </p>
                    <p className="text-2xl font-serif italic text-olive leading-none">
                      {record.date?.toDate().getDate()}
                    </p>
                  </div>
                  
                  <div className="w-px h-12 bg-olive/10 hidden md:block" />
                  
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <span className={cn(
                        "px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest border",
                        getTypeStyle(record.type)
                      )}>
                        {t(record.type) || '—'}
                      </span>
                      <h6 className="font-bold text-olive">{record.title}</h6>
                    </div>
                    <p className="text-xs text-olive/40 max-w-xl">{record.description}</p>
                    
                    <div className="flex items-center gap-4 mt-3">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-olive/30">
                        <User className="w-3 h-3" />
                        {record.practitioner}
                      </div>
                      {record.attachments && record.attachments.length > 0 && (
                        <div className="flex items-center gap-1.5 text-[10px] font-bold text-gold">
                          <FileText className="w-3 h-3" />
                          {record.attachments.length} {t('admin:documents')}
                        </div>
                      )}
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
              <p className="text-[10px] uppercase font-black text-olive/20 tracking-[0.2em]">{t('admin:noRecord')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
