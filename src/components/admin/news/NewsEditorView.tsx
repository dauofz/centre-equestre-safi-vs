import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Plus } from 'lucide-react';
import { Button } from '../../ui/Button';
import { cn } from '../../../lib/utils';
import { NewsContentForm } from './NewsContentForm';
import { NewsMediaSection } from './NewsMediaSection';
import { NewsVisibilityControls } from './NewsVisibilityControls';

interface NewsEditorViewProps {
  newsDraft: any;
  setNewsDraft: (v: any) => void;
  onPublishNews: () => void;
  isSuccess?: boolean;
}

export const NewsEditorView: React.FC<NewsEditorViewProps> = ({
  newsDraft,
  setNewsDraft,
  onPublishNews,
  isSuccess = false,
}) => {
  const { t } = useTranslation();

  return (
    <motion.div 
      key="comm"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/40 backdrop-blur-xl border border-white/20 p-8 rounded-[40px] shadow-sm"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h4 className="text-3xl font-serif italic text-olive">{t('newsLabel')}</h4>
          <p className="text-[10px] text-olive/40 uppercase tracking-widest font-black">{t('pushToVitrine')}</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          {isSuccess && (
            <motion.span 
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-[10px] font-black uppercase tracking-widest text-green-600 italic"
            >
              {t('publishedSuccessfully')}
            </motion.span>
          )}
          <Button 
            onClick={onPublishNews} 
            className={cn(
              "px-8 py-6 transition-all duration-500 w-full md:w-auto",
              isSuccess ? "bg-green-600 shadow-green-500/20" : ""
            )}
          >
            {isSuccess ? (
              <span className="flex items-center gap-2">✓ {t('publishedSuccessfully')}</span>
            ) : (
              <><Plus className="w-4 h-4 mr-2" /> {t('publishNews')}</>
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div>
          <NewsContentForm draft={newsDraft} onChange={setNewsDraft} />
        </div>
        <div className="space-y-8">
          <NewsMediaSection draft={newsDraft} onChange={setNewsDraft} />
          <NewsVisibilityControls draft={newsDraft} onChange={setNewsDraft} />
        </div>
      </div>
    </motion.div>
  );
};
