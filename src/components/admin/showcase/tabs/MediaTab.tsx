import React, { useState } from 'react';
import { MotionLazy } from '../../../ui/MotionLazy';
import { cn, isMediaVideo } from '../../../../lib/utils';
import { useTranslation } from 'react-i18next';
import { MediaUploader } from '../../MediaUploader';
import { ShowcaseSection } from '../../../../types/showcase';
import { Image, Video, Film, Trash2, Plus, ArrowUp, ArrowDown } from 'lucide-react';

interface MediaTabProps {
  editedSection: Partial<ShowcaseSection>;
  setEditedSection: React.Dispatch<React.SetStateAction<Partial<ShowcaseSection>>>;
  activeLang: string;
  showLivePreview?: boolean;
}

export const MediaTab: React.FC<MediaTabProps> = ({ 
  editedSection, 
  setEditedSection, 
  activeLang,
  showLivePreview 
}) => {
  const { t } = useTranslation('showcase');
  const sectionType = editedSection.type || '';
  const isHero = sectionType === 'hero_fullscreen';
  const isGallery = sectionType === 'masonry_gallery';
  const isBento = sectionType === 'bento_services';

  // Hero media mode: image, video, or carousel
  const currentHeroMode = isHero
    ? (editedSection.media?.type === 'carousel'
        ? 'carousel'
        : editedSection.media?.type === 'video'
          ? 'video'
          : 'image')
    : (editedSection.media?.type === 'video' ? 'video' : 'image');

  const [heroMode, setHeroMode] = useState<'image' | 'video' | 'carousel'>(currentHeroMode);

  // Slides for carousel
  const carouselSlides: string[] = editedSection.media?.urls || (editedSection.media?.url ? [editedSection.media.url] : []);

  // Items for gallery
  const galleryItems = editedSection.content?.items || [];

  // Handler to switch Hero media mode
  const handleHeroModeChange = (mode: 'image' | 'video' | 'carousel') => {
    setHeroMode(mode);
    setEditedSection(prev => {
      const prevMedia = prev.media || ({} as any);
      if (mode === 'carousel') {
        const initialUrls = prevMedia.urls && prevMedia.urls.length > 0
          ? prevMedia.urls
          : prevMedia.url ? [prevMedia.url] : [];
        return {
          ...prev,
          media: {
            ...prevMedia,
            type: 'carousel',
            urls: initialUrls,
            autoPlay: prevMedia.autoPlay ?? true,
            autoPlayDelay: prevMedia.autoPlayDelay ?? 5000,
          } as any
        };
      } else {
        return {
          ...prev,
          media: {
            ...prevMedia,
            type: mode,
            url: prevMedia.url || (prevMedia.urls && prevMedia.urls[0]) || '',
          } as any
        };
      }
    });
  };

  // Carousel handlers
  const [draggedSlideIndex, setDraggedSlideIndex] = useState<number | null>(null);
  const [dragOverSlideIndex, setDragOverSlideIndex] = useState<number | null>(null);

  const handleAddCarouselSlide = (url: string) => {
    if (!url) return;
    setEditedSection(prev => {
      const currentUrls = prev.media?.urls || (prev.media?.url ? [prev.media.url] : []);
      const updatedUrls = [...currentUrls, url];
      return {
        ...prev,
        media: {
          ...prev.media,
          type: 'carousel',
          urls: updatedUrls,
          url: updatedUrls[0] || '',
        } as any
      };
    });
  };

  const handleAddMultipleCarouselSlides = (urls: string[]) => {
    const valid = urls.filter(Boolean);
    if (valid.length === 0) return;
    setEditedSection(prev => {
      const currentUrls = prev.media?.urls || (prev.media?.url ? [prev.media.url] : []);
      const updatedUrls = [...currentUrls, ...valid];
      return {
        ...prev,
        media: {
          ...prev.media,
          type: 'carousel',
          urls: updatedUrls,
          url: updatedUrls[0] || '',
        } as any
      };
    });
  };

  const handleRemoveCarouselSlide = (index: number) => {
    setEditedSection(prev => {
      const currentUrls = [...(prev.media?.urls || [])];
      currentUrls.splice(index, 1);
      return {
        ...prev,
        media: {
          ...prev.media,
          urls: currentUrls,
          url: currentUrls[0] || '',
        } as any
      };
    });
  };

  const handleMoveCarouselSlide = (fromIndex: number, toIndex: number) => {
    setEditedSection(prev => {
      const currentUrls = [...(prev.media?.urls || [])];
      if (toIndex < 0 || toIndex >= currentUrls.length) return prev;
      const [moved] = currentUrls.splice(fromIndex, 1);
      currentUrls.splice(toIndex, 0, moved);
      return {
        ...prev,
        media: {
          ...prev.media,
          urls: currentUrls,
          url: currentUrls[0] || '',
        } as any
      };
    });
  };

  const handleSlideDragStart = (e: React.DragEvent, index: number) => {
    setDraggedSlideIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleSlideDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverSlideIndex !== index) {
      setDragOverSlideIndex(index);
    }
  };

  const handleSlideDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedSlideIndex !== null && draggedSlideIndex !== dropIndex) {
      handleMoveCarouselSlide(draggedSlideIndex, dropIndex);
    }
    setDraggedSlideIndex(null);
    setDragOverSlideIndex(null);
  };

  // Gallery handlers
  const handleAddGalleryMedia = (media: { type: 'image' | 'video'; url: string }) => {
    if (!media.url) return;
    const newItem = {
      imageUrl: media.url,
      type: media.type || 'image',
      title: { fr: '', en: '' },
      caption: { fr: '', en: '' },
      order: (galleryItems.length + 1) * 10,
    };

    setEditedSection(prev => ({
      ...prev,
      content: {
        ...prev.content,
        items: [...(prev.content?.items || []), newItem]
      } as any
    }));
  };

  const handleRemoveGalleryItem = (index: number) => {
    setEditedSection(prev => {
      const updated = [...(prev.content?.items || [])];
      updated.splice(index, 1);
      return {
        ...prev,
        content: {
          ...prev.content,
          items: updated,
        } as any
      };
    });
  };

  // Bento item media handler
  const handleBentoItemMediaChange = (idx: number, media: { type: 'image' | 'video'; url: string }) => {
    setEditedSection(prev => {
      const items = [...(prev.content?.items || [])];
      if (items[idx]) {
        items[idx] = {
          ...items[idx],
          imageUrl: media.url || '',
          type: media.type || 'image',
        };
      }
      return {
        ...prev,
        content: {
          ...prev.content,
          items,
        } as any,
      };
    });
  };

  return (
    <MotionLazy component="motion.div"
      key="media"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-10"
    >
      {/* ── Cas 1 : HERO FULLSCREEN ────────────────────────────────────────── */}
      {isHero && (
        <div className="space-y-8">
          {/* Mode selector */}
          <div className="bg-stone-50 p-4 rounded-3xl border border-stone-200/60">
            <label className="block text-[10px] font-black uppercase tracking-widest text-olive/60 mb-3">
              Type de média pour l'en-tête (Hero)
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => handleHeroModeChange('image')}
                className={cn(
                  "flex flex-col items-center justify-center p-4 rounded-2xl border transition-all text-center gap-2",
                  heroMode === 'image'
                    ? "bg-white border-gold text-olive shadow-sm font-bold ring-2 ring-gold/20"
                    : "bg-stone-100/50 border-stone-200 text-stone-500 hover:bg-white hover:text-olive"
                )}
              >
                <Image className={cn("w-5 h-5", heroMode === 'image' ? "text-gold" : "text-stone-400")} />
                <span className="text-xs">Image fixe</span>
              </button>

              <button
                type="button"
                onClick={() => handleHeroModeChange('video')}
                className={cn(
                  "flex flex-col items-center justify-center p-4 rounded-2xl border transition-all text-center gap-2",
                  heroMode === 'video'
                    ? "bg-white border-gold text-olive shadow-sm font-bold ring-2 ring-gold/20"
                    : "bg-stone-100/50 border-stone-200 text-stone-500 hover:bg-white hover:text-olive"
                )}
              >
                <Video className={cn("w-5 h-5", heroMode === 'video' ? "text-gold" : "text-stone-400")} />
                <span className="text-xs">Vidéo d'arrière-plan</span>
              </button>

              <button
                type="button"
                onClick={() => handleHeroModeChange('carousel')}
                className={cn(
                  "flex flex-col items-center justify-center p-4 rounded-2xl border transition-all text-center gap-2",
                  heroMode === 'carousel'
                    ? "bg-white border-gold text-olive shadow-sm font-bold ring-2 ring-gold/20"
                    : "bg-stone-100/50 border-stone-200 text-stone-500 hover:bg-white hover:text-olive"
                )}
              >
                <Film className={cn("w-5 h-5", heroMode === 'carousel' ? "text-gold" : "text-stone-400")} />
                <span className="text-xs">Carrousel multi-images</span>
              </button>
            </div>
          </div>

          {/* Mode Image / Vidéo unique */}
          {(heroMode === 'image' || heroMode === 'video') && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-olive">
                  {heroMode === 'video' ? "Vidéo d'arrière-plan" : "Image principale d'en-tête"}
                </span>
                <span className="text-[10px] text-stone-400">
                  {heroMode === 'video' ? 'MP4, WebM ou lien direct' : 'JPG, PNG, WebP ou lien direct'}
                </span>
              </div>
              <MediaUploader
                accept={heroMode === 'video' ? 'video' : 'image'}
                initialMedia={{
                  type: heroMode,
                  url: editedSection.media?.url || ''
                }}
                onMediaChange={(media) => {
                  setEditedSection(prev => ({
                    ...prev,
                    media: {
                      ...prev.media,
                      url: media.url || '',
                      type: heroMode
                    } as any
                  }));
                }}
              />

              {/* Mise en forme Hero (Fit & Position) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black tracking-widest text-gold/60 italic">
                    {t('admin:vitrine.fieldMediaFit', "Ajustement à la surface (Fit)")}
                  </label>
                  <select
                    aria-label="Ajustement à la surface Hero"
                    value={editedSection.media?.fit || 'smart'}
                    onChange={(e) => setEditedSection(prev => ({
                      ...prev,
                      media: { ...prev.media, fit: e.target.value as any } as any
                    }))}
                    className="w-full bg-white rounded-2xl border border-gold/10 py-3 px-4 text-olive text-xs"
                  >
                    <option value="smart">{t('admin:vitrine.fitSmart', 'Panoramique avec ambiance vibrante (Recommandé : 100% visible, sans vide)')}</option>
                    <option value="cover">{t('admin:vitrine.fitCover', 'Plein écran immersif (Bord à bord, sans bandes)')}</option>
                    <option value="contain">{t('admin:vitrine.fitContain', 'Afficher en entier (Centré classique)')}</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black tracking-widest text-gold/60 italic">
                    {t('admin:vitrine.fieldMediaPosition', "Cadrage & Alignement (Position)")}
                  </label>
                  <select
                    aria-label="Cadrage & Alignement Hero"
                    value={editedSection.media?.position || 'center'}
                    onChange={(e) => setEditedSection(prev => ({
                      ...prev,
                      media: { ...prev.media, position: e.target.value as any } as any
                    }))}
                    className="w-full bg-white rounded-2xl border border-gold/10 py-3 px-4 text-olive text-xs"
                  >
                    <option value="center">{t('admin:vitrine.posCenter', 'Centré (Standard)')}</option>
                    <option value="top">{t('admin:vitrine.posTop', 'Haut (Privilégier visages / têtes / casques)')}</option>
                    <option value="bottom">{t('admin:vitrine.posBottom', 'Bas')}</option>
                    <option value="left">{t('admin:vitrine.posLeft', 'Gauche')}</option>
                    <option value="right">{t('admin:vitrine.posRight', 'Droite')}</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Mode Carrousel */}
          {heroMode === 'carousel' && (
            <div className="space-y-6">
              {/* Slides existantes */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-olive">
                    Diapositives du carrousel ({carouselSlides.length})
                  </span>
                  <span className="text-[10px] text-stone-400">
                    Défilement dynamique
                  </span>
                </div>

                {carouselSlides.length === 0 ? (
                  <div className="p-8 text-center rounded-3xl border-2 border-dashed border-stone-200 bg-stone-50/50">
                    <p className="text-xs text-stone-400 font-medium">Aucune image dans le carrousel pour l'instant.</p>
                    <p className="text-[10px] text-stone-400 mt-1">Ajoutez ci-dessous des photos pour créer le carrousel.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {carouselSlides.map((url, idx) => {
                      const isVid = isMediaVideo(url);
                      return (
                        <div
                          key={idx}
                          draggable
                          onDragStart={(e) => handleSlideDragStart(e, idx)}
                          onDragOver={(e) => handleSlideDragOver(e, idx)}
                          onDragEnd={() => { setDraggedSlideIndex(null); setDragOverSlideIndex(null); }}
                          onDrop={(e) => handleSlideDrop(e, idx)}
                          className={cn(
                            "group relative rounded-2xl overflow-hidden border bg-stone-900/10 aspect-video shadow-sm hover:shadow-md transition-all cursor-grab active:cursor-grabbing",
                            draggedSlideIndex === idx && "opacity-40 scale-95 border-gold border-dashed",
                            dragOverSlideIndex === idx && draggedSlideIndex !== idx && "ring-2 ring-gold scale-105 border-gold shadow-lg",
                            "border-stone-200 flex items-center justify-center"
                          )}
                          title="Glissez-déposez cette vignette pour la réordonner"
                        >
                          {isVid ? (
                            <div className="w-full h-full relative flex items-center justify-center bg-stone-900">
                              <video
                                src={url}
                                muted
                                playsInline
                                className="w-full h-full object-cover pointer-events-none opacity-85"
                              />
                              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <span className="w-8 h-8 rounded-full bg-gold/90 text-stone-950 flex items-center justify-center shadow-lg">
                                  <Video className="w-4 h-4" />
                                </span>
                              </div>
                            </div>
                          ) : (
                            <img
                              src={url}
                              alt={`Slide ${idx + 1}`}
                              className="w-full h-full object-contain pointer-events-none p-1"
                            />
                          )}
                          <div className="absolute top-2 left-2 bg-stone-900/80 backdrop-blur-sm text-white text-[10px] font-mono px-2 py-0.5 rounded-full flex items-center gap-1.5 pointer-events-none">
                            <span>#{idx + 1}</span>
                            {isVid && (
                              <span className="bg-gold/30 text-gold px-1.5 py-0.2 rounded text-[8px] font-bold uppercase tracking-wider">
                                Vidéo
                              </span>
                            )}
                          </div>

                          {/* Actions overlay */}
                          <div className="absolute inset-0 bg-stone-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                            {idx > 0 && (
                              <button
                                type="button"
                                onClick={() => handleMoveCarouselSlide(idx, idx - 1)}
                                title="Déplacer vers la gauche"
                                className="w-8 h-8 rounded-full bg-white/90 text-stone-800 flex items-center justify-center hover:bg-white hover:scale-110 transition-all shadow"
                              >
                                <ArrowUp className="w-4 h-4 -rotate-90" />
                              </button>
                            )}
                            {idx < carouselSlides.length - 1 && (
                              <button
                                type="button"
                                onClick={() => handleMoveCarouselSlide(idx, idx + 1)}
                                title="Déplacer vers la droite"
                                className="w-8 h-8 rounded-full bg-white/90 text-stone-800 flex items-center justify-center hover:bg-white hover:scale-110 transition-all shadow"
                              >
                                <ArrowDown className="w-4 h-4 -rotate-90" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleRemoveCarouselSlide(idx)}
                              title="Supprimer cette diapositive"
                              className="w-8 h-8 rounded-full bg-rose-600 text-white flex items-center justify-center hover:bg-rose-700 hover:scale-110 transition-all shadow"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Ajouter des diapositives */}
              <div className="p-6 bg-stone-50 rounded-3xl border border-stone-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-olive font-bold text-xs uppercase tracking-wider">
                    <Plus className="w-4 h-4 text-gold" />
                    <span>Ajouter des photos ou vidéos au carrousel</span>
                  </div>
                  <span className="text-[10px] text-stone-400 font-medium">
                    Glissez-déposez ou cliquez (photos et vidéos acceptées, sélection multiple)
                  </span>
                </div>
                <MediaUploader
                  accept="both"
                  multiple={true}
                  resetOnSuccess={true}
                  onMediaChange={(media) => {
                    if (media.url) {
                      handleAddCarouselSlide(media.url);
                    }
                  }}
                  onMultipleMediaChange={(items) => {
                    const validUrls = items.map(i => i.url).filter(Boolean);
                    if (validUrls.length > 0) {
                      handleAddMultipleCarouselSlides(validUrls);
                    }
                  }}
                />
              </div>

              {/* Paramètres carrousel */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6 bg-gold/5 rounded-3xl border border-gold/10">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-black uppercase tracking-wider text-olive block">
                      Défilement automatique
                    </label>
                    <span className="text-[10px] text-stone-500">Passe automatiquement à l'image suivante</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditedSection(prev => ({
                      ...prev,
                      media: {
                        ...prev.media,
                        autoPlay: !(prev.media?.autoPlay ?? true)
                      } as any
                    }))}
                    className={cn(
                      "w-11 h-6 rounded-full relative transition-colors",
                      (editedSection.media?.autoPlay ?? true) ? "bg-gold" : "bg-stone-300"
                    )}
                  >
                    <div className={cn(
                      "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                      (editedSection.media?.autoPlay ?? true) ? "left-6" : "left-1"
                    )} />
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] font-black uppercase tracking-wider text-stone-600">
                    <span>Délai d'affichage</span>
                    <span className="text-gold font-mono font-bold">
                      {((editedSection.media?.autoPlayDelay || 5000) / 1000).toFixed(1)}s
                    </span>
                  </div>
                  <input
                    type="range"
                    min="2000"
                    max="10000"
                    step="500"
                    value={editedSection.media?.autoPlayDelay || 5000}
                    onChange={(e) => setEditedSection(prev => ({
                      ...prev,
                      media: {
                        ...prev.media,
                        autoPlayDelay: parseInt(e.target.value)
                      } as any
                    }))}
                    className="w-full h-1.5 bg-stone-200 rounded-full appearance-none cursor-pointer accent-gold"
                  />
                </div>
              </div>

              {/* Mise en forme des photos du carrousel (Fit & Position) */}
              <div className="p-6 bg-stone-50 rounded-3xl border border-stone-200/80 space-y-4">
                <div>
                  <h5 className="text-xs font-black uppercase tracking-wider text-olive">
                    Mise en forme des photos du carrousel
                  </h5>
                  <p className="text-[10px] text-stone-400">
                    Définissez l'ajustement pour que les photos soient entièrement visibles et sans être tronquées
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-gold/60 italic">
                      {t('admin:vitrine.fieldMediaFit', "Ajustement à la surface (Fit)")}
                    </label>
                    <select
                      aria-label="Ajustement à la surface Carrousel"
                      value={editedSection.media?.fit || 'smart'}
                      onChange={(e) => setEditedSection(prev => ({
                        ...prev,
                        media: { ...prev.media, fit: e.target.value as any } as any
                      }))}
                      className="w-full bg-white rounded-2xl border border-gold/10 py-3 px-4 text-olive text-xs font-medium"
                    >
                      <option value="smart">{t('admin:vitrine.fitSmart', 'Panoramique avec ambiance & photos adjacentes (Recommandé : 100% visible, sans vide)')}</option>
                      <option value="cover">{t('admin:vitrine.fitCover', 'Plein écran immersif (Bord à bord, sans bandes)')}</option>
                      <option value="contain">{t('admin:vitrine.fitContain', 'Afficher en entier (Centré classique)')}</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-gold/60 italic">
                      {t('admin:vitrine.fieldMediaPosition', "Cadrage & Alignement (Position)")}
                    </label>
                    <select
                      aria-label="Cadrage & Alignement Carrousel"
                      value={editedSection.media?.position || 'center'}
                      onChange={(e) => setEditedSection(prev => ({
                        ...prev,
                        media: { ...prev.media, position: e.target.value as any } as any
                      }))}
                      className="w-full bg-white rounded-2xl border border-gold/10 py-3 px-4 text-olive text-xs font-medium"
                    >
                      <option value="center">{t('admin:vitrine.posCenter', 'Centré (Standard)')}</option>
                      <option value="top">{t('admin:vitrine.posTop', 'Haut (Privilégier visages / têtes / casques)')}</option>
                      <option value="bottom">{t('admin:vitrine.posBottom', 'Bas')}</option>
                      <option value="left">{t('admin:vitrine.posLeft', 'Gauche')}</option>
                      <option value="right">{t('admin:vitrine.posRight', 'Droite')}</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] uppercase font-black tracking-widest text-gold/60 italic">
                      {t('admin:vitrine.fieldMediaTransition', "Effet de transition")}
                    </label>
                    <select
                      aria-label="Effet de transition Carrousel"
                      value={editedSection.media?.transition || 'fade'}
                      onChange={(e) => setEditedSection(prev => ({
                        ...prev,
                        media: { ...prev.media, transition: e.target.value as any } as any
                      }))}
                      className="w-full bg-white rounded-2xl border border-gold/10 py-3 px-4 text-olive text-xs font-medium"
                    >
                      <option value="fade">{t('admin:vitrine.transFade', 'Fondu enchaîné (Doux & intemporel)')}</option>
                      <option value="slide">{t('admin:vitrine.transSlide', 'Glissement horizontal (Slide dynamique)')}</option>
                      <option value="zoom">{t('admin:vitrine.transZoom', 'Zoom immersif (Cinématique Ken Burns)')}</option>
                      <option value="blur">{t('admin:vitrine.transBlur', 'Fondu artistique flouté (Blur & Focus)')}</option>
                      <option value="vertical">{t('admin:vitrine.transVertical', 'Balayage vertical (Push haut/bas)')}</option>
                      <option value="flip">{t('admin:vitrine.transFlip', 'Basculement 3D (Rotation moderne)')}</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Cas 2 : MASONRY GALLERY ────────────────────────────────────────── */}
      {isGallery && (
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-black uppercase tracking-wider text-olive">
                Photos et vidéos de la galerie ({galleryItems.length})
              </h4>
              <p className="text-[10px] text-stone-400">
                Gérez visuellement l'ensemble des médias affichés dans la galerie mosaïque
              </p>
            </div>
          </div>

          {/* Grille des médias existants dans la galerie */}
          {galleryItems.length === 0 ? (
            <div className="p-10 text-center rounded-3xl border-2 border-dashed border-stone-200 bg-stone-50/50">
              <p className="text-sm text-stone-500 font-medium">La galerie est vide.</p>
              <p className="text-xs text-stone-400 mt-1">Ajoutez vos premières photos ou vidéos ci-dessous.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {galleryItems.map((item, idx) => {
                const isVideo = item.type === 'video' || (item.imageUrl && item.imageUrl.includes('video'));
                return (
                  <div
                    key={idx}
                    className="group relative rounded-2xl overflow-hidden border border-stone-200 bg-stone-900 aspect-square shadow-sm hover:shadow-md transition-all"
                  >
                    {isVideo ? (
                      <video
                        src={item.imageUrl}
                        className="w-full h-full object-cover"
                        muted
                        playsInline
                      />
                    ) : (
                      <img
                        src={item.imageUrl}
                        alt={item.title?.fr || `Galerie ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    )}

                    {/* Badge type */}
                    <div className="absolute top-2 left-2 flex items-center gap-1 bg-stone-950/80 backdrop-blur-sm text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {isVideo ? <Video className="w-3 h-3 text-gold" /> : <Image className="w-3 h-3 text-gold" />}
                      <span>{isVideo ? 'Vidéo' : 'Photo'}</span>
                    </div>

                    {/* Bouton supprimer */}
                    <button
                      type="button"
                      onClick={() => handleRemoveGalleryItem(idx)}
                      title="Supprimer ce média"
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-rose-600/90 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center hover:bg-rose-700 hover:scale-110 transition-all shadow"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Formulaire d'ajout rapide à la galerie */}
          <div className="p-6 bg-stone-50 rounded-3xl border border-stone-200 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-olive font-bold text-xs uppercase tracking-wider">
                <Plus className="w-4 h-4 text-gold" />
                <span>Ajouter de nouvelles photos ou vidéos à la galerie</span>
              </div>
              <span className="text-[10px] text-stone-400 font-medium">
                Glissez-déposez ou cliquez (sélection multiple acceptée)
              </span>
            </div>
            <MediaUploader
              accept="both"
              multiple={true}
              resetOnSuccess={true}
              onMediaChange={(media) => handleAddGalleryMedia(media)}
              onMultipleMediaChange={(items) => {
                for (const item of items) {
                  handleAddGalleryMedia(item);
                }
              }}
            />
          </div>
        </div>
      )}

      {/* ── Cas 3 : BENTO SERVICES ────────────────────────────────────────── */}
      {isBento && (
        <div className="space-y-8">
          <div>
            <h4 className="text-sm font-black uppercase tracking-wider text-olive">
              Photos et Vidéos des cartes Bento ({(editedSection.content?.items || []).length})
            </h4>
            <p className="text-[10px] text-stone-400">
              Associez une photo ou une vidéo d'arrière-plan à chaque carte de la grille Bento
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(editedSection.content?.items || []).map((item, idx) => {
              const itemTitle = typeof item.title === 'string' 
                ? item.title 
                : (item.title as any)?.[activeLang] || (item.title as any)?.fr || `Carte ${idx + 1}`;
              return (
                <div key={idx} className="bg-stone-50 rounded-3xl border border-stone-200 p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-olive truncate">
                      {idx + 1}. {itemTitle}
                    </span>
                    {item.imageUrl && (
                      <button
                        type="button"
                        onClick={() => handleBentoItemMediaChange(idx, { type: 'image', url: '' })}
                        className="text-[10px] text-rose-500 hover:text-rose-700 font-bold flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" /> Supprimer
                      </button>
                    )}
                  </div>
                  <MediaUploader
                    accept="both"
                    initialMedia={{
                      type: item.type || (item.video ? 'video' : 'image'),
                      url: item.imageUrl || item.image || item.video || ''
                    }}
                    onMediaChange={(media) => handleBentoItemMediaChange(idx, media)}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Cas 4 : AUTRES SECTIONS (HeritageSplit, CTADark, FooterModular, etc.) ───── */}
      {!isHero && !isGallery && !isBento && (
        <div className="space-y-6">
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-olive mb-1">
              Média principal de la section (Photo ou Vidéo)
            </label>
            <p className="text-[10px] text-stone-400 mb-3">
              Téléversez un fichier depuis votre appareil ou renseignez directement une URL
            </p>
            <MediaUploader
              initialMedia={editedSection.media as { type: 'image' | 'video', url: string }}
              onMediaChange={(media) => {
                setEditedSection(prev => ({
                  ...prev,
                  media: {
                    ...prev.media,
                    url: media.url || '',
                    type: media.type || 'image'
                  } as any
                }));
              }}
              accept="both"
            />
          </div>
        </div>
      )}

      {/* ── PARAMÈTRES PARTAGÉS (Overlay, Opacité, Crédits, Format) ────────── */}
      {!isGallery && !isBento && (
        <div className={cn(
          "grid gap-6 p-8 bg-gold/5 rounded-[40px] border border-gold/10",
          showLivePreview ? "grid-cols-1" : "grid-cols-2"
        )}>
          {/* Overlay sombre */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-black uppercase tracking-widest text-gold italic">
                {t('admin:vitrine.fieldOverlay', 'Superposition sombre (Overlay)')}
              </label>
              <button
                type="button"
                onClick={() => setEditedSection(prev => ({
                  ...prev,
                  media: {
                    ...prev.media,
                    overlay: !prev.media?.overlay
                  } as any
                }))}
                className={cn(
                  "w-10 h-6 rounded-full relative transition-colors",
                  editedSection.media?.overlay ? "bg-gold" : "bg-stone-200"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                  editedSection.media?.overlay ? "left-5" : "left-1"
                )} />
              </button>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-[8px] font-black uppercase tracking-widest text-gold/60">  
                <span>{t('admin:vitrine.fieldOpacity', 'Opacité')}: {Math.round((editedSection.media?.overlayOpacity ?? 0.4) * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={editedSection.media?.overlayOpacity ?? 0.4}
                onChange={(e) => setEditedSection(prev => ({
                  ...prev,
                  media: {
                    ...prev.media,
                    overlay: true,
                    overlayOpacity: parseFloat(e.target.value)
                  } as any
                }))}
                className="w-full h-1.5 bg-stone-200 rounded-full appearance-none cursor-pointer accent-gold"     
              />
            </div>
          </div>

          {/* Crédit photo & Aspect Ratio */}
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-black tracking-widest text-gold/40 italic">
                {t('admin:vitrine.fieldPhotoCredit', 'Crédits photo')} ({activeLang})
              </label>
              <input
                value={(editedSection.media?.credit as any)?.[activeLang] || (typeof editedSection.media?.credit === 'string' ? editedSection.media.credit : '') || ''}
                onChange={(e) => setEditedSection(prev => ({
                  ...prev,
                  media: {
                    ...prev.media,
                    credit: { ...(typeof prev.media?.credit === 'object' ? prev.media?.credit : {}), [activeLang]: e.target.value }
                  } as any
                }))}
                className="w-full bg-white rounded-2xl border border-gold/10 py-3 px-5 text-olive text-xs"
                placeholder={t('admin:vitrine.placeholderPhotoCredit', 'Ex: Photographie par Safi Équestre')}
              />
            </div>

            {!isHero && (
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-gold/40 italic">
                  {t('admin:vitrine.fieldAspectRatio', "Format d'affichage")}
                </label>
                <select
                  value={editedSection.media?.aspectRatio || 'standard'}
                  onChange={(e) => setEditedSection(prev => ({
                    ...prev,
                    media: { ...prev.media, aspectRatio: e.target.value } as any
                  }))}
                  className="w-full bg-white rounded-2xl border border-gold/10 py-3 px-5 text-olive text-xs"
                >
                  <option value="standard">{t('admin:vitrine.spacingNormal', 'Standard')}</option>
                  <option value="square">{t('admin:vitrine.aspectSquare', 'Carré (1:1)')}</option>
                  <option value="4/5">{t('admin:vitrine.aspectPortrait45', 'Portrait (4:5)')}</option>
                  <option value="3/4">{t('admin:vitrine.aspectPortrait34', 'Portrait (3:4)')}</option>
                  <option value="16/9">{t('admin:vitrine.aspectLandscape169', 'Paysage (16:9)')}</option>
                </select>
              </div>
            )}

            {/* Ajustement à la surface (Fit) */}
            {!isHero && (
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-gold/40 italic">
                  {t('admin:vitrine.fieldMediaFit', "Ajustement à la surface (Fit)")}
                </label>
                <select
                  aria-label="Ajustement à la surface (Fit)"
                  value={editedSection.media?.fit || 'cover'}
                  onChange={(e) => setEditedSection(prev => ({
                    ...prev,
                    media: { ...prev.media, fit: e.target.value as any } as any
                  }))}
                  className="w-full bg-white rounded-2xl border border-gold/10 py-3 px-5 text-olive text-xs"
                >
                  <option value="cover">{t('admin:vitrine.fitCover', 'Remplir toute la surface (Recommandé, sans bandes)')}</option>
                  <option value="contain">{t('admin:vitrine.fitContain', 'Afficher en entier (Sans rogner, bandes possibles)')}</option>
                  <option value="smart">{t('admin:vitrine.fitSmart', 'Flou intelligent (Centré avec arrière-plan flouté)')}</option>
                </select>
              </div>
            )}

            {/* Cadrage & Alignement (Position) */}
            {!isHero && (
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black tracking-widest text-gold/40 italic">
                  {t('admin:vitrine.fieldMediaPosition', "Cadrage & Alignement (Position)")}
                </label>
                <select
                  aria-label="Cadrage & Alignement (Position)"
                  value={editedSection.media?.position || 'center'}
                  onChange={(e) => setEditedSection(prev => ({
                    ...prev,
                    media: { ...prev.media, position: e.target.value as any } as any
                  }))}
                  className="w-full bg-white rounded-2xl border border-gold/10 py-3 px-5 text-olive text-xs"
                >
                  <option value="center">{t('admin:vitrine.posCenter', 'Centré (Standard)')}</option>
                  <option value="top">{t('admin:vitrine.posTop', 'Haut (Privilégier visages / têtes)')}</option>
                  <option value="bottom">{t('admin:vitrine.posBottom', 'Bas')}</option>
                  <option value="left">{t('admin:vitrine.posLeft', 'Gauche')}</option>
                  <option value="right">{t('admin:vitrine.posRight', 'Droite')}</option>
                </select>
              </div>
            )}
          </div>
        </div>
      )}
    </MotionLazy>
  );
};

