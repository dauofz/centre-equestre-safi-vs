import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'motion/react';
import { Plus, Camera, Share2, Video, Globe, FileImage } from 'lucide-react';
import { Button } from '../ui/Button';
import { cn } from '../../lib/utils';

interface NewsModuleProps {
  newsDraft: any;
  setNewsDraft: (v: any) => void;
  onPublishNews: () => void;
  isSuccess?: boolean;
}

export const NewsModule: React.FC<NewsModuleProps> = ({
  newsDraft,
  setNewsDraft,
  onPublishNews,
  isSuccess = false
}) => {
  const { t } = useTranslation();

  const getYoutubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  return (
    <motion.div 
      key="comm"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/40 backdrop-blur-xl border border-white/20 p-8 rounded-[40px] shadow-sm"
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h4 className="text-3xl font-serif italic text-olive">{t('newsLabel')}</h4>
          <p className="text-[10px] text-olive/40 uppercase tracking-widest font-black">{t('pushToVitrine')}</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          {isSuccess && (
            <motion.span 
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-[10px] font-black uppercase tracking-widest text-green-600 italic"
            >
              {t('publishedSuccessfully')}
            </motion.span>
          )}
          <Button 
            onClick={onPublishNews} 
            className={cn(
              "px-8 py-6 transition-all duration-500 w-full md:w-auto",
              isSuccess ? "bg-green-600 shadow-green-500/20" : ""
            )}
          >
            {isSuccess ? (
              <span className="flex items-center gap-2">✓ {t('publishedSuccessfully')}</span>
            ) : (
              <><Plus className="w-4 h-4 mr-2" /> {t('publishNews')}</>
            )}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left Column: Content */}
        <div className="space-y-8">
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('newsTitle')}</label>
            <input 
              value={newsDraft.title}
              onChange={(e) => setNewsDraft({...newsDraft, title: e.target.value})}
              className="w-full bg-white rounded-2xl border-white/50 py-4 px-6 text-olive font-bold text-lg shadow-inner-sm focus:ring-2 focus:ring-gold/20 outline-none transition-all" 
              placeholder={t('newsTitle') || 'Titre de l\'actualité...'} 
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('newsContent')}</label>
            <textarea 
              value={newsDraft.content}
              onChange={(e) => setNewsDraft({...newsDraft, content: e.target.value})}
              className="w-full bg-white rounded-3xl border-white/50 py-4 px-6 text-olive text-sm min-h-[200px] shadow-inner-sm focus:ring-2 focus:ring-gold/20 outline-none transition-all resize-none" 
              placeholder={t('newsContent') || 'Rédigez ici le contenu de l\'actualité...'} 
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic flex items-center gap-2">
              <Share2 className="w-3 h-3" />
              {t('socialLink')}
            </label>
            <input 
              value={newsDraft.socialLink || ''}
              onChange={(e) => setNewsDraft({...newsDraft, socialLink: e.target.value})}
              className="w-full bg-white rounded-2xl border-white/50 py-4 px-6 text-olive font-bold text-sm shadow-inner-sm focus:ring-2 focus:ring-gold/20 outline-none transition-all" 
              placeholder="https://facebook.com/..." 
            />
            <p className="text-[9px] text-olive/30 italic">{t('socialLinkHint')}</p>
          </div>
        </div>

        {/* Right Column: Media & Visibility */}
        <div className="space-y-8">
          {/* Media Selection */}
          <div className="space-y-4">
            <label className="text-[10px] uppercase font-black tracking-widest text-olive/40 italic">{t('newsMediaLabel')}</label>
            
            <div className="flex p-1 bg-olive/5 rounded-2xl gap-1">
              {[
                { id: 'image', icon: FileImage, label: t('admin:image') },
                { id: 'video', icon: Video, label: t('admin:uploadVideo') },
                { id: 'external_video', icon: Globe, label: t('admin:videoLink') }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setNewsDraft({...newsDraft, mediaType: tab.id as any})}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                    newsDraft.mediaType === tab.id 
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
              {newsDraft.mediaType === 'external_video' ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 gap-4">
                  <input 
                    value={newsDraft.videoUrl || ''}
                    onChange={(e) => setNewsDraft({...newsDraft, videoUrl: e.target.value})}
                    className="w-full bg-white rounded-xl py-3 px-4 text-xs font-bold text-olive border-none shadow-sm outline-none ring-2 ring-gold/10 focus:ring-gold/30"
                    placeholder={t('videoUrlPlaceholder') || 'https://www.youtube.com/watch?v=...'}
                  />
                  {newsDraft.videoUrl && getYoutubeId(newsDraft.videoUrl) ? (
                    <div className="w-full h-full mt-4 rounded-2xl overflow-hidden bg-black">
                      <iframe 
                        className="w-full h-full"
                        src={`https://www.youtube.com/embed/${getYoutubeId(newsDraft.videoUrl)}`}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      ></iframe>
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
                  {(newsDraft.mediaType === 'video' && newsDraft.video) ? (
                    <video 
                      key={newsDraft.video}
                      src={newsDraft.video} 
                      className="w-full h-full object-cover" 
                      controls 
                      playsInline
                    />
                  ) : (newsDraft.mediaType === 'image' && newsDraft.image) ? (
                    <img src={newsDraft.image} alt={t('admin:illustration')} className="w-full h-full object-cover" />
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
                          setNewsDraft({...newsDraft, video: blobUrl, image: undefined, mediaType: 'video'});
                        } else {
                          setNewsDraft({...newsDraft, image: blobUrl, video: undefined, mediaType: 'image'});
                        }
                      }
                    }}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Visibility Controls */}
          <div className="p-8 rounded-[40px] bg-olive/5 border border-olive/10 shadow-inner-sm">
            <h5 className="text-[10px] uppercase font-black tracking-widest text-olive/40 mb-6">{t('visibilitySettings')}</h5>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <label className="flex flex-col items-center text-center gap-3 cursor-pointer group">
                <input 
                  type="checkbox" 
                  checked={newsDraft.showOnHome}
                  onChange={(e) => setNewsDraft({...newsDraft, showOnHome: e.target.checked})}
                  className="w-8 h-8 rounded-xl border-olive/10 text-gold focus:ring-gold transition-all" 
                />
                <span className="text-[10px] font-black uppercase tracking-wider text-olive group-hover:text-gold transition-colors leading-tight">
                  {t('showOnVitrine')}
                </span>
              </label>
              <label className="flex flex-col items-center text-center gap-3 cursor-pointer group">
                <input 
                  type="checkbox" 
                  checked={newsDraft.sendPush}
                  onChange={(e) => setNewsDraft({...newsDraft, sendPush: e.target.checked})}
                  className="w-8 h-8 rounded-xl border-olive/10 text-gold focus:ring-gold transition-all" 
                />
                <span className="text-[10px] font-black uppercase tracking-wider text-olive group-hover:text-gold transition-colors leading-tight">
                  {t('sendPushNotification')}
                </span>
              </label>
              <label className="flex flex-col items-center text-center gap-3 cursor-pointer group">
                <input 
                  type="checkbox" 
                  checked={newsDraft.pinned}
                  onChange={(e) => setNewsDraft({...newsDraft, pinned: e.target.checked})}
                  className="w-8 h-8 rounded-xl border-olive/10 text-gold focus:ring-gold transition-all" 
                />
                <span className="text-[10px] font-black uppercase tracking-wider text-olive group-hover:text-gold transition-colors leading-tight">
                  {t('pinToTop')}
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
