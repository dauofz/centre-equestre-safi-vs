import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { uploadAsset } from '../../services/storageService';
import { compressImage, validateMediaFile, validateMediaUrl } from '../../lib/imageUtils';
import { Loader2, Link2, Upload, Trash2, RefreshCw, Film, Image as ImageIcon, X, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { isLocalPreviewUrl } from '../../services/showcase/sectionMediaNormalizer';

export interface MediaUploaderProps {
  onMediaChange: (media: { type: 'image' | 'video' | null; url: string | null }) => void;
  onMultipleMediaChange?: (mediaList: { type: 'image' | 'video'; url: string }[]) => void;
  initialMedia?: { type?: 'image' | 'video' | string; url?: string };
  accept?: 'image' | 'video' | 'both';
  label?: string;
  helperText?: string;
  multiple?: boolean;
  resetOnSuccess?: boolean;
}

const SAMPLE_MEDIA = {
  image: 'https://images.unsplash.com/photo-1553284965-83fd3e82fa5a?auto=format&fit=crop&w=1600&q=80',
  video: 'https://assets.mixkit.co/videos/preview/mixkit-white-horse-running-in-a-meadow-40748-large.mp4'
};

export const MediaUploader: React.FC<MediaUploaderProps> = ({ 
  onMediaChange, 
  onMultipleMediaChange,
  initialMedia,
  accept = 'both',
  label,
  helperText,
  multiple = false,
  resetOnSuccess = false,
}) => {
  const { t } = useTranslation('showcase');
  const [activeTab, setActiveTab] = useState<'upload' | 'url'>('upload');
  const [selectedType, setSelectedType] = useState<'image' | 'video'>('image');
  const [urlInput, setUrlInput] = useState('');
  
  const [media, setMedia] = useState<{ type: 'image' | 'video' | null; url: string | null }>({
    type: (initialMedia?.type as 'image' | 'video') || null,
    url: initialMedia?.url || null
  });

  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadKey, setUploadKey] = useState(Date.now());
  const prevInitialUrl = useRef(initialMedia?.url);
  const replaceFileInputRef = useRef<HTMLInputElement>(null);
  const [showUrlEdit, setShowUrlEdit] = useState(false);
  const [editUrlValue, setEditUrlValue] = useState('');
  const [previewFit, setPreviewFit] = useState<'cover' | 'contain'>('cover');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Synchronisation avec initialMedia
  useEffect(() => {
    if (initialMedia?.url && initialMedia.url !== prevInitialUrl.current) {
      const isVideo = initialMedia.type === 'video' || isVideoUrl(initialMedia.url);
      const detectedType: 'image' | 'video' = isVideo ? 'video' : 'image';
      setMedia({ type: detectedType, url: initialMedia.url });
      setSelectedType(detectedType);
      setUrlInput(initialMedia.url);
      setErrorMessage(null);
      prevInitialUrl.current = initialMedia.url;
    } else if (!initialMedia?.url && prevInitialUrl.current) {
      setMedia({ type: null, url: null });
      setUrlInput('');
      setErrorMessage(null);
      prevInitialUrl.current = undefined;
    }
  }, [initialMedia?.url, initialMedia?.type]);

  const isVideoUrl = (url: string): boolean => {
    const clean = url.split('?')[0].toLowerCase();
    return clean.endsWith('.mp4') || clean.endsWith('.webm') || clean.endsWith('.mov') || clean.endsWith('.ogg') || clean.endsWith('.ogv');
  };

  const processFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;

    setErrorMessage(null);
    setUploading(true);
    const results: { type: 'image' | 'video'; url: string }[] = [];

    try {
      for (const file of fileArray) {
        // Validation client UX (MIME, extension, taille)
        const validation = validateMediaFile(file, accept);
        if (!validation.valid) {
          setErrorMessage(validation.error || 'Fichier média non valide.');
          continue;
        }

        const isVideo = file.type.startsWith('video/') || isVideoUrl(file.name);
        const newType: 'image' | 'video' = isVideo ? 'video' : 'image';
        setSelectedType(newType);

        let finalUrl = '';
        try {
          // Tentative de téléversement distant Cloudinary
          const result = await uploadAsset(file, 'showcase', { compress: !isVideo });
          finalUrl = result.url;
        } catch (uploadErr) {
          console.warn('[MediaUploader] Téléversement distant indisponible, utilisation du fallback local:', uploadErr);
          // Fallback local fiable : conversion Data URL selon format (respect GIF / SVG / PNG alpha)
          if (isVideo) {
            finalUrl = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(reader.result as string);
              reader.onerror = reject;
              reader.readAsDataURL(file);
            });
          } else {
            finalUrl = await compressImage(file, 1200, 1200, 0.75);
          }
        }

        if (finalUrl) {
          results.push({ type: newType, url: finalUrl });
        }
      }

      if (results.length > 0) {
        if (multiple && onMultipleMediaChange) {
          onMultipleMediaChange(results);
        } else {
          for (const item of results) {
            onMediaChange(item);
          }
        }

        if (resetOnSuccess) {
          setMedia({ type: null, url: null });
          setUrlInput('');
          setShowUrlEdit(false);
        } else {
          const last = results[results.length - 1];
          setMedia(last);
          setUrlInput(last.url.startsWith('data:') ? '' : last.url);
        }
      }
    } catch (error) {
      console.error('[MediaUploader] Erreur lors du traitement du fichier:', error);
    } finally {
      setUploading(false);
      setUploadKey(Date.now());
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    await processFiles(multiple ? files : [files[0]]);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!uploading) {
      setIsDragging(true);
    }
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!uploading) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (uploading) return;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      await processFiles(multiple ? files : [files[0]]);
    }
  };

  const handleApplyUrl = () => {
    const cleanUrl = urlInput.trim();
    if (!cleanUrl) return;

    const validation = validateMediaUrl(cleanUrl);
    if (!validation.valid) {
      setErrorMessage(validation.error || "L'URL renseignée est invalide.");
      return;
    }

    setErrorMessage(null);
    const isVideo = selectedType === 'video' || isVideoUrl(cleanUrl);
    const newType: 'image' | 'video' = isVideo ? 'video' : 'image';
    const newMedia = { type: newType, url: cleanUrl };
    
    if (resetOnSuccess) {
      setMedia({ type: null, url: null });
      setUrlInput('');
      onMediaChange(newMedia);
    } else {
      setMedia(newMedia);
      setSelectedType(newType);
      onMediaChange(newMedia);
    }
  };

  const handleReplaceFileClick = () => {
    setErrorMessage(null);
    replaceFileInputRef.current?.click();
  };

  const handleEditUrlApply = () => {
    const clean = editUrlValue.trim();
    if (!clean) return;

    const validation = validateMediaUrl(clean);
    if (!validation.valid) {
      setErrorMessage(validation.error || "L'URL renseignée est invalide.");
      return;
    }

    setErrorMessage(null);
    const isVideo = selectedType === 'video' || isVideoUrl(clean);
    const newType: 'image' | 'video' = isVideo ? 'video' : 'image';
    const newMedia = { type: newType, url: clean };
    setMedia(newMedia);
    setSelectedType(newType);
    onMediaChange(newMedia);
    setShowUrlEdit(false);
  };

  const handleRemove = () => {
    setMedia({ type: null, url: null });
    setUrlInput('');
    setShowUrlEdit(false);
    setErrorMessage(null);
    onMediaChange({ type: null, url: null });
    setUploadKey(Date.now());
  };

  const handleApplySample = (sampleType: 'image' | 'video') => {
    setErrorMessage(null);
    const url = SAMPLE_MEDIA[sampleType];
    setUrlInput(url);
    setSelectedType(sampleType);
    const newMedia = { type: sampleType, url };
    setMedia(newMedia);
    onMediaChange(newMedia);
  };

  return (
    <div className="space-y-3">
      {label && (
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-black uppercase tracking-widest text-gold">{label}</label>
          {helperText && <span className="text-[9px] text-stone-400 font-medium">{helperText}</span>}
        </div>
      )}

      {/* ── Bannière d'erreur de validation UX ─────────────────────────────── */}
      {errorMessage && (
        <div className="flex items-center justify-between gap-2 p-2.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span className="font-medium text-[11px]">{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="p-1 text-rose-400 hover:text-rose-700 rounded-lg"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ── Onglets de saisie (Fichier / URL) ─────────────────────────────── */}
      {!media.url && (
        <div className="flex items-center justify-between bg-stone-100 p-1 rounded-xl">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('upload')}
              className={cn(
                "px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5",
                activeTab === 'upload' ? "bg-white text-stone-900 shadow-sm" : "text-stone-400 hover:text-stone-700"
              )}
            >
              <Upload className="w-3 h-3" />
              {t('admin:vitrine.mediaTabFile', { defaultValue: 'Téléverser un fichier' })}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('url')}
              className={cn(
                "px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5",
                activeTab === 'url' ? "bg-white text-stone-900 shadow-sm" : "text-stone-400 hover:text-stone-700"
              )}
            >
              <Link2 className="w-3 h-3" />
              {t('admin:vitrine.mediaTabUrl', { defaultValue: 'Lien direct (URL)' })}
            </button>
          </div>

          {/* Choix du type si accept='both' */}
          {accept === 'both' && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setSelectedType('image')}
                className={cn(
                  "px-2 py-1 rounded-md text-[8px] font-bold uppercase transition-all flex items-center gap-1",
                  selectedType === 'image' ? "bg-gold/20 text-gold" : "text-stone-400 hover:text-stone-600"
                )}
              >
                <ImageIcon className="w-2.5 h-2.5" />
                Image
              </button>
              <button
                type="button"
                onClick={() => setSelectedType('video')}
                className={cn(
                  "px-2 py-1 rounded-md text-[8px] font-bold uppercase transition-all flex items-center gap-1",
                  selectedType === 'video' ? "bg-gold/20 text-gold" : "text-stone-400 hover:text-stone-600"
                )}
              >
                <Film className="w-2.5 h-2.5" />
                Vidéo
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Mode 1 : Téléversement Fichier ─────────────────────────────────── */}
      {!media.url && activeTab === 'upload' && (
        <label
          onDragOver={handleDragOver}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className="block cursor-pointer"
        >
          <input
            key={uploadKey}
            type="file"
            multiple={multiple}
            accept={accept === 'image' ? 'image/*' : accept === 'video' ? 'video/*' : 'image/*,video/*'}
            onChange={handleFileSelect}
            className="hidden"
            disabled={uploading}
          />
          <div className={cn(
            "border-2 border-dashed rounded-2xl p-6 text-center transition-all duration-300",
            isDragging 
              ? "border-gold bg-gold/15 ring-4 ring-gold/25 scale-[1.01]" 
              : "border-gold/30 hover:border-gold/60 hover:bg-gold/5"
          )}>
            {uploading ? (
              <div className="flex items-center justify-center gap-2 py-2">
                <Loader2 className="w-5 h-5 animate-spin text-gold" />
                <p className="text-gold font-bold text-xs">{t('admin:vitrine.uploading', { defaultValue: 'Traitement du média en cours…' })}</p>
              </div>
            ) : isDragging ? (
              <div className="space-y-1.5 py-1">
                <div className="w-10 h-10 mx-auto rounded-xl bg-gold text-white flex items-center justify-center animate-bounce shadow-md">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-gold font-black text-xs uppercase tracking-wider">
                  Relâchez pour déposer vos fichiers !
                </p>
                <p className="text-[10px] text-stone-500">
                  {multiple ? 'Ajout de tous les fichiers déposés' : 'Remplacement automatique'}
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="w-10 h-10 mx-auto rounded-xl bg-gold/10 text-gold flex items-center justify-center">
                  <Upload className="w-5 h-5" />
                </div>
                <p className="text-stone-800 font-bold text-xs">
                  {multiple 
                    ? (accept === 'video' ? 'Cliquez ou glissez-déposez vos vidéos' : accept === 'image' ? 'Cliquez ou glissez-déposez vos photos (sélection multiple)' : 'Cliquez ou glissez-déposez vos photos/vidéos (sélection multiple)')
                    : accept === 'video' 
                      ? t('admin:vitrine.uploadVideoClick', { defaultValue: 'Cliquez ou glissez une vidéo' })
                      : accept === 'image' 
                        ? t('admin:vitrine.uploadImageClick', { defaultValue: 'Cliquez ou glissez une image' })
                        : t('admin:vitrine.uploadBothClick', { defaultValue: 'Cliquez ou glissez une photo ou vidéo' })}
                </p>
                <p className="text-[10px] text-stone-400">
                  {accept === 'video' 
                    ? 'MP4, WebM, MOV jusqu\'à 50 Mo' 
                    : accept === 'image' 
                      ? 'JPG, PNG, WebP, SVG compressé automatiquement' 
                      : 'Images (JPG, PNG, WebP) ou Vidéos (MP4, WebM)'}
                </p>
              </div>
            )}
          </div>
        </label>
      )}

      {/* ── Mode 2 : Saisie d'URL Web ─────────────────────────────────────── */}
      {!media.url && activeTab === 'url' && (
        <div className="space-y-3 bg-stone-50 border border-stone-200 rounded-2xl p-4">
          <div className="flex gap-2">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                if (isVideoUrl(e.target.value)) setSelectedType('video');
              }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleApplyUrl(); } }}
              placeholder={selectedType === 'video' ? "https://.../video.mp4" : "https://images.unsplash.com/..."}
              className="flex-1 bg-white border border-stone-200 rounded-xl px-3 py-2 text-xs text-stone-800 placeholder:text-stone-400 focus:outline-none focus:border-gold"
            />
            <button
              type="button"
              onClick={handleApplyUrl}
              disabled={!urlInput.trim()}
              className="px-4 py-2 bg-stone-900 text-white rounded-xl text-xs font-bold hover:bg-stone-800 disabled:opacity-40 transition-all"
            >
              {t('admin:vitrine.apply', { defaultValue: 'Appliquer' })}
            </button>
          </div>

          {/* Raccourcis de démonstration */}
          <div className="flex items-center gap-2 text-[9px] text-stone-500">
            <span className="font-bold uppercase tracking-wider text-stone-400">Exemples :</span>
            <button
              type="button"
              onClick={() => handleApplySample('image')}
              className="underline hover:text-gold transition-colors"
            >
              Photo Pur-Sang
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={() => handleApplySample('video')}
              className="underline hover:text-gold transition-colors"
            >
              Vidéo Galop
            </button>
          </div>
        </div>
      )}

      {/* ── Aperçu du média sélectionné ───────────────────────────────────── */}
      {media.url && (
        <div
          onDragOver={handleDragOver}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "relative rounded-2xl overflow-hidden border bg-stone-900 shadow-lg group transition-all duration-300",
            isDragging ? "border-gold ring-4 ring-gold/30 scale-[1.01]" : "border-stone-200"
          )}
        >
          {/* Overlay when dragging over existing preview to replace */}
          {isDragging && (
            <div className="absolute inset-0 z-30 bg-stone-900/90 backdrop-blur-sm flex flex-col items-center justify-center text-white p-4 animate-in fade-in duration-200 pointer-events-none">
              <Upload className="w-10 h-10 text-gold animate-bounce mb-2" />
              <p className="text-sm font-black uppercase tracking-wider text-gold">
                Déposez votre nouvelle photo ici
              </p>
              <p className="text-xs text-stone-300 mt-1">
                Elle remplacera automatiquement le média actuel
              </p>
            </div>
          )}

          {/* Badge de type, avertissement upload non finalisé et bouton mode d'ajustement */}
          <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-2 pointer-events-auto">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-stone-900/80 backdrop-blur-md border border-white/10 text-white text-[9px] font-black uppercase tracking-wider">
                {media.type === 'video' ? <Film className="w-3 h-3 text-gold" /> : <ImageIcon className="w-3 h-3 text-gold" />}
                {media.type === 'video' ? 'Vidéo' : 'Image'}
              </div>
              {isLocalPreviewUrl(media.url) && (
                <div 
                  className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500 text-stone-950 text-[9px] font-black uppercase tracking-wider shadow-md animate-pulse"
                  title="Aperçu local temporaire : ce média ne sera pas persisté dans Firestore"
                >
                  <AlertCircle className="w-3 h-3 text-stone-950" />
                  <span>Upload non finalisé</span>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setPreviewFit(p => p === 'cover' ? 'contain' : 'cover')}
              className="pointer-events-auto px-2.5 py-1 rounded-full bg-stone-900/85 hover:bg-stone-850 backdrop-blur-md border border-white/20 text-white text-[9px] font-bold tracking-wider transition-all flex items-center gap-1 shadow-md hover:border-gold/50"
              title={previewFit === 'cover' ? "Passer en affichage entier (avec bandes)" : "Passer en remplissage de surface (sans bandes)"}
            >
              {previewFit === 'cover' ? 'Surface : Remplir (cover)' : 'Surface : Entier (contain)'}
            </button>
          </div>

          {/* Zone visuelle */}
          <div className={cn("w-full bg-stone-950 flex items-center justify-center overflow-hidden", media.type === 'video' ? "aspect-video" : "aspect-[16/9] max-h-72")}>
            {media.type === 'video' ? (
              <video
                key={media.url}
                src={media.url}
                className={cn("w-full h-full", previewFit === 'cover' ? "object-cover" : "object-contain")}
                autoPlay
                muted
                loop
                controls
                playsInline
              />
            ) : (
              <img
                key={media.url}
                src={media.url}
                alt="Aperçu du média"
                className={cn("w-full h-full", previewFit === 'cover' ? "object-cover" : "object-contain")}
                onError={(e) => {
                  console.error('Erreur chargement image:', media.url);
                  e.currentTarget.src = SAMPLE_MEDIA.image;
                }}
              />
            )}
          </div>

          {/* Notice explicite si aperçu Data URL locale non finalisée */}
          {isLocalPreviewUrl(media.url) && (
            <div className="bg-amber-950/90 border-t border-amber-500/40 p-2.5 text-center flex items-center justify-center gap-2">
              <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <p className="text-[10px] text-amber-200 leading-tight">
                <strong className="text-amber-300 uppercase">Aperçu temporaire uniquement :</strong> Cette image locale ne sera jamais persistée dans Firestore. Veuillez finaliser l'upload ou utiliser une URL externe avant publication.
              </p>
            </div>
          )}

          {/* Hidden file input for replacing media */}
          <input
            ref={replaceFileInputRef}
            type="file"
            multiple={multiple}
            accept={accept === 'both' ? 'image/*,video/*' : accept === 'video' ? 'video/*' : 'image/*'}
            className="hidden"
            onChange={handleFileSelect}
          />

          {/* Tiroir d'édition d'URL si activé */}
          {showUrlEdit && (
            <div className="p-3 bg-stone-50 border-t border-stone-200 flex items-center gap-2">
              <input
                type="url"
                value={editUrlValue}
                onChange={(e) => setEditUrlValue(e.target.value)}
                placeholder="https://example.com/nouvelle-image.jpg"
                className="flex-1 bg-white border border-stone-300 rounded-lg px-2.5 py-1 text-xs text-stone-800 placeholder-stone-400 focus:outline-none focus:border-gold"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleEditUrlApply();
                  }
                }}
              />
              <button
                type="button"
                onClick={handleEditUrlApply}
                className="px-3 py-1 bg-stone-900 hover:bg-gold text-white text-[9px] font-bold uppercase tracking-wider rounded-lg transition-all"
              >
                Appliquer
              </button>
              <button
                type="button"
                onClick={() => setShowUrlEdit(false)}
                className="p-1 text-stone-400 hover:text-stone-700 rounded-lg"
                title="Fermer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Barre d'action sur le média */}
          <div className="p-3 bg-white/95 backdrop-blur-md border-t border-stone-100 flex items-center justify-between">
            <span className="text-[10px] text-stone-500 truncate max-w-[200px] font-mono">
              {uploading ? (
                <span className="flex items-center gap-1 text-gold font-bold">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Remplacement en cours...
                </span>
              ) : media.url.startsWith('data:') ? (
                'Fichier local chargé'
              ) : (
                media.url
              )}
            </span>
            
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReplaceFileClick}
                disabled={uploading}
                className="px-2.5 py-1.5 text-[9px] font-bold text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-all flex items-center gap-1 active:scale-95"
                title="Sélectionner un nouveau fichier pour remplacer"
              >
                <RefreshCw className={cn("w-3 h-3", uploading && "animate-spin")} />
                Remplacer
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditUrlValue(media.url || '');
                  setShowUrlEdit(prev => !prev);
                }}
                disabled={uploading}
                className={cn(
                  "px-2.5 py-1.5 text-[9px] font-bold rounded-lg transition-all flex items-center gap-1",
                  showUrlEdit ? "bg-gold/15 text-gold border border-gold/30" : "text-stone-500 hover:text-stone-800 hover:bg-stone-100"
                )}
                title="Modifier l'adresse URL du média"
              >
                <Link2 className="w-3 h-3" />
                URL
              </button>
              <button
                type="button"
                onClick={handleRemove}
                disabled={uploading}
                className="px-2.5 py-1.5 text-[9px] font-bold text-rose-600 hover:bg-rose-50 rounded-lg transition-all flex items-center gap-1 active:scale-95"
                title="Supprimer définitivement ce média"
              >
                <Trash2 className="w-3 h-3" />
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
