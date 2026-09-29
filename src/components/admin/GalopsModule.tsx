import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  ChevronUp, 
  ChevronDown, 
  Info,
  X,
  Edit2
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useData } from '../../context/DataContext';
import { doc, setDoc, addDoc, collection, deleteDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Button } from '../ui/Button';
import { DEFAULT_GALOP_CONFIGS } from '../../constants/galopConfigs';

interface NotificationCallbacks {
  showNotification: (options: { message: string; type?: 'success' | 'error' | 'info'; duration?: number }) => void;
  showConfirm: (options: {
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    type?: 'danger' | 'warning' | 'info';
    onConfirm: () => void;
    onCancel?: () => void;
  }) => void;
}

export const GalopsModule: React.FC<NotificationCallbacks> = ({ showNotification, showConfirm }) => {
  const { t } = useTranslation();
  const { galopLevels } = useData();
  
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [formData, setFormData] = useState<any>({});
  const [loading, setLoading] = useState(false);

  const handleSeedDefaults = async () => {
    showConfirm({
      title: t('admin:loadDefaultLevels'),
      message: t('admin:loadDefaultLevelsConfirm'),
      type: 'warning',
      onConfirm: async () => {
        setLoading(true);
        try {
          const batch = writeBatch(db);
          const config = DEFAULT_GALOP_CONFIGS.find(c => c.id === 'maroc') || DEFAULT_GALOP_CONFIGS[0];
          
          config.levels.forEach(lvl => {
            const docRef = doc(collection(db, 'galop_levels'));
            batch.set(docRef, {
              ...lvl,
              active: true,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp()
            });
          });

          await batch.commit();
          showNotification({ message: t('admin:levelsLoadedSuccess') });
        } catch (e) {
          console.error(e);
          showNotification({ message: t('admin:loadingError'), type: 'error' });
        } finally {
          setLoading(false);
        }
      }
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isEditing === 'new') {
        const order = galopLevels.length > 0 ? Math.max(...galopLevels.map(l => l.order || 0)) + 1 : 1;
        await addDoc(collection(db, 'galop_levels'), {
          ...formData,
          order,
          active: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      } else if (isEditing) {
        await setDoc(doc(db, 'galop_levels', isEditing), {
          ...formData,
          updatedAt: serverTimestamp()
        }, { merge: true });
      }
      showNotification({ message: t('admin:levelSaved') });
      setIsEditing(null);
    } catch (e) {
      console.error(e);
      showNotification({ message: t('admin:savingError'), type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id: string) => {
    showConfirm({
      title: t('confirmDeleteTitle'),
      message: t('confirmDeleteText'),
      type: 'danger',
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, 'galop_levels', id));
          showNotification({ message: t('deleteSuccess') });
        } catch (e) {
          showNotification({ message: 'Erreur lors de la suppression', type: 'error' });
        }
      }
    });
  };

  const moveOrder = async (id: string, direction: 'up' | 'down') => {
    const idx = galopLevels.findIndex(l => l.id === id);
    if (direction === 'up' && idx === 0) return;
    if (direction === 'down' && idx === galopLevels.length - 1) return;

    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    const current = galopLevels[idx];
    const target = galopLevels[targetIdx];

    try {
      await Promise.all([
        setDoc(doc(db, 'galop_levels', current.id), { order: target.order }, { merge: true }),
        setDoc(doc(db, 'galop_levels', target.id), { order: current.order }, { merge: true })
      ]);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-3xl md:text-4xl font-serif italic text-olive">{t('admin:galopReference')}</h2>
          <p className="text-sm text-olive/40 font-bold uppercase tracking-widest">{t('admin:manageGalopLevels')}</p>
        </div>
        <div className="flex items-center gap-4">
          <Button 
            onClick={handleSeedDefaults}
            variant="outline"
            className="border-olive/20 text-olive px-8 py-4 rounded-2xl group transition-all"
          >
            {t('admin:loadDefaults')}
          </Button>
          <Button 
            onClick={() => { setIsEditing('new'); setFormData({ label: '', shortLabel: '', description: '' }); }}
            className="bg-olive hover:bg-gold text-white px-8 py-4 rounded-2xl shadow-xl shadow-olive/10 group transition-all"
          >
            <Plus className="w-5 h-5 mr-2 group-hover:rotate-90 transition-transform" />
            {t('admin:newLevel')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {galopLevels.map((level, idx) => (
          <motion.div 
            key={level.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className={cn(
              "group bg-white p-6 rounded-[32px] border border-stone-200/60 flex items-center justify-between gap-6 transition-all hover:shadow-xl hover:shadow-olive/5 hover:border-gold/20",
              !level.active && "opacity-50 grayscale bg-stone-50"
            )}
          >
            <div className="flex items-center gap-6">
              <div className="w-12 h-12 rounded-2xl bg-olive/5 flex items-center justify-center text-olive font-black text-lg group-hover:bg-gold group-hover:text-white transition-colors">
                {level.shortLabel}
              </div>
              <div className="space-y-1">
                <h4 className="font-serif italic text-xl text-olive">{level.label}</h4>
                <p className="text-[10px] uppercase font-black tracking-widest text-olive/30">{level.description || t('admin:noDescription')}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex flex-col gap-1 mr-4">
                <button 
                  onClick={() => moveOrder(level.id, 'up')}
                  disabled={idx === 0}
                  className="p-1.5 hover:bg-olive/5 rounded-lg text-olive/20 hover:text-olive disabled:opacity-0 transition-all"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => moveOrder(level.id, 'down')}
                  disabled={idx === galopLevels.length - 1}
                  className="p-1.5 hover:bg-olive/5 rounded-lg text-olive/20 hover:text-olive disabled:opacity-0 transition-all"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              <button 
                onClick={() => { setIsEditing(level.id); setFormData(level); }}
                className="w-10 h-10 rounded-xl bg-olive/5 flex items-center justify-center text-olive/40 hover:bg-gold hover:text-white transition-all"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button 
                onClick={() => handleDelete(level.id)}
                className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center text-rose-300 hover:bg-rose-500 hover:text-white transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}

        {galopLevels.length === 0 && (
          <div className="py-20 text-center space-y-4 bg-white/40 rounded-[40px] border-2 border-dashed border-olive/10">
            <Info className="w-12 h-12 text-olive/10 mx-auto" />
            <p className="text-olive/40 font-bold italic">{t('admin:noLevelConfigured')}</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isEditing && (
          <div className="fixed inset-0 z-[10001] flex items-center justify-center p-6 bg-ink/70 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-cream w-full max-w-lg rounded-[40px] overflow-hidden shadow-2xl border border-white/50"
            >
              <div className="bg-olive p-8 text-cream flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                    <ShieldPlus className="w-6 h-6 text-gold" />
                  </div>
                  <h3 className="text-xl font-serif italic uppercase tracking-widest">{isEditing === 'new' ? t('admin:newLevel') : t('admin:editLevel')}</h3>
                </div>
                <button onClick={() => setIsEditing(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X className="w-6 h-6" /></button>
              </div>

              <form onSubmit={handleSave} className="p-8 space-y-6">
                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-olive/40 tracking-widest ml-4">{t('admin:fullLabel')}</label>
                    <input 
                      required
                      value={formData.label || ''}
                      onChange={e => setFormData({ ...formData, label: e.target.value })}
                      className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-6 font-bold text-olive shadow-sm"
                      placeholder={t('admin:levelNamePlaceholder') || 'Ex : Galop 5'}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-olive/40 tracking-widest ml-4">{t('admin:abbreviation')}</label>
                    <input 
                      required
                      maxLength={4}
                      value={formData.shortLabel || ''}
                      onChange={e => setFormData({ ...formData, shortLabel: e.target.value })}
                      className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-6 font-bold text-olive shadow-sm uppercase"
                      placeholder={t('admin:abbreviationPlaceholder') || 'Ex : G5'}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black text-olive/40 tracking-widest ml-4">{t('admin:descriptionContextual')}</label>
                    <textarea 
                      rows={3}
                      value={formData.description || ''}
                      onChange={e => setFormData({ ...formData, description: e.target.value })}
                      className="w-full bg-white rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-6 font-bold text-olive shadow-sm resize-none"
                      placeholder={t('admin:descriptionPlaceholder') || 'Décrivez ce niveau équestre...'}
                    />
                  </div>
                  <div className="flex items-center gap-4 ml-4">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, active: !formData.active })}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative flex items-center px-1",
                        formData.active !== false ? "bg-olive" : "bg-stone-200"
                      )}
                    >
                      <div className={cn("w-4 h-4 bg-white rounded-full shadow-md transition-transform", formData.active !== false ? "translate-x-6" : "translate-x-0")} />
                    </button>
                    <span className="text-xs font-black uppercase text-olive/60 tracking-widest">{t('admin:activeLevel')}</span>
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsEditing(null)}
                    className="flex-1 py-4 rounded-2xl"
                  >
                    {t('admin:cancel')}
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={loading}
                    className="flex-1 bg-olive hover:bg-gold text-white py-4 rounded-2xl shadow-xl shadow-olive/10"
                  >
                    {loading ? '...' : t('admin:save')}
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ShieldPlus = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/>
    <line x1="12" y1="8" x2="12" y2="16"/>
    <line x1="8" y1="12" x2="16" y2="12"/>
  </svg>
);
