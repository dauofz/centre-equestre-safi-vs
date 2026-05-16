import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Plus, Camera, Share2 } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';

interface NewsModuleProps {
  newsDraft: any;
  setNewsDraft: (v: any) => void;
  onPublishNews: () => void;
  isSuccess?: boolean;
}

export const NewsModule: React.FC<NewsModuleProps> = ({
  newsDraft,
  setNewsDraft,
  onPublishNews,
  isSuccess = false
}) => {
  const { t } = useTranslation();

  return (
    <motion.div 
      key="comm"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/40 backdrop-blur-xl border border-white/20 p-8 rounded-[40px] shadow-sm"
    >
      <div className="flex justify-between items-center mb-12">
        <div>
          <h4 className="text-3xl font-serif italic text-olive">{t('newsLabel')}</h4>
          <p className="text-[10px] text-olive/40 uppercase tracking-widest font-black">{t('pushToVitrine')}</p>
        </div>
        <div className="flex items-center gap-4">
          {isSuccess && (
            <motion.span 
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-[10px] font-black uppercase tracking-widest text-green-600 italic"
            >
              Publié avec succès
            </motion.span>
          )}
          <Button 
            onClick={onPublishNews} 
            className={cn(
              "px-8 transition-all duration-500",
              isSuccess ? "bg-green-600 shadow-green-500/20" : ""
            )}
          >
            {isSuccess ? (
              <span className="flex items-center gap-2">✓ Publié</span>
            ) : (
              <><Plus className="w-4 h-4 mr-2" /> Publier l'actualité</>
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('newsTitle')}</label>
            <input 
              value={newsDraft.title}
              onChange={(e) => setNewsDraft({...newsDraft, title: e.target.value})}
              className="w-full bg-white rounded-2xl border-white/50 py-4 px-6 text-olive font-bold text-lg" 
              placeholder={t('newsTitle')} 
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('newsContent')}</label>
            <textarea 
              value={newsDraft.content}
              onChange={(e) => setNewsDraft({...newsDraft, content: e.target.value})}
              className="w-full bg-white rounded-3xl border-white/50 py-4 px-6 text-olive text-sm min-h-[200px]" 
              placeholder={t('newsContent')} 
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic flex items-center gap-2">
              <Share2 className="w-3 h-3" />
              {t('socialLink')}
            </label>
            <input 
              value={newsDraft.socialLink || ''}
              onChange={(e) => setNewsDraft({...newsDraft, socialLink: e.target.value})}
              className="w-full bg-white rounded-2xl border-white/50 py-4 px-6 text-olive font-bold text-sm" 
              placeholder="https://facebook.com/..." 
            />
            <p className="text-[9px] text-olive/30 italic">{t('socialLinkHint')}</p>
          </div>
        </div>
        <div className="space-y-8">
          <div className="p-8 rounded-[40px] bg-olive/5 border border-olive/10">
            <h5 className="text-[10px] uppercase font-black tracking-widest text-olive/40 mb-6">{t('visibilitySettings')}</h5>
            <div className="space-y-4">
              <label className="flex items-center gap-4 cursor-pointer group">
                <input 
                  type="checkbox" 
                  checked={newsDraft.showOnHome}
                  onChange={(e) => setNewsDraft({...newsDraft, showOnHome: e.target.checked})}
                  className="w-6 h-6 rounded-lg border-olive/10 text-gold focus:ring-gold" 
                />
                <span className="text-sm font-bold text-olive group-hover:text-gold transition-colors">{t('showOnVitrine')}</span>
              </label>
              <label className="flex items-center gap-4 cursor-pointer group">
                <input 
                  type="checkbox" 
                  checked={newsDraft.sendPush}
                  onChange={(e) => setNewsDraft({...newsDraft, sendPush: e.target.checked})}
                  className="w-6 h-6 rounded-lg border-olive/10 text-gold focus:ring-gold" 
                />
                <span className="text-sm font-bold text-olive group-hover:text-gold transition-colors">{t('sendPushNotification')}</span>
              </label>
              <label className="flex items-center gap-4 cursor-pointer group">
                <input 
                  type="checkbox" 
                  checked={newsDraft.pinned}
                  onChange={(e) => setNewsDraft({...newsDraft, pinned: e.target.checked})}
                  className="w-6 h-6 rounded-lg border-olive/10 text-gold focus:ring-gold" 
                />
                <span className="text-sm font-bold text-olive group-hover:text-gold transition-colors">{t('pinToTop')}</span>
              </label>
            </div>
          </div>
          <div className="relative group aspect-video rounded-[40px] bg-olive/5 border-2 border-dashed border-olive/20 flex flex-col items-center justify-center gap-4 hover:border-gold transition-all cursor-pointer overflow-hidden">
            {newsDraft.image && newsDraft.image.trim() !== "" ? (
              <img src={newsDraft.image} alt="Illustration" className="w-full h-full object-cover" />
            ) : (
              <>
                <Camera className="w-8 h-8 text-olive/20 group-hover:text-gold transition-colors" />
                <span className="text-[10px] uppercase font-black tracking-widest text-olive/20 group-hover:text-gold">{t('addIllustration')}</span>
              </>
            )}
            <input 
              type="file" 
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = (event) => {
                    setNewsDraft({...newsDraft, image: event.target?.result as string});
                  };
                  reader.readAsDataURL(file);
                }
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};
