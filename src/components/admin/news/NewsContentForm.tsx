import React from 'react';
import { useTranslation } from 'react-i18next';
import { Share2 } from 'lucide-react';

interface NewsContentFormProps {
  draft: any;
  onChange: (draft: any) => void;
}

export const NewsContentForm: React.FC<NewsContentFormProps> = ({ draft, onChange }) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('newsTitle')}</label>
        <input 
          value={draft.title}
          onChange={(e) => onChange({...draft, title: e.target.value})}
          className="w-full bg-white rounded-2xl border-white/50 py-4 px-6 text-olive font-bold text-lg shadow-inner-sm focus:ring-2 focus:ring-gold/20 outline-none transition-all" 
          placeholder={t('newsTitle') || 'Titre de l\'actualité...'} 
        />
      </div>
      <div className="space-y-2">
        <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('newsContent')}</label>
        <textarea 
          value={draft.content}
          onChange={(e) => onChange({...draft, content: e.target.value})}
          className="w-full bg-white rounded-3xl border-white/50 py-4 px-6 text-olive text-sm min-h-[200px] shadow-inner-sm focus:ring-2 focus:ring-gold/20 outline-none transition-all resize-none" 
          placeholder={t('newsContent') || 'Rédigez ici le contenu de l\'actualité...'} 
        />
      </div>
      <div className="space-y-2">
        <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic flex items-center gap-2">
          <Share2 className="w-3 h-3" />
          {t('socialLink')}
        </label>
        <input 
          value={draft.socialLink || ''}
          onChange={(e) => onChange({...draft, socialLink: e.target.value})}
          className="w-full bg-white rounded-2xl border-white/50 py-4 px-6 text-olive font-bold text-sm shadow-inner-sm focus:ring-2 focus:ring-gold/20 outline-none transition-all" 
          placeholder="https://facebook.com/..." 
        />
        <p className="text-[9px] text-olive/30 italic">{t('socialLinkHint')}</p>
      </div>
    </div>
  );
};
