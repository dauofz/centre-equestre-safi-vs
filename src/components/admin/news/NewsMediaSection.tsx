import React from 'react';
import { useTranslation } from 'react-i18next';
import { Camera, Video, Globe, FileImage } from 'lucide-react';
import { cn } from '../../../lib/utils';

interface NewsMediaSectionProps {
  draft: any;
  onChange: (draft: any) => void;
}

const getYoutubeId = (url: string) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

export const NewsMediaSection: React.FC<NewsMediaSectionProps> = ({ draft, onChange }) => {
  const { t } = useTranslation();

  const mediaTabs = [
    { id: 'image', icon: FileImage, label: t('admin:image') },
    { id: 'video', icon: Video, label: t('admin:uploadVideo') },
    { id: 'external_video', icon: Globe, label: t('admin:videoLink') },
  ];

  return (
    <div className="space-y-4">
      <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('newsMediaLabel')}</label>

      <div className="flex p-1 bg-olive/5 rounded-2xl gap-1">
        {mediaTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onChange({...draft, mediaType: tab.id as any})}
            className={cn(
              "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
              draft.mediaType === tab.id 
                ? "bg-white text-olive shadow-sm" 
                : "text-olive/40 hover:text-olive hover:bg-white/50"
            )}
          >
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="relative group aspect-video rounded-[40px] bg-olive/5 border-2 border-dashed border-olive/20 overflow-hidden transition-all hover:border-gold">
        {draft.mediaType === 'external_video' ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 gap-4">
            <input 
              value={draft.videoUrl || ''}
              onChange={(e) => onChange({...draft, videoUrl: e.target.value})}
              className="w-full bg-white rounded-xl py-3 px-4 text-xs font-bold text-olive border-none shadow-sm outline-none ring-2 ring-gold/10 focus:ring-gold/30"
              placeholder={t('videoUrlPlaceholder') || 'https://www.youtube.com/watch?v=...'}
            />
            {draft.videoUrl && getYoutubeId(draft.videoUrl) ? (
              <div className="w-full h-full mt-4 rounded-2xl overflow-hidden bg-black">
                <iframe 
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${getYoutubeId(draft.videoUrl)}`}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="flex flex-col items-center text-olive/30 italic">
                <Globe className="w-8 h-8 mb-2" />
                <p className="text-[10px]">{t('admin:videoPreview')}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="w-full h-full relative">
            {(draft.mediaType === 'video' && draft.video) ? (
              <video 
                key={draft.video}
                src={draft.video} 
                className="w-full h-full object-cover" 
                controls 
                playsInline
              />
            ) : (draft.mediaType === 'image' && draft.image) ? (
              <img src={draft.image} alt={t('admin:illustration')} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-4">
                <Camera className="w-8 h-8 text-olive/20 group-hover:text-gold transition-colors" />
                <span className="text-[10px] uppercase font-black tracking-widest text-olive/20 group-hover:text-gold">{t('addMedia')}</span>
              </div>
            )}
            <input 
              type="file" 
              accept="image/*,video/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const blobUrl = URL.createObjectURL(file);
                  const isVideo = file.type.startsWith('video/');
                  if (isVideo) {
                    onChange({...draft, video: blobUrl, image: undefined, mediaType: 'video'});
                  } else {
                    onChange({...draft, image: blobUrl, video: undefined, mediaType: 'image'});
                  }
                }
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
          </div>
        )}
      </div>
    </div>
  );
};
