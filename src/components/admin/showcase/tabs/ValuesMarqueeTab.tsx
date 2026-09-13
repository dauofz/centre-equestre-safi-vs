import React from 'react';
import { motion } from 'motion/react';
import { Plus, GripVertical, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { Icon } from '../../../ui/Icon';
import { useTranslation } from 'react-i18next';
import { Button } from '../../../ui/Button';
import { ShowcaseSection, ValuesMarqueeItem } from '../../../../types/showcase';
import { cn } from '../../../../lib/utils';
import { HorseIcon } from '../../../ui/HorseIcon';

interface ValuesMarqueeTabProps {
  editedSection: Partial<ShowcaseSection>;
  setEditedSection: React.Dispatch<React.SetStateAction<Partial<ShowcaseSection>>>;
  activeLang?: string;
}

const generateId = () => Math.random().toString(36).substring(2, 9);

const ICON_OPTIONS = [
  { id: 'horse', label: 'Cheval', iconName: 'Compass' },
  { id: 'star', label: 'Étoile', iconName: 'Star' },
  { id: 'sparkles', label: 'Étincelle', iconName: 'Sparkles' },
  { id: 'shield', label: 'Bouclier', iconName: 'Shield' },
  { id: 'heart', label: 'Cœur', iconName: 'Heart' },
  { id: 'award', label: 'Médaille', iconName: 'Award' },
  { id: 'zap', label: 'Énergie', iconName: 'Zap' },
  { id: 'compass', label: 'Boussole', iconName: 'Compass' },
  { id: 'dot', label: 'Point', iconName: 'Circle' },
];

export const ValuesMarqueeTab: React.FC<ValuesMarqueeTabProps> = ({
  editedSection,
  setEditedSection,
  activeLang = 'fr',
}) => {
  const { t } = useTranslation('admin');

  const marqueeData = (editedSection as any)?.data || { items: [], speed: 40, direction: 'left', pauseOnHover: true };

  const syncItems = (newItems: ValuesMarqueeItem[], extraDataPatch?: Record<string, any>) => {
    setEditedSection(prev => {
      const currentData = (prev as any)?.data || { items: [], speed: 40, direction: 'left', pauseOnHover: true };
      const updatedData = { ...currentData, items: newItems, ...(extraDataPatch || {}) };
      
      // Also sync to content.items so both data structures are in harmony
      const syncedContentItems = newItems.map((item, idx) => ({
        id: item.id || `val-${idx}`,
        title: item.label,
        description: item.description || '',
        icon: item.icon || 'Star',
        isHighlighted: !!item.highlight,
        order: (idx + 1) * 10,
      }));

      return {
        ...prev,
        data: updatedData as any,
        content: {
          ...(prev?.content || {}),
          items: syncedContentItems as any,
        } as any,
      };
    });
  };

  const updateData = (patch: Partial<typeof marqueeData>) => {
    setEditedSection(prev => {
      const currentData = (prev as any)?.data || { items: [], speed: 40, direction: 'left', pauseOnHover: true };
      return {
        ...prev,
        data: { ...currentData, ...patch } as any,
      };
    });
  };

  const updateLayout = (patch: Record<string, any>) => {
    setEditedSection(prev => ({
      ...prev,
      layout: {
        ...(prev?.layout || {}),
        ...patch,
      } as any,
    }));
  };

  const handleAddItem = () => {
    const newItem: ValuesMarqueeItem = {
      id: generateId(),
      label: '',
      description: '',
      icon: '',
      highlight: false,
    };
    syncItems([...(marqueeData.items || []), newItem]);
  };

  const handleRemoveItem = (idx: number) => {
    const updated = marqueeData.items.filter((_: any, i: number) => i !== idx);
    syncItems(updated);
  };

  const handleMoveItem = (idx: number, dir: 'up' | 'down') => {
    const targetIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= marqueeData.items.length) return;
    const itemsCopy = [...marqueeData.items];
    const temp = itemsCopy[idx];
    itemsCopy[idx] = itemsCopy[targetIdx];
    itemsCopy[targetIdx] = temp;
    syncItems(itemsCopy);
  };

  const handleItemChange = (idx: number, field: keyof ValuesMarqueeItem, value: any) => {
    const newItems = [...(marqueeData.items || [])];
    newItems[idx] = { ...newItems[idx], [field]: value };
    syncItems(newItems);
  };

  const validItems = (marqueeData.items || []).filter((item: ValuesMarqueeItem) => item.label && item.label.trim());

  return (
    <motion.div
      key="values-marquee"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-4xl space-y-8"
    >
      {/* Aperçu en direct du défilement */}
      {validItems.length > 0 && (
        <div className="bg-cream rounded-[32px] border border-olive/10 p-6 overflow-hidden shadow-inner">
          <div className="flex items-center justify-between mb-4">
            <p className="text-[9px] font-black uppercase tracking-widest text-olive/60">Aperçu interactif du défilement</p>
            <span className="text-[8px] font-bold text-gold uppercase tracking-wider bg-gold/10 px-2 py-0.5 rounded-full">
              {marqueeData.speed || 40}s • {marqueeData.direction === 'right' ? '→ Droite' : '← Gauche'}
            </span>
          </div>
          <div className="overflow-hidden">
            <motion.div
              animate={{ x: marqueeData.direction === 'right' ? [-1000, 0] : [0, -1000] }}
              transition={{ duration: marqueeData.speed || 40, repeat: Infinity, ease: 'linear' }}
              className="flex whitespace-nowrap gap-16 items-center"
            >
              {[...Array(6)].map((_, i) => (
                <div key={i} className="flex gap-12 items-center">
                  {validItems.map((item: ValuesMarqueeItem, vi: number) => (
                    <React.Fragment key={vi}>
                      {vi > 0 && <span className="w-2 h-2 rounded-full bg-gold shrink-0" />}
                      <span className={`text-2xl font-serif italic uppercase whitespace-nowrap ${
                        item.highlight ? 'text-gold' : 'text-olive'
                      }`}>
                        {item.label}
                      </span>
                    </React.Fragment>
                  ))}
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      )}

      {/* En-tête de la section */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h4 className="text-lg font-serif italic text-olive">{t('valuesMarqueeTitle', { defaultValue: 'Gestion des valeurs' })}</h4>
          <p className="text-[10px] font-bold text-olive/40 uppercase tracking-widest">{t('valuesMarqueeDesc', { defaultValue: 'Ajoutez, modifiez ou réorganisez les mots-clés du défilement' })}</p>
        </div>
        <Button onClick={handleAddItem} size="sm" className="bg-gold text-olive border-none shadow-lg shadow-gold/20">
          <Plus className="w-4 h-4 mr-2" /> {t('addValue', { defaultValue: 'Ajouter une valeur' })}
        </Button>
      </div>

      {/* Liste des valeurs éditables */}
      <div className="space-y-4">
        {marqueeData.items.map((item: ValuesMarqueeItem, idx: number) => (
          <div key={item.id} className="group bg-stone-50 rounded-[32px] border border-stone-100 p-6 hover:bg-white hover:shadow-xl hover:border-gold/20 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center text-stone-400 border border-stone-100 shadow-sm">
                  <GripVertical className="w-4 h-4" />
                </div>
                <span className="font-serif italic text-olive font-bold">
                  {item.label || t('newValue', { defaultValue: 'Nouvelle valeur' })}
                </span>
                {item.highlight && (
                  <span className="text-[8px] font-black uppercase tracking-wider bg-gold/15 text-gold border border-gold/30 px-2 py-0.5 rounded-full">
                    Mis en avant
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                {/* Monter */}
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMoveItem(idx, 'up')}
                  className="p-1.5 text-stone-400 hover:text-stone-800 disabled:opacity-30 rounded-lg hover:bg-stone-100"
                  title="Monter"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                {/* Descendre */}
                <button
                  type="button"
                  disabled={idx === marqueeData.items.length - 1}
                  onClick={() => handleMoveItem(idx, 'down')}
                  className="p-1.5 text-stone-400 hover:text-stone-800 disabled:opacity-30 rounded-lg hover:bg-stone-100"
                  title="Descendre"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                {/* Supprimer */}
                <button 
                  type="button"
                  onClick={() => handleRemoveItem(idx)} 
                  className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                  title="Supprimer cette valeur"
                >
                  <Trash2 className="w-4 h-4 lucide-trash-2" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Libellé */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-[8px] uppercase font-bold tracking-widest text-olive/50">{t('valueLabel', { defaultValue: 'Libellé' })}</label>
                  <span className="text-[7px] font-black uppercase text-gold bg-gold/10 px-1.5 py-0.5 rounded">{activeLang.toUpperCase()}</span>
                </div>
                <input
                  value={item.label}
                  onChange={(e) => handleItemChange(idx, 'label', e.target.value)}
                  className="w-full bg-white rounded-xl border border-stone-200 py-2.5 px-4 text-xs font-bold text-stone-900 focus:outline-none focus:border-gold"
                  placeholder={t('valueLabelPlaceholder', { defaultValue: 'Ex: Excellence, Tradition...' })}
                />
              </div>

              {/* Description (optionnel) */}
              <div className="space-y-2">
                <label className="text-[8px] uppercase font-bold tracking-widest text-olive/50">{t('valueDescription', { defaultValue: 'Description (optionnel)' })}</label>
                <input
                  value={item.description || ''}
                  onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                  className="w-full bg-white rounded-xl border border-stone-200 py-2.5 px-4 text-xs text-stone-800 focus:outline-none focus:border-gold"
                  placeholder={t('valueDescriptionPlaceholder', { defaultValue: 'Brève description...' })}
                />
              </div>

              {/* Sélecteur d'icône rapide */}
              <div className="space-y-2 md:col-span-2">
                <label className="text-[8px] uppercase font-bold tracking-widest text-olive/50">
                  {t('valueIcon', { defaultValue: 'Icône ou Séparateur' })}
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {ICON_OPTIONS.map((opt) => {
                    const isSelected = (item.icon || '').toLowerCase() === opt.id.toLowerCase() || (!item.icon && opt.id === 'horse');
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleItemChange(idx, 'icon', opt.id)}
                        className={cn(
                          "px-2.5 py-1.5 rounded-xl border flex items-center gap-1.5 text-[9px] font-bold transition-all",
                          isSelected
                            ? "bg-gold text-olive border-gold shadow-sm font-black"
                            : "bg-white text-stone-600 border-stone-200 hover:border-gold/50"
                        )}
                      >
                        {opt.id === 'horse' ? (
                          <HorseIcon className="w-3.5 h-3.5" />
                        ) : (
                          <Icon name={opt.iconName || 'Star'} className="w-3.5 h-3.5" />
                        )}
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                  <input
                    value={item.icon || ''}
                    onChange={(e) => handleItemChange(idx, 'icon', e.target.value)}
                    className="w-28 bg-white rounded-xl border border-stone-200 py-1 px-2.5 text-[10px] font-mono focus:outline-none focus:border-gold"
                    placeholder={t('valueIconPlaceholder', { defaultValue: 'Ex: Star, Heart, Shield...' })}
                  />
                </div>
              </div>

              {/* Mettre en avant */}
              <div className="flex items-center gap-3 pt-2 md:col-span-2">
                <label className="flex items-center gap-2 cursor-pointer bg-white px-4 py-2 rounded-xl border border-stone-200 hover:border-gold/40 transition-all">
                  <input
                    type="checkbox"
                    checked={!!item.highlight}
                    onChange={(e) => handleItemChange(idx, 'highlight', e.target.checked)}
                    className="w-4 h-4 rounded border-stone-300 text-gold focus:ring-gold"
                  />
                  <span className="text-[10px] font-black uppercase tracking-widest text-olive">{t('valueHighlight', { defaultValue: 'Mettre en avant' })}</span>
                </label>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Paramètres généraux du défilement & Style */}
      <div className="bg-stone-50 rounded-[32px] border border-stone-100 p-6 space-y-6">
        <h5 className="text-sm font-serif italic text-olive">{t('marqueeSettings', { defaultValue: 'Paramètres du défilement' })}</h5>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Vitesse */}
          <div className="space-y-2">
            <label className="text-[8px] uppercase font-bold tracking-widest text-olive/50">{t('marqueeSpeed', { defaultValue: 'Vitesse (secondes)' })}</label>
            <input
              type="number"
              min="10"
              max="120"
              value={marqueeData.speed || 40}
              onChange={(e) => updateData({ speed: parseInt(e.target.value) || 40 })}
              className="w-full bg-white rounded-xl border border-stone-200 py-2 px-4 text-xs font-bold"
            />
          </div>

          {/* Direction */}
          <div className="space-y-2">
            <label className="text-[8px] uppercase font-bold tracking-widest text-olive/50">{t('marqueeDirection', { defaultValue: 'Direction' })}</label>
            <select
              value={marqueeData.direction || 'left'}
              onChange={(e) => updateData({ direction: e.target.value as 'left' | 'right' })}
              className="w-full bg-white rounded-xl border border-stone-200 py-2 px-4 text-xs font-bold text-stone-800"
            >
              <option value="left">{t('directionLeft', { defaultValue: 'Gauche' })}</option>
              <option value="right">{t('directionRight', { defaultValue: 'Droite' })}</option>
            </select>
          </div>

          {/* Pause au survol */}
          <div className="flex items-center gap-3 pt-6">
            <label className="flex items-center gap-2 cursor-pointer bg-white px-3 py-2 rounded-xl border border-stone-200 w-full">
              <input
                type="checkbox"
                checked={marqueeData.pauseOnHover ?? true}
                onChange={(e) => updateData({ pauseOnHover: e.target.checked })}
                className="w-4 h-4 rounded border-stone-300 text-gold focus:ring-gold"
              />
              <span className="text-[10px] font-black uppercase tracking-widest text-olive">{t('marqueePauseOnHover', { defaultValue: 'Pause au survol' })}</span>
            </label>
          </div>
        </div>

        {/* Personnalisation visuelle du fond */}
        <div className="pt-4 border-t border-stone-200/60">
          <label className="text-[8px] uppercase font-bold tracking-widest text-olive/50 block mb-3">
            Couleur et style de fond
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {[
              { key: 'cream', label: 'Crème Signature', bg: 'bg-[#FDFBF7] text-[#2C3E2D]' },
              { key: 'dark', label: 'Noir & Or Sombre', bg: 'bg-stone-900 text-amber-400' },
              { key: 'primary', label: 'Vert Olive Royal', bg: 'bg-[#2C3E2D] text-amber-400' },
              { key: 'light', label: 'Blanc Épuré', bg: 'bg-white text-stone-900' },
            ].map(preset => {
              const currentBg = editedSection.layout?.bgType || 'cream';
              const isSelected = currentBg === preset.key;
              return (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => updateLayout({ bgType: preset.key })}
                  className={cn(
                    "p-3 rounded-2xl border text-left transition-all text-xs font-bold",
                    preset.bg,
                    isSelected ? "ring-2 ring-gold border-gold shadow-md" : "border-stone-200 opacity-80 hover:opacity-100"
                  )}
                >
                  <div className="text-[10px] font-black">{preset.label}</div>
                  <div className="text-[8px] opacity-60">Défilement {preset.key}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

