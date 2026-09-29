import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { PenLine, X, Save, RefreshCw, AlertCircle, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Copy, Eye, EyeOff, Trash2, GripVertical, Plus, Layout, Layers, ImageIcon, Sparkles, MousePointer2, ListOrdered, Newspaper, Maximize2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { SECTION_TYPE_LABELS, WIDTH_PRESETS } from '../../constants/showcase';
import { useShowcase } from '../../context/ShowcaseContext';
import { ShowcaseSection, SectionType } from '../../types/showcase';
import { sectionService } from '../../services/showcase/sectionService';
import { useNotifications } from '../../context/NotificationContext';
import { SectionEditor } from './showcase/SectionEditor';

interface LiveEditOverlayProps {
  isEditMode: boolean;
  onToggle: () => void;
  editingSection: Partial<ShowcaseSection> | null;
  onCloseEditor: () => void;
  dirtySections: Set<string>;
  onClearDirty: (id: string) => void;
  isSavingAll: boolean;
  onSaveAll: () => void;
  onAddSection?: (type: SectionType) => void;
}

/**
 * Floating action button that toggles "Live Edit" mode on the public vitrine.
 */
const LiveEditFab: React.FC<{
  isEditMode: boolean;
  onToggle: () => void;
  dirtyCount: number;
}> = ({ isEditMode, onToggle, dirtyCount }) => {
  return (
    <motion.button
      onClick={onToggle}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      className={cn(
        "fixed bottom-8 left-8 z-[90] w-16 h-16 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 border-2",
        isEditMode
          ? "bg-gold text-olive border-gold/30 shadow-gold/20"
          : "bg-olive text-cream border-white/10 shadow-black/20 hover:bg-olive-light"
      )}
    >
      {isEditMode ? <X className="w-6 h-6" /> : <PenLine className="w-6 h-6" />}

      {/* Badge with dirty count on FAB when there are unsaved changes */}
      {!isEditMode && dirtyCount > 0 && (
        <span className="absolute -top-2 -right-2 min-w-[22px] h-[22px] px-1.5 flex items-center justify-center rounded-full bg-rose-500 text-[10px] font-black text-white shadow-lg shadow-rose-500/40 border-2 border-cream animate-pulse">
          {dirtyCount > 9 ? '9+' : dirtyCount}
        </span>
      )}
    </motion.button>
  );
};

/**
 * Edit-mode status bar at the top of the page.
 */
const EditModeBar: React.FC<{
  isEditMode: boolean;
  sectionCount: number;
  dirtyCount: number;
  isSavingAll: boolean;
  onToggle: () => void;
  onSaveAll: () => void;
  onAddSection?: () => void;
}> = ({ isEditMode, sectionCount, dirtyCount, isSavingAll, onToggle, onSaveAll, onAddSection }) => {
  if (!isEditMode) return null;

  return (
    <motion.div
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -60, opacity: 0 }}
      className="fixed top-0 left-0 right-0 z-[95] bg-stone-900/95 backdrop-blur-md border-b border-gold/20 px-6 py-3 flex items-center justify-between"
    >
      <div className="flex items-center gap-4">
        <div className={cn(
          "w-8 h-8 rounded-xl flex items-center justify-center",
          dirtyCount > 0 ? "bg-rose-500/20" : "bg-gold/20"
        )}>
          {dirtyCount > 0 ? (
            <AlertCircle className="w-4 h-4 text-rose-400" />
          ) : (
            <PenLine className="w-4 h-4 text-gold" />
          )}
        </div>
        <div>
          <p className="text-xs font-bold text-white leading-tight">Mode Édition Directe</p>
          <p className="text-[8px] text-white/40 font-medium mt-0.5">
            {dirtyCount > 0 && (
              <span className="text-rose-400">
                {dirtyCount} modifiée{dirtyCount > 1 ? 's' : ''}
              </span>
            )}
          </p>
        </div>
        {/* Section count badge */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
          <PenLine className="w-3 h-3 text-white/40" />
          <span className="text-[10px] font-black text-white/60 tracking-wider">
            {sectionCount} section{sectionCount > 1 ? 's' : ''}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Ajouter une section button */}
        <button
          onClick={onAddSection}
          className="px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-2 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20"
        >
          <Plus className="w-3.5 h-3.5" />
          Ajouter
        </button>

        {/* Save All button — only when there are dirty sections */}
        {dirtyCount > 0 && (
          <button
            onClick={onSaveAll}
            disabled={isSavingAll}
            className={cn(
              "px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
              isSavingAll
                ? "bg-gold/30 text-white/50 cursor-not-allowed"
                : "bg-gold text-olive hover:bg-gold-light shadow-lg shadow-gold/20"
            )}
          >
            {isSavingAll ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                Sauvegarde...
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" />
                Sauvegarder ({dirtyCount})
                <kbd className="ml-1.5 px-1.5 py-0.5 rounded-md bg-olive/20 text-[7px] font-black tracking-wider text-olive shadow-inner shadow-black/5">
                  Ctrl+Shift+S
                </kbd>
              </>
            )}
          </button>
        )}

        {/* Désactiver button */}
        <button
          onClick={onToggle}
          className={cn(
            "px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all",
            dirtyCount > 0
              ? "bg-white/5 text-white/40 hover:bg-white/10 hover:text-white/60"
              : "bg-white/10 text-white hover:bg-white/20"
          )}
        >
          Désactiver
        </button>
      </div>
    </motion.div>
  );
};

/**
 * Container width preset cycle.
 */
/**
 * Resize handle — a visible floating pill inside the left or right edge that cycles containerWidth on click.
 */
const ResizeHandle: React.FC<{
  direction: 'left' | 'right';
  currentWidth: string;
  onResize: (newWidth: string) => void;
}> = ({ direction, currentWidth, onResize }) => {
  const currentIdx = Math.max(0, WIDTH_PRESETS.findIndex((p) => p.key === currentWidth));
  const nextIdx = direction === 'right'
    ? (currentIdx + 1) % WIDTH_PRESETS.length
    : (currentIdx - 1 + WIDTH_PRESETS.length) % WIDTH_PRESETS.length;
  const nextPreset = WIDTH_PRESETS[nextIdx];
  const currentPreset = WIDTH_PRESETS[currentIdx] || WIDTH_PRESETS[0];

  return (
    <div className={cn(
      "absolute top-1/2 -translate-y-1/2 z-40 transition-all duration-300",
      direction === 'left' ? "left-2 md:left-4" : "right-2 md:right-4"
    )}>
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); onResize(nextPreset.key); }}
        title={`Agrandir / Largeur : ${currentPreset.label} → Cliquer pour passer à ${nextPreset.label}`}
        className={cn(
          "flex items-center gap-1.5 px-2.5 py-2 rounded-2xl bg-stone-900/90 backdrop-blur-md",
          "text-white hover:text-gold hover:bg-stone-900 transition-all shadow-2xl",
          "border border-gold/30 hover:border-gold cursor-pointer hover:scale-105 active:scale-95 group/handle"
        )}
      >
        {direction === 'left' ? (
          <ChevronLeft className="w-3.5 h-3.5 text-gold" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-gold" />
        )}
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-[7px] font-black uppercase tracking-wider text-white/80 group-hover/handle:text-gold">
            {currentPreset.label}
          </span>
          <div className="flex items-center gap-1">
            {WIDTH_PRESETS.map((p) => (
              <div
                key={p.key}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  p.key === currentWidth
                    ? "bg-gold w-3"
                    : "bg-white/25 w-1.5"
                )}
              />
            ))}
          </div>
        </div>
      </button>
    </div>
  );
};

/**
 * Overlay that wraps each section in edit mode, showing an "Edit" button on hover,
 * resize handles on the sides, and a red dot indicator when the section has been modified.
 */
export const SectionEditOverlay: React.FC<{
  section: ShowcaseSection;
  isEditMode: boolean;
  isDirty: boolean;
  onEdit: (section: ShowcaseSection) => void;
  onResize?: (section: ShowcaseSection, newWidth: string) => void;
  onMoveUp?: (section: ShowcaseSection) => void;
  onMoveDown?: (section: ShowcaseSection) => void;
  onDuplicate?: (section: ShowcaseSection) => void;
  onDelete?: (sectionId: string) => void;
  onToggleActive?: (section: ShowcaseSection) => void;
  dragListeners?: Record<string, any>;
  dragAttributes?: Record<string, any>;
  children: React.ReactNode;
}> = ({ 
  section, isEditMode, isDirty, onEdit, onResize, 
  onMoveUp, onMoveDown, onDuplicate, onDelete, onToggleActive,
  dragListeners, dragAttributes, children 
}) => {
  if (!isEditMode) return <>{children}</>;

  const currentWidth = section.layout?.containerWidth || WIDTH_PRESETS[0].key;
  const isHero = section.type === 'hero_fullscreen' || section.order <= 10;

  return (
    <div className={cn("relative group/edit", !section.isActive && "opacity-75")}>
      {/* Red dot indicator — section modified */}
      {isDirty && (
        <div className={cn(
          "absolute z-40 flex items-center gap-2 pointer-events-none",
          isHero ? "top-16 md:top-20 left-4 md:left-8" : "top-4 left-4"
        )}>
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-3 h-3 bg-rose-500 rounded-full shadow-lg shadow-rose-500/40"
          />
          <span className="text-[8px] font-black uppercase tracking-widest text-rose-400 bg-stone-900/90 backdrop-blur-md px-2.5 py-1 rounded-full border border-rose-500/20">
            Modifiée
          </span>
        </div>
      )}

      {/* Inactive badge when hidden */}
      {!section.isActive && (
        <div className={cn(
          "absolute z-40 flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-900/90 border border-stone-700 text-stone-400 text-[8px] font-black uppercase tracking-widest pointer-events-none",
          isHero ? "top-16 md:top-20 left-4 md:left-8" : "top-4 left-4"
        )}>
          <EyeOff className="w-3 h-3" />
          Masquée aux visiteurs
        </div>
      )}

      {/* Left resize handle */}
      {onResize && (
        <ResizeHandle
          direction="left"
          currentWidth={currentWidth}
          onResize={(newWidth) => onResize(section, newWidth)}
        />
      )}

      {/* Right resize handle */}
      {onResize && (
        <ResizeHandle
          direction="right"
          currentWidth={currentWidth}
          onResize={(newWidth) => onResize(section, newWidth)}
        />
      )}

      {/* Floating Action Bar — visible on group hover or focus */}
      <div className={cn(
        "absolute z-50 flex items-center gap-1.5 bg-stone-900/95 backdrop-blur-md p-1.5 rounded-2xl border border-gold/30 shadow-2xl transition-all duration-300 opacity-90 group-hover/edit:opacity-100 group-hover/edit:scale-100",
        isHero ? "top-16 md:top-20 right-4 md:right-8" : "top-4 right-4"
      )}>
        {/* Section Type Label */}
        <div className="px-2.5 py-1 bg-gold/10 border border-gold/20 rounded-xl flex items-center gap-1.5 text-gold text-[8px] font-black uppercase tracking-wider select-none">
          <span>{SECTION_TYPE_LABELS[section.type] || 'Section'}</span>
          <span className="text-white/40">#{section.order}</span>
        </div>

        {/* Bouton Agrandir / Largeur */}
        {onResize && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const currentIdx = Math.max(0, WIDTH_PRESETS.findIndex((p) => p.key === currentWidth));
              const nextPreset = WIDTH_PRESETS[(currentIdx + 1) % WIDTH_PRESETS.length];
              onResize(section, nextPreset.key);
            }}
            className="px-2 py-1 rounded-xl bg-gold/15 hover:bg-gold hover:text-stone-900 text-gold border border-gold/30 transition-all flex items-center gap-1 text-[8px] font-black uppercase tracking-wider active:scale-95 shadow-sm"
            title={`Agrandir / Largeur : ${WIDTH_PRESETS.find(p => p.key === currentWidth)?.label || 'Standard'} (Cliquer pour changer)`}
          >
            <Maximize2 className="w-3 h-3" />
            <span className="hidden sm:inline">{WIDTH_PRESETS.find(p => p.key === currentWidth)?.label || 'Standard'}</span>
          </button>
        )}

        {/* Drag handle (Glisser) */}
        {dragListeners && (
          <button
            {...dragAttributes}
            {...dragListeners}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-gold hover:text-olive text-white/70 transition-all cursor-grab active:cursor-grabbing"
            title="Glisser pour déplacer la section"
          >
            <GripVertical className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Move Up (Monter) */}
        {onMoveUp && (
          <button
            onClick={(e) => { e.stopPropagation(); onMoveUp(section); }}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-gold hover:text-olive text-white/70 transition-all active:scale-95"
            title="Monter d'un cran"
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Move Down (Descendre) */}
        {onMoveDown && (
          <button
            onClick={(e) => { e.stopPropagation(); onMoveDown(section); }}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-gold hover:text-olive text-white/70 transition-all active:scale-95"
            title="Descendre d'un cran"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Duplicate (Copier / Dupliquer) */}
        {onDuplicate && (
          <button
            onClick={(e) => { e.stopPropagation(); onDuplicate(section); }}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-gold hover:text-olive text-white/70 transition-all active:scale-95"
            title="Dupliquer / Copier cette section"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Toggle Active (Afficher / Masquer) */}
        {onToggleActive && (
          <button
            onClick={(e) => { e.stopPropagation(); onToggleActive(section); }}
            className={cn(
              "p-1.5 rounded-xl transition-all",
              section.isActive 
                ? "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30" 
                : "bg-rose-500/20 text-rose-400 hover:bg-rose-500/30"
            )}
            title={section.isActive ? "Masquer cette section" : "Rendre cette section visible"}
          >
            {section.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          </button>
        )}

        {/* Edit button */}
        <button
          onClick={(e) => { e.stopPropagation(); onEdit(section); }}
          className="px-3 py-1.5 rounded-xl bg-gold text-olive hover:bg-gold-light text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 transition-all shadow-md shadow-gold/20"
          title="Modifier le contenu et style de cette section"
        >
          <PenLine className="w-3 h-3" />
          <span>Éditer</span>
        </button>

        {/* Delete button */}
        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (window.confirm('Confirmer la suppression de cette section ?')) {
                onDelete(section.id);
              }
            }}
            className="p-1.5 rounded-xl bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white transition-all"
            title="Supprimer cette section"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Width badge — bottom right */}
      <div className="absolute bottom-4 right-4 z-30 opacity-0 group-hover/edit:opacity-100 transition-all duration-300">
        <span className="px-2 py-1 rounded-lg bg-stone-900/60 backdrop-blur-sm text-white/50 text-[6px] font-black uppercase tracking-widest border border-white/5">
          {WIDTH_PRESETS.find(p => p.key === currentWidth)?.label || 'Standard'}
        </span>
      </div>

      {/* Glow ring on hover */}
      <div className="absolute inset-0 ring-1 ring-gold/0 group-hover/edit:ring-gold/40 transition-all duration-300 pointer-events-none z-20 rounded-[inherit]" />
      <div className="absolute inset-0 border-2 border-transparent group-hover/edit:border-gold/30 transition-all duration-300 pointer-events-none rounded-[inherit]" />

      {/* Animated resize indicator dot on right edge */}
      {isEditMode && (
        <div className="absolute -right-1 top-1/2 -translate-y-1/2 z-20 opacity-0 group-hover/edit:opacity-100 transition-all duration-500">
          <motion.div
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-2 h-2 rounded-full bg-gold/60 shadow-lg shadow-gold/20"
          />
        </div>
      )}

      {/* Children (section content) */}
      {children}
    </div>
  );
};

/**
 * Section type picker modal — appears when clicking "Ajouter" in EditModeBar.
 */
const SectionTypePicker: React.FC<{
  sectionTypes: { id: SectionType; label: string; icon: any }[];
  onSelect: (type: SectionType) => void;
  onClose: () => void;
}> = ({ sectionTypes, onSelect, onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-ink/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-stone-900 rounded-3xl p-6 max-w-2xl w-full max-h-[75vh] overflow-y-auto border border-white/10 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-base font-bold text-white">Ajouter une section</h3>
          <button onClick={onClose} className="p-1.5 hover:bg-white/5 rounded-lg transition-colors">
            <X className="w-4 h-4 text-white/40" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {sectionTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => onSelect(type.id)}
              className="p-4 bg-white/5 hover:bg-gold/10 border border-white/10 hover:border-gold/30 rounded-2xl text-left transition-all group"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shrink-0">
                  <type.icon className="w-5 h-5 text-gold" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-[11px] font-bold text-white group-hover:text-gold transition-colors">{type.label}</h4>
                </div>
              </div>
            </button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};

/**
 * Main Live Edit overlay.
 * Receives state from App.tsx to coordinate between DynamicSectionRenderer and SectionEditor.
 */
export const LiveEditOverlay: React.FC<LiveEditOverlayProps> = ({
  isEditMode,
  onToggle,
  editingSection,
  onCloseEditor,
  dirtySections,
  onClearDirty,
  isSavingAll,
  onSaveAll,
  onAddSection,
}) => {
  const { t } = useTranslation();
  const { rawSections, setRawSections } = useShowcase();
  const { showNotification } = useNotifications();

  const SECTION_TYPE_ITEMS: { id: SectionType; label: string; icon: any }[] = [
    { id: 'hero_fullscreen', label: SECTION_TYPE_LABELS['hero_fullscreen'], icon: Layout },
    { id: 'values_marquee', label: SECTION_TYPE_LABELS['values_marquee'], icon: ListOrdered },
    { id: 'bento_services', label: SECTION_TYPE_LABELS['bento_services'], icon: Layout },
    { id: 'heritage_split', label: SECTION_TYPE_LABELS['heritage_split'], icon: Layers },
    { id: 'masonry_gallery', label: SECTION_TYPE_LABELS['masonry_gallery'], icon: ImageIcon },
    { id: 'pricing_tiers', label: SECTION_TYPE_LABELS['pricing_tiers'], icon: Sparkles },
    { id: 'testimonial_carousel', label: SECTION_TYPE_LABELS['testimonial_carousel'], icon: Sparkles },
    { id: 'cta_dark', label: SECTION_TYPE_LABELS['cta_dark'], icon: MousePointer2 },
    { id: 'footer_modular', label: SECTION_TYPE_LABELS['footer_modular'], icon: ListOrdered },
    { id: 'news_section', label: SECTION_TYPE_LABELS['news_section'], icon: Newspaper },
  ];

  const [showTypePicker, setShowTypePicker] = useState(false);

  const handleLiveUpdate = useCallback((updated: ShowcaseSection) => {
    setRawSections((prev) =>
      prev.map((s) => (s.id === updated.id ? updated : s))
    );
  }, [setRawSections]);

  const handleSaveAndKeepOpen = useCallback(async (section: ShowcaseSection) => {
    try {
      await sectionService.saveSection(section);
      onClearDirty(section.id);
      showNotification({
        message: '✓ Section enregistrée',
        type: 'success',
      });
    } catch (error) {
      console.error('❌ Live edit save failed:', error);
      showNotification({ message: t('errorOccurred'), type: 'error' });
    }
  }, [showNotification, t, onClearDirty]);

  const handleSaveSection = useCallback(async (section: ShowcaseSection) => {
    try {
      await sectionService.saveSection(section);
      onClearDirty(section.id);
      onCloseEditor();
      showNotification({
        message: '✓ Section enregistrée',
        type: 'success',
      });
    } catch (error) {
      console.error('❌ Live edit save failed:', error);
      showNotification({ message: t('errorOccurred'), type: 'error' });
    }
  }, [showNotification, t, onCloseEditor, onClearDirty]);

  return (
    <>
      <AnimatePresence>
        <EditModeBar
          isEditMode={isEditMode}
          sectionCount={rawSections.length}
          dirtyCount={dirtySections.size}
          isSavingAll={isSavingAll}
          onToggle={onToggle}
          onSaveAll={onSaveAll}
          onAddSection={onAddSection ? () => setShowTypePicker(true) : undefined}
        />
      </AnimatePresence>

      <AnimatePresence>
        <LiveEditFab isEditMode={isEditMode} onToggle={onToggle} dirtyCount={dirtySections.size} />
      </AnimatePresence>

      <AnimatePresence>
        {isEditMode && dirtySections.size === 0 && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ delay: 0.5 }}
            className="fixed bottom-8 left-[88px] z-[90] bg-stone-900 text-white px-4 py-2.5 rounded-2xl shadow-2xl text-[9px] font-bold leading-tight max-w-[200px] border border-white/10 pointer-events-none"
          >
            Survolez une section pour l'éditer
            <div className="absolute top-1/2 -left-1.5 -translate-y-1/2 w-3 h-3 bg-stone-900 rotate-45 border-l border-t border-white/10" style={{ clipPath: 'polygon(0 0, 100% 100%, 0 100%)' }} />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {dirtySections.size > 0 && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ delay: 0.3 }}
            className="fixed bottom-8 left-[88px] z-[90] bg-rose-500/10 backdrop-blur-md text-rose-300 px-4 py-2.5 rounded-2xl shadow-2xl text-[8px] font-bold leading-tight max-w-[180px] border border-rose-500/20 pointer-events-none"
          >
            {dirtySections.size} section{dirtySections.size > 1 ? 's' : ''} modifiée{dirtySections.size > 1 ? 's' : ''} — enregistrez
            <div className="absolute top-1/2 -left-1.5 -translate-y-1/2 w-3 h-3 bg-rose-500/10 rotate-45 border-l border-t border-rose-500/20" style={{ clipPath: 'polygon(0 0, 100% 100%, 0 100%)' }} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Section type picker modal */}
      <AnimatePresence>
        {showTypePicker && (
          <SectionTypePicker
            sectionTypes={SECTION_TYPE_ITEMS}
            onSelect={(type) => {
              setShowTypePicker(false);
              onAddSection?.(type);
            }}
            onClose={() => setShowTypePicker(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {editingSection && (
          <SectionEditor
            section={editingSection}
            onSave={handleSaveSection}
            onSaveAndKeepOpen={handleSaveAndKeepOpen}
            onLiveUpdate={handleLiveUpdate}
            onCancel={onCloseEditor}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default LiveEditOverlay;
