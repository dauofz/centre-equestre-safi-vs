import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { uploadAsset } from '@/services/storageService';
import { Loader2 } from 'lucide-react';

interface MediaUploaderProps {
  onMediaChange: (media: { type: 'image' | 'video' | null; url: string | null }) => void;
  initialMedia?: { type: 'image' | 'video'; url: string };
  accept?: 'image' | 'video' | 'both';
}

export const MediaUploader: React.FC<MediaUploaderProps> = ({ 
  onMediaChange, 
  initialMedia,
  accept = 'both' 
}) => {
  const { t } = useTranslation();
  const [media, setMedia] = useState<{ type: 'image' | 'video' | null; url: string | null }>({
    type: initialMedia?.type || null,
    url: initialMedia?.url || null
  });
  const [uploading, setUploading] = useState(false);
  const [uploadKey, setUploadKey] = useState(Date.now());
  const prevInitialUrl = useRef(initialMedia?.url);

  // Sync with initialMedia when it changes (e.g. section loaded from Firestore)
  useEffect(() => {
    if (initialMedia?.url && initialMedia.url !== prevInitialUrl.current) {
      setMedia({ type: initialMedia.type, url: initialMedia.url });
      prevInitialUrl.current = initialMedia.url;
    } else if (!initialMedia?.url && prevInitialUrl.current) {
      setMedia({ type: null, url: null });
      prevInitialUrl.current = undefined;
    }
  }, [initialMedia?.url, initialMedia?.type]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const isVideo = file.type.startsWith('video/');
      const newType: 'image' | 'video' = isVideo ? 'video' : 'image';
      
      const result = await uploadAsset(file, 'showcase', { compress: true });
      
      const newMedia = { type: newType, url: result.url };
      setMedia(newMedia);
      onMediaChange(newMedia);
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
      setUploadKey(Date.now());
    }
  };

  const handleRemove = () => {
    setMedia({ type: null, url: null });
    onMediaChange({ type: null, url: null });
    setUploadKey(Date.now());
  };

  return (
    <div className="space-y-4">
      {!media.url ? (
        <label className="block cursor-pointer">
          <input
            key={uploadKey}
            type="file"
            accept={accept === 'image' ? 'image/*' : accept === 'video' ? 'video/*' : 'image/*,video/*'}
            onChange={handleFileSelect}
            className="hidden"
            disabled={uploading}
          />
          <div className="border-2 border-dashed border-gold/30 rounded-lg p-8 text-center hover:border-gold/50 transition-colors">
            {uploading ? (
              <div className="flex items-center justify-center gap-2">
                <Loader2 className="w-5 h-5 animate-spin text-gold" />
                <p className="text-gold font-medium">{t('mediaUploading')}</p>
              </div>
            ) : (
              <>
                <p className="text-gold font-medium">{t('mediaUploadClick')}</p>
                <p className="text-sm text-stone-400 mt-1">
                  {accept === 'video' ? t('mediaVideoFormat') : accept === 'image' ? t('mediaImageFormat') : t('mediaBothFormat')}
                </p>
              </>
            )}
          </div>
        </label>
      ) : (
        <div className="relative w-full">
          <div className={`w-full rounded-lg overflow-hidden bg-stone-100 ${media.type === 'video' ? 'aspect-video' : 'aspect-square'}`}>
            {media.type === 'video' ? (
              <video
                key={media.url}
                src={media.url}
                className="w-full h-full object-contain"
                autoPlay
                muted
                loop
                playsInline
              />
            ) : (
              <img
                key={media.url}
                src={media.url}
                alt={t('mediaPreview')}
                className="w-full h-full object-contain"
              />
            )}
          </div>
          
          <button
            type="button"
            onClick={handleRemove}
            disabled={uploading}
            className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors shadow-sm z-10 disabled:opacity-50"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>
      )}
    </div>
  );
};
