import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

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
    type: initialMedia ? initialMedia.type : null,
    url: initialMedia ? initialMedia.url : null
  });
  const [uploadKey, setUploadKey] = useState(Date.now());

  useEffect(() => {
    if (initialMedia && (initialMedia.url !== media.url)) {
        setMedia(initialMedia as any);
    } else if (!initialMedia?.url && media.url) {
        setMedia({ type: null, url: null });
    }
  }, [initialMedia?.url, initialMedia?.type]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideo = file.type.startsWith('video/');
    const newType: 'image' | 'video' = isVideo ? 'video' : 'image';
    
    if (media.url?.startsWith('blob:')) {
      URL.revokeObjectURL(media.url);
    }
    
    const blobUrl = URL.createObjectURL(file);
    const newMedia = { type: newType, url: blobUrl };
    setMedia(newMedia);
    onMediaChange(newMedia);
    setUploadKey(Date.now());
  };

  const handleRemove = () => {
    if (media.url?.startsWith('blob:')) {
      URL.revokeObjectURL(media.url);
    }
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
          />
          <div className="border-2 border-dashed border-gold/30 rounded-lg p-8 text-center hover:border-gold/50 transition-colors">
            <p className="text-gold font-medium">{t('mediaUploadClick')}</p>
            <p className="text-sm text-stone-400 mt-1">
              {accept === 'video' ? t('mediaVideoFormat') : accept === 'image' ? t('mediaImageFormat') : t('mediaBothFormat')}
            </p>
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
            className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition-colors shadow-sm z-10"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>
      )}
    </div>
  );
};
