import React from 'react';
import { ShowcaseSection } from '../../../types/showcase';
import { Button } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import { MotionLazy } from '../../ui/MotionLazy';
import { cn } from '../../../lib/utils';
import { useTranslation } from 'react-i18next';
import { LivePreview } from './LivePreview';
import { useAvailableLanguages } from '../../../hooks/useAvailableLanguages';
import { useSectionEditor } from '../../../hooks/useSectionEditor';

import { ContentTab } from './tabs/ContentTab';
import { LayoutTab } from './tabs/LayoutTab';
import { EffectsTab } from './tabs/EffectsTab';
import { MediaTab } from './tabs/MediaTab';
import { ItemsTab } from './tabs/ItemsTab';
import { ValuesMarqueeTab } from './tabs/ValuesMarqueeTab';

interface SectionEditorProps {
  section: Partial<ShowcaseSection>;
  onSave: (section: ShowcaseSection) => void;
  onSaveAndKeepOpen?: (section: ShowcaseSection) => Promise<void> | void;
  onLiveUpdate?: (section: ShowcaseSection) => void;
  onCancel: () => void;
  isAdmin?: boolean;
}

export const SectionEditor: React.FC<SectionEditorProps> = ({
  section,
  onSave,
  onSaveAndKeepOpen,
  onLiveUpdate,
  onCancel
}) => {
  const { t } = useTranslation('showcase');
  const { t: tc } = useTranslation('common');
  const { vitrineLangs } = useAvailableLanguages();

  const {
    activeLang, setActiveLang,
    activeTab, setActiveTab,
    showLivePreview, setShowLivePreview,
    isSaving,
    isLiveSyncEnabled, setIsLiveSyncEnabled,
    justSaved,
    isMediaUploadPending,
    editedSection, setEditedSection,
    handleContentChange,
    handleNestedContentChange,
    handleLayoutChange,
    handleEffectChange,
    handleAddItem,
    handleRemoveItem,
    handleItemChange,
    handleSave,
    handleSaveKeepOpen,
  } = useSectionEditor(section, onLiveUpdate);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-white">
        <div className="h-20 border-b border-stone-100 px-8 flex items-center justify-between bg-white backdrop-blur-xl">
          <div className="flex items-center gap-6">
            <div className="flex flex-col">
              <h3 className="text-xl font-serif italic text-olive">{t('admin:vitrine.editSection')}</h3>
              <p className="text-[10px] font-black uppercase tracking-widest text-gold">
                {t(`admin:vitrine.type${editedSection.type?.split('_').map((word: string) => word.charAt(0).toUpperCase() + word.slice(1)).join('')}`, { defaultValue: t('sectionLabel') })}
              </p>
            </div>
            <div className="h-8 w-px bg-stone-100" />
            <div className="flex items-center gap-6">
              {vitrineLangs.length > 1 && (
                <div className="flex bg-stone-100 p-1 rounded-2xl">
                  {vitrineLangs.map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => setActiveLang(lang.code)}
                      className={cn(
                        "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                        activeLang === lang.code ? "bg-white text-stone-900 shadow-sm" : "text-olive/40 hover:text-olive"
                      )}
                    >
                      {tc(`language_${lang.code}`, { defaultValue: lang.label })}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* Real-time sync badge / toggle */}
            <button
              type="button"
              onClick={() => setIsLiveSyncEnabled(!isLiveSyncEnabled)}
              title={isLiveSyncEnabled ? "Synchronisation en temps réel activée (modifications immédiates)" : "Activer la synchronisation en temps réel"}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-[9px] font-black uppercase tracking-wider transition-all border",
                isLiveSyncEnabled
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                  : "bg-stone-50 text-stone-400 border-stone-200 hover:bg-stone-100"
              )}
            >
              <span className={cn("w-2 h-2 rounded-full", isLiveSyncEnabled ? "bg-emerald-500 animate-pulse" : "bg-stone-400")} />
              <span>{isLiveSyncEnabled ? t('admin:vitrine.realTimeSync', { defaultValue: 'Temps réel' }) : t('admin:vitrine.pausedSync', { defaultValue: 'En pause' })}</span>
            </button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowLivePreview(!showLivePreview)}
              className={cn("rounded-2xl border-stone-100", showLivePreview && "bg-gold/10 text-gold")}
            >
              {showLivePreview ? <Icon name="EyeOff" className="w-4 h-4 mr-2" /> : <Icon name="Eye" className="w-4 h-4 mr-2" />}
              {showLivePreview ? t('admin:vitrine.hidePreview') : t('admin:vitrine.showPreview')}
            </Button>

            <Button variant="ghost" size="sm" onClick={onCancel} className="rounded-2xl">
              <Icon name="X" className="w-4 h-4 mr-2" /> {tc('cancel')}
            </Button>

            <div className="flex items-center gap-2">
              {JSON.stringify(section) !== JSON.stringify(editedSection) && (
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 border border-amber-200 rounded-full">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  <span className="text-[7px] font-black uppercase tracking-widest text-amber-600">{t('admin:vitrine.unsavedChanges', { defaultValue: 'Non sauvegardé' })}</span>
                </div>
              )}

              {/* Bouton Appliquer (Enregistrer sans quitter le formulaire) */}
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => {
                  handleSaveKeepOpen(onSaveAndKeepOpen || (async (s) => onSave(s)));
                }}
                disabled={isSaving || isMediaUploadPending}
                className={cn(
                  "rounded-2xl border-stone-200 font-bold transition-all px-4",
                  justSaved ? "bg-emerald-50 text-emerald-700 border-emerald-300 shadow-sm" : "hover:bg-stone-50 text-stone-800",
                  isMediaUploadPending && "opacity-50 cursor-not-allowed"
                )}
                title={isMediaUploadPending ? "Enregistrement désactivé : finalisez l'upload média d'abord" : "Enregistrer les modifications sans fermer le formulaire"}
              >
                {justSaved ? (
                  <>
                    <Icon name="Check" className="w-4 h-4 mr-1.5 text-emerald-600" />
                    <span className="text-emerald-700">{t('admin:vitrine.applied', { defaultValue: 'Appliqué !' })}</span>
                  </>
                ) : isSaving ? (
                  <>
                    <Icon name="Globe" className="w-4 h-4 mr-1.5 animate-spin" />
                    <span>{t('admin:vitrine.saving', { defaultValue: 'Enregistrement…' })}</span>
                  </>
                ) : (
                  <>
                    <Icon name="Check" className="w-4 h-4 mr-1.5 text-gold" />
                    <span>{t('admin:vitrine.apply', { defaultValue: 'Appliquer' })}</span>
                  </>
                )}
              </Button>

              {/* Bouton Enregistrer (enregistrer et fermer) */}
              <Button
                size="sm"
                onClick={() => {
                  handleSave(onSave);
                }}
                disabled={isSaving || isMediaUploadPending}
                className={cn(
                  "bg-stone-900 text-white border-none rounded-2xl px-6 shadow-xl shadow-stone-900 hover:bg-stone-800 transition-all",
                  isMediaUploadPending && "opacity-50 cursor-not-allowed"
                )}
                title={isMediaUploadPending ? "Enregistrement désactivé : finalisez l'upload média d'abord" : "Enregistrer et quitter le formulaire"}
              >
                {isSaving ? (
                  <Icon name="Globe" className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Icon name="Save" className="w-4 h-4 mr-2" />
                )}
                {tc('save')}
              </Button>
            </div>
          </div>
        </div>

        {/* Bannière d'avertissement upload non finalisé */}
        {isMediaUploadPending && (
          <div className="bg-amber-50 border-b border-amber-200 px-8 py-2.5 flex items-center justify-between text-amber-900 animate-in slide-in-from-top-1 duration-200">
            <div className="flex items-center gap-2.5 text-xs font-semibold">
              <Icon name="AlertCircle" className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                <strong>Aperçu temporaire uniquement :</strong> Un média local (Data URL) est en cours de prévisualisation. La sauvegarde Firestore est bloquée pour éviter les surcharges. Veuillez finaliser le téléversement ou utiliser une URL externe avant publication.
              </span>
            </div>
            <span className="text-[9px] font-black uppercase tracking-wider bg-amber-200/70 text-amber-900 px-2 py-0.5 rounded-full shrink-0">
              Upload non finalisé
            </span>
          </div>
        )}
        <div className="flex-1 flex overflow-hidden">
          <div className="w-24 border-r border-stone-50 flex flex-col items-center py-12 gap-8 bg-stone-50">
            {(() => {
              let tabs: Array<{ id: any; icon: string; title: string }>;
              if (editedSection.type === 'values_marquee') {
                tabs = [
                  { id: 'values-marquee', icon: 'ListOrdered', title: 'Valeurs défilantes' },
                  { id: 'layout', icon: 'Layout', title: 'Mise en page & Largeur' },
                  { id: 'media', icon: 'Image', title: 'Photo & Vidéo d\'arrière-plan' },
                  { id: 'effects', icon: 'MousePointer2', title: 'Animations & Effets' },
                  { id: 'content', icon: 'Type', title: 'Contenu texte' },
                ];
              } else if (editedSection.type === 'hero_fullscreen') {
                tabs = [
                  { id: 'content', icon: 'Type', title: 'Contenu texte' },
                  { id: 'layout', icon: 'Layout', title: 'Mise en page & Largeur' },
                  { id: 'effects', icon: 'MousePointer2', title: 'Animations & Effets' },
                  { id: 'media', icon: 'Image', title: 'Photo & Vidéo' },
                ];
              } else {
                tabs = [
                  { id: 'content', icon: 'Type', title: 'Contenu texte' },
                  { id: 'layout', icon: 'Layout', title: 'Mise en page & Largeur' },
                  { id: 'effects', icon: 'MousePointer2', title: 'Animations & Effets' },
                  { id: 'media', icon: 'Image', title: 'Photo & Vidéo' },
                  { id: 'items', icon: 'Layers', title: 'Éléments' },
                ];
              }

              return tabs.map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  title={tab.title}
                  className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 relative group",
                    activeTab === tab.id
                      ? "bg-olive text-white shadow-xl shadow-olive/20 scale-110"
                      : "text-olive/30 hover:bg-white hover:text-olive hover:shadow-sm"
                  )}
                >
                  <Icon name={tab.icon as any} className="w-5 h-5" />
                </button>
              ));
            })()}
          </div>
          <div className={cn(
            "flex-1 overflow-y-auto p-12 bg-white transition-all duration-700 custom-scrollbar",
            showLivePreview && "max-w-2xl"
          )}>
            <MotionLazy component="AnimatePresence" mode="wait">
              <>
                {activeTab === 'content' && (
                  <ContentTab editedSection={editedSection} setEditedSection={setEditedSection} activeLang={activeLang} handleContentChange={handleContentChange} handleNestedContentChange={handleNestedContentChange} showLivePreview={showLivePreview} />
                )}
                {activeTab === 'layout' && (
                  <LayoutTab editedSection={editedSection} handleLayoutChange={handleLayoutChange} showLivePreview={showLivePreview} />
                )}
                {activeTab === 'effects' && (
                  <EffectsTab editedSection={editedSection} handleEffectChange={handleEffectChange} showLivePreview={showLivePreview} />
                )}
                {activeTab === 'media' && (
                  <MediaTab editedSection={editedSection} setEditedSection={setEditedSection} activeLang={activeLang} showLivePreview={showLivePreview} />
                )}
                {activeTab === 'items' && (
                  <ItemsTab editedSection={editedSection} setEditedSection={setEditedSection} activeLang={activeLang} handleAddItem={handleAddItem} handleRemoveItem={handleRemoveItem} handleItemChange={handleItemChange} />
                )}
                {activeTab === 'values-marquee' && editedSection.type === 'values_marquee' && (
                  <ValuesMarqueeTab editedSection={editedSection} setEditedSection={setEditedSection} activeLang={activeLang} />
                )}
              </>
            </MotionLazy>

          </div>
          {/* Pas de bouton flottant — l'indicateur de modifications est dans l'en-tête */}
          {showLivePreview ? (
            <div className="flex-1 border-l border-stone-100 bg-stone-50 overflow-hidden relative shadow-2xl">
              <div className="absolute inset-0 flex flex-col">
                <div className="h-12 bg-white backdrop-blur-sm border-b border-stone-100 flex items-center justify-between px-6">
                  <span className="text-[10px] font-black uppercase tracking-widest text-olive/40">{t('admin:vitrine.livePreview')}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[8px] font-black text-emerald-600 uppercase tracking-widest">{t('admin:vitrine.realTimeSync')}</span>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar-hide bg-cream p-4">
                  <div className="max-w-4xl mx-auto bg-white rounded-[40px] shadow-2xl shadow-stone-200 overflow-hidden h-full border border-stone-100 scale-95 origin-top">
                    <LivePreview section={editedSection} activeLang={activeLang} />
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
    </div>
  );
};