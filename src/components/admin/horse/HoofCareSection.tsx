import React from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Hammer, Calendar, User, ChevronRight } from 'lucide-react';
import { HorseHoofCare } from '../../../types';
import { cn } from '../../../lib/utils';
import { Button } from '../../ui/Button';

interface HoofCareSectionProps {
  horseId: string;
  records: HorseHoofCare[];
  onAddRecord: () => void;
}

export const HoofCareSection: React.FC<HoofCareSectionProps> = ({ horseId, records, onAddRecord }) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h4 className="text-2xl font-serif italic text-olive">{t('hoofCare')}</h4>
        <Button onClick={onAddRecord} size="sm">
          <Plus className="w-4 h-4 mr-2" /> {t('addHoofCare') || 'Enregistrer parage/ferrure'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-[32px] border border-olive/5 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center">
            <Hammer className="w-6 h-6 text-amber-600" />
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
            <p className="font-bold text-olive">Dans 4 semaines</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[40px] border border-olive/5 shadow-sm">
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
                      <span className="px-2 py-0.5 rounded-full bg-olive/5 text-olive/60 border border-olive/10 text-[8px] font-black uppercase tracking-widest">
                        {record.type}
                      </span>
                      <h6 className="font-bold text-olive">{record.technician}</h6>
                    </div>
                    <p className="text-xs text-olive/40 max-w-xl">{record.notes}</p>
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
