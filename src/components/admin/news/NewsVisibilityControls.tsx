import React from 'react';
import { useTranslation } from 'react-i18next';

interface NewsVisibilityControlsProps {
  draft: any;
  onChange: (draft: any) => void;
}

export const NewsVisibilityControls: React.FC<NewsVisibilityControlsProps> = ({ draft, onChange }) => {
  const { t } = useTranslation();

  return (
    <div className="p-8 rounded-[40px] bg-olive/5 border border-olive/10 shadow-inner-sm">
      <h5 className="text-[10px] uppercase font-black tracking-widest text-olive/40 mb-6">{t('visibilitySettings')}</h5>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <label className="flex flex-col items-center text-center gap-3 cursor-pointer group">
          <input 
            type="checkbox" 
            checked={draft.showOnHome}
            onChange={(e) => onChange({...draft, showOnHome: e.target.checked})}
            className="w-8 h-8 rounded-xl border-olive/10 text-gold focus:ring-gold transition-all" 
          />
          <span className="text-[10px] font-black uppercase tracking-wider text-olive group-hover:text-gold transition-colors leading-tight">
            {t('showOnVitrine')}
          </span>
        </label>
        <label className="flex flex-col items-center text-center gap-3 cursor-pointer group">
          <input 
            type="checkbox" 
            checked={draft.sendPush}
            onChange={(e) => onChange({...draft, sendPush: e.target.checked})}
            className="w-8 h-8 rounded-xl border-olive/10 text-gold focus:ring-gold transition-all" 
          />
          <span className="text-[10px] font-black uppercase tracking-wider text-olive group-hover:text-gold transition-colors leading-tight">
            {t('sendPushNotification')}
          </span>
        </label>
        <label className="flex flex-col items-center text-center gap-3 cursor-pointer group">
          <input 
            type="checkbox" 
            checked={draft.pinned}
            onChange={(e) => onChange({...draft, pinned: e.target.checked})}
            className="w-8 h-8 rounded-xl border-olive/10 text-gold focus:ring-gold transition-all" 
          />
          <span className="text-[10px] font-black uppercase tracking-wider text-olive group-hover:text-gold transition-colors leading-tight">
            {t('pinToTop')}
          </span>
        </label>
      </div>
    </div>
  );
};
