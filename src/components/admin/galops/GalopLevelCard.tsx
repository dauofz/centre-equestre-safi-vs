import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Edit2, Trash2, ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '../../../lib/utils';

interface GalopLevel {
  id: string;
  label: string;
  shortLabel: string;
  description?: string;
  active?: boolean;
  order?: number;
}

interface GalopLevelCardProps {
  level: GalopLevel;
  index: number;
  total: number;
  onEdit: (level: GalopLevel) => void;
  onDelete: (id: string) => void;
  onMoveUp: (id: string) => void;
  onMoveDown: (id: string) => void;
}

export const GalopLevelCard: React.FC<GalopLevelCardProps> = ({
  level, index, total, onEdit, onDelete, onMoveUp, onMoveDown
}) => {
  const { t } = useTranslation();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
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
            onClick={() => onMoveUp(level.id)}
            disabled={index === 0}
            className="p-1.5 hover:bg-olive/5 rounded-lg text-olive/20 hover:text-olive disabled:opacity-0 transition-all"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
          <button
            onClick={() => onMoveDown(level.id)}
            disabled={index === total - 1}
            className="p-1.5 hover:bg-olive/5 rounded-lg text-olive/20 hover:text-olive disabled:opacity-0 transition-all"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>

        <button
          onClick={() => onEdit(level)}
          className="w-10 h-10 rounded-xl bg-olive/5 flex items-center justify-center text-olive/40 hover:bg-gold hover:text-white transition-all"
        >
          <Edit2 className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDelete(level.id)}
          className="w-10 h-10 rounded-xl bg-rose-50 flex items-center justify-center text-rose-300 hover:bg-rose-500 hover:text-white transition-all"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
};
