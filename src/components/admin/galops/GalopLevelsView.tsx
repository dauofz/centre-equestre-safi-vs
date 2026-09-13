import React from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence } from 'motion/react';
import { Plus, Info } from 'lucide-react';
import { Button } from '../../ui/Button';
import { GalopLevelCard } from './GalopLevelCard';
import { GalopLevelForm } from './GalopLevelForm';

interface GalopLevel {
  id: string;
  label: string;
  shortLabel: string;
  description?: string;
  active?: boolean;
  order?: number;
}

interface GalopLevelsViewProps {
  galopLevels: GalopLevel[];
  onSeedDefaults: () => void;
  onNewLevel: () => void;
  onSave: (e: React.FormEvent) => void;
  onDelete: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
  isEditing: string | null;
  formData: any;
  loading: boolean;
  onFormChange: (data: any) => void;
  onCancel: () => void;
}

export const GalopLevelsView: React.FC<GalopLevelsViewProps> = ({
  galopLevels, onSeedDefaults, onNewLevel, onSave, onDelete,
  onMoveUp, onMoveDown, isEditing, formData, loading, onFormChange, onCancel
}) => {
  const { t } = useTranslation();

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-3xl md:text-4xl font-serif italic text-olive">{t('admin:galopReference')}</h2>
          <p className="text-sm text-olive/40 font-bold uppercase tracking-widest">{t('admin:manageGalopLevels')}</p>
        </div>
        <div className="flex items-center gap-4">
          <Button onClick={onSeedDefaults} variant="outline" className="border-olive/20 text-olive px-8 py-4 rounded-2xl group transition-all">
            {t('admin:loadDefaults')}
          </Button>
          <Button onClick={onNewLevel} className="bg-olive hover:bg-gold text-white px-8 py-4 rounded-2xl shadow-xl shadow-olive/10 group transition-all">
            <Plus className="w-5 h-5 mr-2 group-hover:rotate-90 transition-transform" />
            {t('admin:newLevel')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {galopLevels.map((level, idx) => (
          <GalopLevelCard
            key={level.id}
            level={level}
            index={idx}
            total={galopLevels.length}
            onEdit={(l) => { onFormChange(l); /* editing state handled by parent */ }}
            onDelete={onDelete}
            onMoveUp={onMoveUp}
            onMoveDown={onMoveDown}
          />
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
          <GalopLevelForm
            isEditing={isEditing}
            formData={formData}
            loading={loading}
            onSubmit={onSave}
            onCancel={onCancel}
            onChange={onFormChange}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
