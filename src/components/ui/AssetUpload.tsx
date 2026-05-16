import React from 'react';
import { Upload, X, FileVideo, Image as ImageIcon, Loader2, Scissors } from 'lucide-react';
import { cn } from '../../lib/utils';
import { compressImage } from '../../lib/imageUtils';

interface AssetUploadProps {
  onUpload: (url: string) => void;
  value?: string;
  type?: 'image' | 'video' | 'any';
  label?: string;
  className?: string;
  helperText?: string;
  maxSizeMB?: number;
  aspectRatio?: string;
}

import { useNotifications } from '../../context/NotificationContext';
import { VideoTrimmer } from './VideoTrimmer';
import { uploadAsset } from '../../services/storageService';

export function AssetUpload({ 
  onUpload, 
  value, 
  type = 'any', 
  label, 
  className,
  helperText,
  maxSizeMB = 0.5,
  aspectRatio = "aspect-video"
}: AssetUploadProps) {
  const { showAlert } = useNotifications();
  const [isHovering, setIsHovering] = React.useState(false);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [pendingVideo, setPendingVideo] = React.useState<File | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const processFile = async (file: File) => {
    setIsProcessing(true);
    try {
      // 1. Handle Videos
      if (file.type.startsWith('video/')) {
        if (file.size > maxSizeMB * 1024 * 1024) {
          setPendingVideo(file);
          showAlert({
            title: 'Format Volumineux',
            message: `Ce fichier fait ${(file.size / (1024 * 1024)).toFixed(2)} Mo. Par sécurité, nous allons ouvrir l'outil de découpage (max ${maxSizeMB} Mo).`,
            type: 'warning'
          });
          setIsProcessing(false);
          return;
        }

        const path = `assets/videos/${Date.now()}_${file.name}`;
        const { url } = await uploadAsset(file, path);
        onUpload(url);
        return;
      }

      // 2. Handle Images
      if (file.type.startsWith('image/')) {
        const path = `assets/images/${Date.now()}_${file.name}`;
        const { url } = await uploadAsset(file, path, { compress: true, generateThumbnail: true });
        onUpload(url);
        return;
      }

      showAlert({ title: 'Type non supporté', message: 'Veuillez utiliser un fichier image ou vidéo standard.', type: 'warning' });
    } catch (error: any) {
      console.error('Upload error:', error);
      let message = 'Échec de l\'envoi vers le serveur.';
      
      if (error.message.includes('PRESET_NOT_FOUND')) {
        message = "Le Preset Cloudinary est manquant. Veuillez créer un 'Upload Preset' nommé 'centre-equestre-safi' (Non signé/Unsigned) dans votre compte Cloudinary.";
      } else if (error.message.includes('PERMISSION_REFUSED')) {
        message = 'Accès refusé : Vérifiez vos règles de sécurité.';
      } else if (error.message.includes('CONFIG_REQUIRED') || error.message.includes('Clé API')) {
        message = 'Configuration requise : Veuillez vérifier la configuration Cloudinary dans les paramètres.';
      } else if (error.message.includes('TIMEOUT')) {
        message = 'Temps d\'attente dépassé. Votre connexion est peut-être trop lente.';
      } else if (error.message.includes('AUTH_REQUIRED')) {
        message = 'Vous devez être connecté pour envoyer des fichiers.';
      } else if (error.message.includes('UNKNOWN_ERROR')) {
        message = 'Erreur serveur Firebase Storage. Réessayez dans un instant.';
      }
      
      showAlert({ 
        title: 'Erreur d\'envoi', 
        message, 
        type: 'error' 
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTrimmed = async (blob: Blob) => {
    setPendingVideo(null);
    setRetrimUrl(null);
    setIsProcessing(true);
    try {
      const path = `assets/videos/${Date.now()}_trimmed.mp4`;
      const { url } = await uploadAsset(blob, path);
      onUpload(url);
    } catch (error: any) {
      console.error('Trim upload error:', error);
      showAlert({ 
        title: 'Erreur', 
        message: error.message || 'Échec de l\'envoi de la vidéo découpée', 
        type: 'error' 
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsHovering(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsHovering(true);
  };

  const handleDragLeave = () => {
    setIsHovering(false);
  };

  const isVideo = value?.startsWith('data:video/') || value?.includes('.mp4');
  const [retrimUrl, setRetrimUrl] = React.useState<string | null>(null);

  return (
    <div className={cn("space-y-2", className)}>
      {label && <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 ml-2">{label}</label>}
      
      <div 
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          "relative group cursor-pointer border-2 border-dashed rounded-[32px] transition-all overflow-hidden bg-white/50 flex items-center justify-center",
          aspectRatio,
          value ? "p-0 border-none" : "p-4",
          isHovering ? "border-gold bg-gold/5 scale-[1.01]" : "border-olive/10 hover:border-gold hover:bg-gold/5"
        )}
      >
        <input 
          type="file" 
          ref={fileInputRef}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) processFile(file);
          }}
          className="hidden" 
          accept={type === 'image' ? 'image/*' : type === 'video' ? 'video/*' : 'image/*,video/*'}
        />

        {value ? (
          <div className="absolute inset-0 w-full h-full">
            {isVideo ? (
               <div className="w-full h-full bg-stone-900">
                 <video 
                   src={value} 
                   className="w-full h-full object-cover"
                   muted 
                   loop 
                   autoPlay 
                   playsInline
                 />
                 <div className="absolute bottom-4 left-4 flex items-center gap-2">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-sm" />
                    <p className="text-[9px] font-black uppercase tracking-widest text-white/60">Aperçu Vidéo</p>
                 </div>
               </div>
            ) : (
              value ? (
                <div className="w-full h-full bg-stone-50 flex items-center justify-center">
                  <img 
                    src={value} 
                    className="max-w-full max-h-full object-contain" 
                    alt="Upload preview"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ) : null
            )}
            
            <div className="absolute inset-0 bg-stone-950/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center gap-3 backdrop-blur-[2px]">
               <div className="flex gap-3">
                 <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="bg-white rounded-2xl p-3 shadow-xl hover:scale-110 transition-transform text-olive"
                  title="Changer le fichier"
                 >
                   <Upload className="w-5 h-5" />
                 </button>
                 
                 {/* Re-trim Button */}
                 {isVideo && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setRetrimUrl(value);
                      }}
                      className="bg-gold rounded-2xl p-3 shadow-xl text-white hover:scale-110 transition-transform"
                      title="Éditer le morceau"
                    >
                      <Scissors className="w-5 h-5" />
                    </button>
                 )}

                 <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpload('');
                  }}
                  className="bg-rose-500 rounded-2xl p-3 shadow-xl text-white hover:scale-110 transition-transform"
                  title="Supprimer"
                 >
                   <X className="w-5 h-5" />
                 </button>
               </div>
               
               {isVideo && (
                 <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Éditer ou Changer</span>
               )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 text-center">
            {isProcessing ? (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="w-10 h-10 text-gold animate-spin" />
                <p className="text-[9px] font-black uppercase tracking-widest text-gold">Traitement...</p>
              </div>
            ) : (
              <>
                <div className="w-16 h-16 rounded-[40%] bg-gold/10 flex items-center justify-center text-gold group-hover:scale-110 transition-transform duration-500">
                  {type === 'video' ? <FileVideo className="w-7 h-7" /> : <Upload className="w-7 h-7" />}
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-black text-olive">Cliquez ou déposez</p>
                  <p className="text-[9px] font-medium text-olive/40 uppercase tracking-tight">Format {type === 'image' ? 'photo' : type === 'video' ? 'vidéo' : 'photo ou vidéo'} accepté</p>
                </div>
              </>
            )}
          </div>
        )}
      </div>
      {helperText && <p className="text-[9px] text-olive/30 italic ml-4">{helperText}</p>}

      {(pendingVideo || retrimUrl) && (
        <VideoTrimmer 
          file={pendingVideo || retrimUrl!}
          onTrim={handleTrimmed}
          onCancel={() => {
            setPendingVideo(null);
            setRetrimUrl(null);
          }}
        />
      )}
    </div>
  );
}
