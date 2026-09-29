import React from 'react';
import { useTranslation } from 'react-i18next';
import { Utensils, Save, Droplets, Info } from 'lucide-react';
import { HorseFeedingPlan } from '../../../types';
import { Button } from '../../ui/Button';

interface FeedingSectionProps {
  horseId: string;
  feedingPlan: HorseFeedingPlan | null;
  onSave: (data: Partial<HorseFeedingPlan>) => void;
}

export const FeedingSection: React.FC<FeedingSectionProps> = ({ horseId, feedingPlan, onSave }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = React.useState<Partial<HorseFeedingPlan>>(feedingPlan || {
    morning: '',
    midday: '',
    evening: '',
    supplements: '',
    waterCheck: true,
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h4 className="text-2xl font-serif italic text-olive">{t('feeding')}</h4>
        <div className="flex items-center gap-2 text-[10px] font-black uppercase text-olive/40 bg-white px-4 py-2 rounded-full border border-olive/5 shadow-sm">
          <Droplets className="w-3 h-3 text-blue-500" />
          {t('admin:autoWaterStatus', { status: formData.waterCheck ? t('admin:enabled') : t('admin:disabled') })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="bg-white p-8 rounded-[40px] shadow-sm border border-olive/5 space-y-6">
            <div className="grid grid-cols-1 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 px-2">{t('morning')}</label>
                <div className="relative group">
                  <Utensils className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/10 group-focus-within:text-gold transition-colors" />
                  <input 
                    type="text" 
                    value={formData.morning || ''} 
                    onChange={e => setFormData({...formData, morning: e.target.value})}
                    placeholder={t('admin:feedingMorningExample') || 'Ex : 2L granulés + foin'}
                    className="w-full bg-olive/[0.02] border-none focus:ring-2 focus:ring-gold py-4 ps-12 pe-4 rounded-2xl font-bold text-olive transition-all"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 px-2">{t('midday')}</label>
                <input 
                  type="text" 
                  value={formData.midday || ''} 
                  onChange={e => setFormData({...formData, midday: e.target.value})}
                  placeholder={t('admin:feedingMiddayExample') || 'Ex : Foin à volonté'}
                  className="w-full bg-olive/[0.02] border-none focus:ring-2 focus:ring-gold py-4 px-6 rounded-2xl font-bold text-olive transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 px-2">{t('evening')}</label>
                <input 
                  type="text" 
                  value={formData.evening || ''} 
                  onChange={e => setFormData({...formData, evening: e.target.value})}
                  placeholder={t('admin:feedingEveningExample') || 'Ex : 2L granulés + mash le mercredi'}
                  className="w-full bg-olive/[0.02] border-none focus:ring-2 focus:ring-gold py-4 px-6 rounded-2xl font-bold text-olive transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 px-2">{t('supplements')}</label>
                <textarea 
                  value={formData.supplements || ''} 
                  onChange={e => setFormData({...formData, supplements: e.target.value})}
                  placeholder={t('admin:feedingSupplementsExample') || 'Ex : Électrolytes, biotine, compléments articulaires...'}
                  className="w-full bg-olive/[0.02] border-none focus:ring-2 focus:ring-gold py-4 px-6 rounded-2xl font-bold text-olive transition-all h-24 no-scrollbar"
                />
              </div>
            </div>

            <Button type="submit" className="w-full h-14">
              <Save className="w-5 h-5 mr-3" /> {t('admin:updateFeeding')}
            </Button>
          </div>
        </form>

        <div className="space-y-8">
          <div className="bg-gold/5 p-8 rounded-[40px] border border-gold/10">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-10 h-10 bg-gold/10 rounded-2xl flex items-center justify-center">
                <Info className="w-5 h-5 text-gold" />
              </div>
              <h5 className="text-lg font-serif italic text-olive">{t('admin:nutritionalNotes')}</h5>
            </div>
            <p className="text-sm text-olive/60 leading-relaxed italic">
              {t('admin:nutritionalAdvice')}
            </p>
          </div>

          <div className="bg-white p-8 rounded-[40px] border border-olive/5 shadow-sm">
             <h5 className="text-[10px] font-black uppercase tracking-widest text-olive/40 mb-6 px-2">{t('admin:feedingHistory')}</h5>
             <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-olive/5 rounded-2xl">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <div>
                    <p className="text-xs font-bold text-olive">{t('admin:currentStable')}</p>
                    <p className="text-[9px] text-olive/40">{t('admin:lastModified', { date: '12 Jan 2024' })}</p>
                  </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
