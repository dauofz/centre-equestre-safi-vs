import React from 'react';
import { useSortable } from '../../../../components/ui/DnDKit';
import { CSS } from '../../../../components/ui/DnDKit';
import { Icon } from '../../../ui/Icon';
import { cn } from '../../../../lib/utils';
import { ShowcaseSection } from '../../../../types/showcase';
import { SECTION_TYPE_LABELS } from '../../../../constants/showcase';
import { SectionLayoutPreview } from './SectionLayoutPreview';
import { useTranslation } from 'react-i18next';

interface SectionMockupItemProps {
  id: string;
  section: ShowcaseSection;
  index: number;
  totalCount?: number;
  typeInfo: any;
  onEdit: (s: ShowcaseSection) => void;
  onDuplicate: (s: ShowcaseSection) => void;
  onDelete: (id: string) => void;
  onMoveUp?: (s: ShowcaseSection) => void;
  onMoveDown?: (s: ShowcaseSection) => void;
  onToggleActive?: (s: ShowcaseSection) => void;
}

/**
 * Helper to convert snake_case to camelCase for i18n keys
 */
const toCamelCase = (str: string) => {
  return str.replace(/_([a-z])/g, (g) => g[1].toUpperCase());
};

/** Icons representing the media type used in the section. */
const MediaTypeIcon: React.FC<{ section: ShowcaseSection }> = ({ section }) => {
  const { t } = useTranslation('showcase');
  const mediaType = section.media?.type;
  if (!mediaType || mediaType === 'image') return null;
  return (
    <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-stone-100 text-[7px] font-bold uppercase tracking-wider text-stone-500">
      {mediaType === 'video' ? <Icon name="Video" className="w-2.5 h-2.5" /> : <Icon name="Image" className="w-2.5 h-2.5" />}
      {mediaType === 'video' ? t('admin:vitrine.badgeVideo') : t('admin:vitrine.badgePhoto')}
    </span>
  );
};

/** Displays the column count for multi-column layouts. */
const ColumnsBadge: React.FC<{ section: ShowcaseSection }> = ({ section }) => {
  const { t } = useTranslation('showcase');
  const cols = section.layout?.columns;
  if (!cols || cols <= 1) return null;
  return (
    <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-stone-100 text-[7px] font-bold uppercase tracking-wider text-stone-500">
      <Icon name="Grid3X3" className="w-2.5 h-2.5" />
      {t('admin:vitrine.badgeColumns', { count: cols })}
    </span>
  );
};

/** Displays the container width preset. */
const ContainerBadge: React.FC<{ section: ShowcaseSection }> = ({ section }) => {
  const { t } = useTranslation('showcase');
  const w = section.layout?.containerWidth;
  if (!w || w === 'standard') return null;
  const labels: Record<string, string> = { 
    narrow: t('admin:vitrine.widthNarrow'), 
    wide: t('admin:vitrine.widthWide'), 
    full: t('admin:vitrine.widthFull') 
  };
  const label = labels[w];
  return (
    <span className="px-1.5 py-0.5 rounded-md bg-stone-100 text-[7px] font-bold uppercase tracking-wider text-stone-500">
      {label}
    </span>
  );
};

/** Displays the scroll animation effect. */
const EffectBadge: React.FC<{ section: ShowcaseSection }> = ({ section }) => {
  const { t } = useTranslation('showcase');
  const anim = section.effects?.scrollAnimation;
  if (!anim || anim === 'none' || anim === 'fade' || anim === 'counter') return null;
  const labels: Record<string, string> = { 
    slide: t('admin:vitrine.animSlideShort'), 
    zoom: t('admin:vitrine.animZoomShort'), 
    parallax: t('admin:vitrine.animParallaxShort') 
  };
  const label = labels[anim];
  if (!label) return null;
  return (
    <span className="px-1.5 py-0.5 rounded-md bg-stone-100 text-[7px] font-bold uppercase tracking-wider text-stone-500">
      {label}
    </span>
  );
};

export const SectionMockupItem: React.FC<SectionMockupItemProps> = ({ 
  id, section, index, totalCount, typeInfo, onEdit, onDuplicate, onDelete, onMoveUp, onMoveDown, onToggleActive 
}) => {
  const { t } = useTranslation('showcase');
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const isActive = section.isActive;
  const isDark = section.layout?.bgType === 'dark';
  
  const typeKey = toCamelCase(section.type);
  const typeLabel = t(`admin:vitrine.type${typeKey.charAt(0).toUpperCase() + typeKey.slice(1)}`, {
    defaultValue: SECTION_TYPE_LABELS[section.type] || t('admin:vitrine.sectionLabel')
  });

  const hint = t(`admin:vitrine.layoutHint${typeKey.charAt(0).toUpperCase() + typeKey.slice(1)}`, {
    defaultValue: typeLabel
  });

  const isFirst = index === 0;
  const isLast = totalCount !== undefined ? index >= totalCount - 1 : false;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "relative bg-white rounded-3xl border-2 overflow-hidden transition-all duration-300 group hover:shadow-2xl flex flex-col",
        isActive 
          ? "border-emerald-200 shadow-lg bg-gradient-to-br from-white via-white to-emerald-50/20" 
          : "border-stone-200 opacity-70 bg-stone-50/50",
        isDragging && "scale-105 z-50 shadow-2xl ring-2 ring-gold"
      )}
    >
      {/* Mini preview area */}
      <div className={cn(
        "relative h-28 overflow-hidden border-b group/preview cursor-zoom-in",
        isActive ? "border-emerald-100/50" : "border-stone-100",
        isDark ? "bg-stone-800" : "bg-stone-100"
      )}>
        {/* Zoomable SVG preview */}
        <div className="w-full h-full transition-transform duration-300 ease-out origin-top group-hover/preview:scale-125">
          <SectionLayoutPreview type={section.type} section={section} />
        </div>

        {/* Zoom hint */}
        <div className="absolute inset-0 z-20 flex items-center justify-center opacity-0 group-hover/preview:opacity-100 transition-opacity duration-300 pointer-events-none">
          <div className="bg-black/50 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-[8px] font-black uppercase tracking-wider shadow-lg flex items-center gap-1.5 scale-75 group-hover/preview:scale-100 transition-transform duration-300">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
              <line x1="11" y1="8" x2="11" y2="14" />
              <line x1="8" y1="11" x2="14" y2="11" />
            </svg>
            {t('admin:vitrine.zoom')}
          </div>
        </div>

        {/* Active/Inactive badge button */}
        <div className="absolute top-2 left-2 z-10">
          <button
            onClick={(e) => { e.stopPropagation(); onToggleActive?.(section); }}
            className={cn(
              "px-2 py-0.5 rounded-full text-[7px] font-black uppercase tracking-wider shadow-sm flex items-center gap-1 transition-all hover:scale-105",
              isActive 
                ? "bg-gradient-to-r from-emerald-400 to-emerald-500 text-white" 
                : "bg-gradient-to-r from-stone-300 to-stone-400 text-white"
            )}
            title={isActive ? "Cliquer pour masquer" : "Cliquer pour activer"}
          >
            {isActive ? `✓ ${t('admin:vitrine.statusActive')}` : `✗ ${t('admin:vitrine.statusInactive')}`}
          </button>
        </div>

        {/* Controls: Up/Down + Drag handle */}
        <div className="absolute top-2 right-2 z-10 flex items-center gap-1 bg-white/60 backdrop-blur-sm p-1 rounded-xl">
          {onMoveUp && (
            <button
              onClick={(e) => { e.stopPropagation(); onMoveUp(section); }}
              disabled={isFirst}
              className={cn(
                "p-1 rounded-lg transition-all",
                isFirst ? "opacity-20 cursor-not-allowed text-stone-300" : "hover:bg-white text-stone-600 hover:text-gold active:scale-95"
              )}
              title="Monter d'un cran"
            >
              <Icon name="ChevronUp" className="w-3 h-3" />
            </button>
          )}
          {onMoveDown && (
            <button
              onClick={(e) => { e.stopPropagation(); onMoveDown(section); }}
              disabled={isLast}
              className={cn(
                "p-1 rounded-lg transition-all",
                isLast ? "opacity-20 cursor-not-allowed text-stone-300" : "hover:bg-white text-stone-600 hover:text-gold active:scale-95"
              )}
              title="Descendre d'un cran"
            >
              <Icon name="ChevronDown" className="w-3 h-3" />
            </button>
          )}
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 hover:bg-white rounded-lg transition-colors"
            title="Glisser pour déplacer"
          >
            <Icon name="GripVertical" className="w-3 h-3 text-stone-400 group-hover:text-olive" />
          </div>
        </div>

        {/* Order number */}
        <div className="absolute bottom-2 right-2 z-10">
          <span className="px-2 py-0.5 rounded-full bg-black/50 backdrop-blur-sm text-white text-[7px] font-bold tabular-nums">
            #{index + 1}
          </span>
        </div>

        {/* Section type hint */}
        <div className="absolute bottom-2 left-2 z-10">
          <span className="px-2 py-0.5 rounded-md bg-black/40 backdrop-blur-sm text-white/90 text-[7px] font-bold uppercase tracking-wider">
            {hint}
          </span>
        </div>
      </div>

      {/* Info section */}
      <div className="p-4 space-y-3 flex-1 flex flex-col">
        <div className="flex items-start gap-2.5">
          <div className={cn(
            "w-8 h-8 rounded-xl flex items-center justify-center flex-none shadow-sm shrink-0",
            isActive ? "bg-gradient-to-br from-gold/20 to-gold/10" : "bg-stone-100"
          )}>
            {typeInfo?.icon && <typeInfo.icon className={cn("w-4 h-4", isActive ? "text-gold" : "text-stone-400")} />}
          </div>
          <div className="flex-1 min-w-0">
            <h5 className="text-xs font-bold text-olive line-clamp-1 leading-tight">
              {typeof section.content?.title === 'object'
                ? section.content.title?.fr || typeLabel
                : section.content?.title || typeLabel}
            </h5>
            <p className="text-[8px] font-bold uppercase tracking-widest text-olive/30 mt-0.5">
              {typeLabel}
            </p>
          </div>
        </div>

        {/* Technical badges */}
        <div className="flex flex-wrap items-center gap-1.5">
          <MediaTypeIcon section={section} />
          <ColumnsBadge section={section} />
          <ContainerBadge section={section} />
          <EffectBadge section={section} />
        </div>

        {/* Actions */}
        <div className="flex gap-1.5 pt-1 mt-auto">
          <button
            onClick={() => onEdit(section)}
            className="flex-1 px-2.5 py-2 bg-stone-900 text-white text-[8px] font-black uppercase tracking-wide rounded-xl hover:bg-stone-700 hover:shadow-lg transition-all flex items-center justify-center gap-1.5"
          >
            {t('admin:vitrine.actionEdit')}
          </button>
          <button
            onClick={() => onDuplicate(section)}
            className="px-2.5 py-2 bg-stone-100 text-olive text-[8px] font-black uppercase tracking-wide rounded-xl hover:bg-stone-200 hover:shadow transition-all"
          >
            {t('admin:vitrine.actionDuplicate')}
          </button>
          <button
            onClick={() => onDelete(section.id)}
            className="px-2.5 py-2 bg-rose-50 text-rose-600 text-[8px] font-black uppercase tracking-wide rounded-xl hover:bg-rose-100 hover:shadow transition-all"
          >
            {t('admin:vitrine.actionDelete')}
          </button>
        </div>
      </div>

      {/* Inactive overlay */}
      {!isActive && (
        <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] rounded-3xl flex items-center justify-center pointer-events-none">
          <div className="bg-stone-900/80 text-white px-3 py-1.5 rounded-full text-[8px] font-black uppercase tracking-wider shadow-xl">
            {t('admin:vitrine.statusHiddenOverlay')}
          </div>
        </div>
      )}
    </div>
  );
};
