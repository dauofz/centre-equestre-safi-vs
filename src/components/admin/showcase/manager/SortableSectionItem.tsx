import React from 'react';
import { useSortable, CSS } from '../../../ui/DnDKit';
import { Icon } from '../../../ui/Icon';
import { cn } from '../../../../lib/utils';
import { ShowcaseSection } from '../../../../types/showcase';
import { SECTION_TYPE_LABELS } from '../../../../constants/showcase';
import { useTranslation } from 'react-i18next';

interface SortableSectionItemProps {
  section: ShowcaseSection;
  index: number;
  totalCount?: number;
  typeInfo: any;
  onEdit: (s: ShowcaseSection) => void;
  onToggleActive: (section: ShowcaseSection) => void;
  onMoveUp?: (section: ShowcaseSection) => void;
  onMoveDown?: (section: ShowcaseSection) => void;
  onDuplicate?: (section: ShowcaseSection) => void;
  onDelete?: (id: string) => void;
}

/**
 * Helper to convert snake_case to camelCase for i18n keys
 */
const toCamelCase = (str: string) => {
  return str.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
};

export const SortableSectionItem: React.FC<SortableSectionItemProps> = ({ 
  section, index, totalCount, typeInfo, onEdit, onToggleActive, onMoveUp, onMoveDown, onDuplicate, onDelete 
}) => {
  const { t } = useTranslation('showcase');
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: section.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const typeKey = toCamelCase(section.type);
  const typeLabel = t(`admin:vitrine.type${typeKey.charAt(0).toUpperCase() + typeKey.slice(1)}`, {
    defaultValue: SECTION_TYPE_LABELS[section.type] || t('admin:vitrine.sectionLabel')
  });

  const isFirst = index === 0;
  const isLast = totalCount !== undefined ? index >= totalCount - 1 : false;

  return (
    <div ref={setNodeRef} style={style} className="bg-white rounded-2xl border border-stone-200 p-4 flex items-center gap-3 group hover:shadow-xl hover:border-gold/40 transition-all duration-300">
      {/* Drag handle */}
      <button 
        {...attributes} 
        {...listeners} 
        className="p-2 hover:bg-stone-100 rounded-xl cursor-grab active:cursor-grabbing transition-colors text-stone-400 group-hover:text-olive"
        title="Glisser pour déplacer"
      >
        <Icon name="GripVertical" className="w-4 h-4" />
      </button>

      {/* Up / Down quick move buttons */}
      {(onMoveUp || onMoveDown) && (
        <div className="flex flex-col gap-0.5">
          {onMoveUp && (
            <button
              onClick={() => onMoveUp(section)}
              disabled={isFirst}
              className={cn(
                "p-1 rounded-md transition-all",
                isFirst ? "opacity-20 cursor-not-allowed text-stone-300" : "hover:bg-stone-100 text-stone-500 hover:text-gold active:scale-95"
              )}
              title="Monter d'un cran"
            >
              <Icon name="ChevronUp" className="w-3.5 h-3.5" />
            </button>
          )}
          {onMoveDown && (
            <button
              onClick={() => onMoveDown(section)}
              disabled={isLast}
              className={cn(
                "p-1 rounded-md transition-all",
                isLast ? "opacity-20 cursor-not-allowed text-stone-300" : "hover:bg-stone-100 text-stone-500 hover:text-gold active:scale-95"
              )}
              title="Descendre d'un cran"
            >
              <Icon name="ChevronDown" className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
      
      <div className={cn(
        "w-12 h-12 rounded-xl flex items-center justify-center flex-none shadow-md transition-all",
        section.isActive ? "bg-gradient-to-br from-gold/20 to-gold/10" : "bg-stone-100"
      )}>
        {typeInfo?.icon && <typeInfo.icon className={cn("w-6 h-6", section.isActive ? "text-gold" : "text-stone-400")} />}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <h4 className="text-sm font-bold text-olive truncate">
            {typeof section.content?.title === 'object' 
              ? section.content.title?.fr || typeLabel
              : section.content?.title || typeLabel}
          </h4>
          <span className="text-[9px] font-black text-stone-300">
            #{index + 1}
          </span>
        </div>
        <p className="text-[8px] text-olive/40 uppercase tracking-widest font-black">
          {typeLabel}
        </p>
      </div>
      
      <div className="flex items-center gap-1.5">
        {/* Active Toggle */}
        <button
          onClick={() => onToggleActive(section)}
          className={cn(
            "px-2.5 py-1 rounded-full text-[8px] font-black uppercase tracking-widest shadow-sm transition-all hover:scale-105",
            section.isActive 
              ? "bg-emerald-500 text-white hover:bg-emerald-600" 
              : "bg-stone-200 text-stone-600 hover:bg-stone-300"
          )}
          title={section.isActive ? "Visible sur la vitrine" : "Masquée"}
        >
          {section.isActive ? t('admin:vitrine.statusActive') : t('admin:vitrine.statusInactive')}
        </button>

        {/* Duplicate / Copy Button */}
        {onDuplicate && (
          <button
            onClick={() => onDuplicate(section)}
            className="p-2 hover:bg-gold/10 text-stone-400 hover:text-gold rounded-xl transition-colors"
            title="Dupliquer / Copier cette section"
          >
            <Icon name="Copy" className="w-4 h-4" />
          </button>
        )}
        
        {/* Edit Button */}
        <button
          onClick={() => onEdit(section)}
          className="p-2.5 hover:bg-stone-100 rounded-xl transition-colors group/edit"
          title="Modifier cette section"
        >
          <Icon name="MoreVertical" className="w-4 h-4 text-olive/40 group-hover/edit:text-olive" />
        </button>

        {/* Delete Button */}
        {onDelete && (
          <button
            onClick={() => onDelete(section.id)}
            className="p-2 hover:bg-rose-50 text-stone-400 hover:text-rose-500 rounded-xl transition-colors"
            title="Supprimer cette section"
          >
            <Icon name="Trash2" className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
