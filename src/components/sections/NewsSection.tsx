import React, { useState } from 'react';
import { ActiveSection } from '../../types/showcase';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/utils';
import { useData } from '../../context/DataContext';
import { Calendar, User, ArrowRight, Pin, X, Play, FileText, Newspaper } from 'lucide-react';
import { Button } from '../ui/Button';

const formatDate = (dateValue: any, locale: string) => {
  if (!dateValue) return '';
  let d: Date;
  if (typeof dateValue.toDate === 'function') {
    d = dateValue.toDate();
  } else if (dateValue instanceof Date) {
    d = dateValue;
  } else if (dateValue.seconds) {
    d = new Date(dateValue.seconds * 1000);
  } else {
    d = new Date(dateValue);
  }
  
  if (isNaN(d.getTime())) return '';
  
  return d.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

const getDefaultNews = (t: any) => [
  {
    id: 'default-1',
    title: t('news1Title') || 'Concours Régional 2024',
    content: t('news1Desc') || 'Rejoignez-nous pour une journée de compétition intense avec nos cavaliers et chevaux d\'exception.',
    pinned: true,
    authorName: 'Direction',
    createdAt: new Date(),
    image: ''
  },
  {
    id: 'default-2',
    title: t('common.news2Title') || 'Stage de Perfectionnement CSO',
    content: t('common.news2Desc') || 'Venez améliorer vos compétences durant les vacances scolaires avec notre entraîneur invité de renom.',
    pinned: false,
    authorName: 'Direction',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    image: ''
  }
];

const NewsSection: React.FC<{ section: ActiveSection; isPreview?: boolean }> = ({ section, isPreview }) => {
  const { content, effects, layout } = section;
  const { t, i18n } = useTranslation();
  const prefersReducedMotion = useReducedMotion();
  const { news } = useData();
  const [selectedArticle, setSelectedArticle] = useState<any | null>(null);

  const isRTL = i18n.language === 'ar';

  // 1. Priorité absolue aux éléments configurés dans l'éditeur de vitrine
  const configuredItems = (content.items && content.items.length > 0)
    ? content.items.map((item: any, idx: number) => ({
        id: item.id || `news-item-${idx}`,
        title: typeof item.title === 'string' ? item.title : item.title?.[i18n.language] || item.title?.fr || '',
        content: typeof item.description === 'string' ? item.description : item.description?.[i18n.language] || item.description?.fr || '',
        pinned: !!item.isHighlighted || !!item.pinned,
        authorName: item.authorName || item.author || 'Direction',
        createdAt: item.createdAt || new Date(),
        image: item.imageUrl || item.image || undefined,
        video: item.video || (item.type === 'video' ? item.imageUrl : undefined),
      }))
    : null;

  // 2. Si aucun élément n'est configuré dans la vitrine, utiliser les actualités Firestore du module News
  const displayNews = configuredItems || (news && news.length > 0 ? news : getDefaultNews(t));

  const sortedNews = [...displayNews].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    
    const dateA = a.createdAt?.seconds 
      ? new Date(a.createdAt.seconds * 1000) 
      : a.createdAt?.toDate 
        ? a.createdAt.toDate() 
        : new Date(a.createdAt || 0);
        
    const dateB = b.createdAt?.seconds 
      ? new Date(b.createdAt.seconds * 1000) 
      : b.createdAt?.toDate 
        ? b.createdAt.toDate() 
        : new Date(b.createdAt || 0);
        
    return dateB.getTime() - dateA.getTime();
  });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: (effects.staggerDelay || 100) / 1000,
        delayChildren: 0.2
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        duration: (effects.duration || 600) / 1000,
        ease: 'easeOut' as const
      }
    }
  };

  return (
    <section 
      id={section.anchorId || section.id}
      className={cn(
        "py-24 relative overflow-hidden transition-colors duration-500",
        layout.bgType === 'dark' ? "bg-stone-900 border-t border-stone-800" : 
        layout.bgType === 'gradient' ? "bg-gradient-to-b from-stone-50 via-white to-stone-50" : "bg-stone-50"
      )}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className={cn(
        "container mx-auto px-6 relative z-10",
        layout.containerWidth === 'narrow' ? "max-w-4xl" : 
        layout.containerWidth === 'wide' ? "max-w-7xl" : 
        layout.containerWidth === 'full' ? "max-w-none px-4" : "max-w-6xl"
      )}>
        {/* Header Section */}
        {(content.title || content.subtitle || content.badge) && (
          <div className={cn(
            "mb-16 space-y-4",
            layout.alignment === 'left' ? "text-start" : 
            layout.alignment === 'right' ? "text-end" : "text-center"
          )}>
            {content.badge && (
              <span className="inline-block px-4 py-1.5 bg-gold/10 border border-gold/20 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-gold">
                {content.badge}
              </span>
            )}
            {content.title && (
              <h2 className={cn(
                "text-4xl md:text-5xl lg:text-6xl font-serif italic leading-tight",
                layout.bgType === 'dark' ? "text-white" : "text-olive"
              )}>
                {content.title}
              </h2>
            )}
            {content.subtitle && (
              <p className={cn(
                "text-sm md:text-base max-w-2xl leading-relaxed",
                layout.alignment === 'left' ? "text-start" : layout.alignment === 'right' ? "text-end" : "mx-auto text-center",
                layout.bgType === 'dark' ? "text-stone-400" : "text-stone-600"
              )}>
                {content.subtitle}
              </p>
            )}
          </div>
        )}

        {/* Content List/Grid */}
        {sortedNews.length === 0 ? (
          <div className="text-center py-16 bg-stone-100/50 dark:bg-stone-800/40 rounded-[32px] border border-stone-200/50 dark:border-stone-700/50">
            <Newspaper className="w-12 h-12 text-stone-400 mx-auto mb-4" />
            <p className="text-sm text-stone-500">{t('common.noNews', 'Aucune actualité disponible pour le moment.')}</p>
          </div>
        ) : (
          <motion.div 
            variants={containerVariants}
            initial={isPreview ? "visible" : "hidden"}
            whileInView={isPreview ? undefined : "visible"}
            viewport={{ once: true, margin: "-10%" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {sortedNews.map((item, index) => {
              const hasMedia = item.image || item.video;
              return (
                <motion.article
                  key={item.id}
                  variants={cardVariants}
                  whileHover={(!prefersReducedMotion && effects.hoverEffect === 'lift') ? { y: -8 } : 
                              (!prefersReducedMotion && effects.hoverEffect === 'scale') ? { scale: 1.02 } : {}}
                  className={cn(
                    "flex flex-col h-full rounded-[24px] overflow-hidden border transition-all duration-300",
                    layout.bgType === 'dark' 
                      ? "bg-stone-800/60 border-stone-700/50 text-white hover:border-gold/30 hover:bg-stone-800/80" 
                      : "bg-white border-stone-200/60 text-stone-900 shadow-sm hover:shadow-xl hover:border-gold/20"
                  )}
                >
                  {/* Media Cover */}
                  {hasMedia && (
                    <div className="relative aspect-[16/10] bg-stone-900 overflow-hidden group">
                      {item.image && (
                        <img 
                          src={item.image} 
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      )}
                      
                      {item.video && !item.image && (
                        <div className="w-full h-full flex items-center justify-center bg-stone-950">
                          <Play className="w-10 h-10 text-gold opacity-80 group-hover:opacity-100 group-hover:scale-110 transition-all duration-300" />
                        </div>
                      )}

                      {/* Floating badging */}
                      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
                        {item.pinned && (
                          <span className="flex items-center gap-1.5 px-3 py-1 bg-gold text-olive text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg">
                            <Pin className="w-2.5 h-2.5 rotate-45" />
                            {t('common.important', 'IMPORTANT')}
                          </span>
                        )}
                        {item.video && item.image && (
                          <span className="p-1.5 bg-stone-900/80 backdrop-blur-md rounded-full text-white inline-block">
                            <Play className="w-3 h-3 fill-current" />
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Body Contents */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Meta information */}
                      <div className={cn(
                        "flex items-center gap-4 text-[11px] mb-4 font-mono uppercase tracking-wider",
                        layout.bgType === 'dark' ? "text-stone-400" : "text-stone-500"
                      )}>
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDate(item.createdAt, i18n.language)}
                        </span>
                        
                        {item.authorName && (
                          <span className="flex items-center gap-1.5">
                            <User className="w-3.5 h-3.5" />
                            {item.authorName}
                          </span>
                        )}
                      </div>

                      {/* Header Title */}
                      <h3 className={cn(
                        "text-xl font-serif italic mb-3 leading-snug",
                        layout.bgType === 'dark' ? "text-white group-hover:text-gold" : "text-olive group-hover:text-gold-dark"
                      )}>
                        {item.title}
                      </h3>

                      {/* Description clip */}
                      <p className={cn(
                        "text-xs leading-relaxed mb-6 line-clamp-3",
                        layout.bgType === 'dark' ? "text-stone-300" : "text-stone-600"
                      )}>
                        {item.content}
                      </p>
                    </div>

                    {/* Action Button */}
                    <div className="pt-4 border-t border-stone-100 dark:border-stone-700/50">
                      <button
                        onClick={() => setSelectedArticle(item)}
                        className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-gold hover:text-gold-dark transition-colors"
                      >
                        {t('common.readMore', 'Lire l\'annonce')}
                        <ArrowRight className="w-4 h-4 transition-transform hover:translate-x-1" />
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        )}
      </div>

      {/* Detailed view Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedArticle(null)}
              className="absolute inset-0 bg-stone-950/80 backdrop-blur-md"
            />

            {/* Modal Box */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: 'spring', duration: 0.5 }}
              className="relative w-full max-w-2xl overflow-hidden rounded-[32px] bg-white text-stone-900 shadow-2xl z-10 max-h-[85vh] flex flex-col"
            >
              <button 
                onClick={() => setSelectedArticle(null)}
                className="absolute top-6 right-6 p-2 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors z-20"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Media element on top of article modal */}
              {selectedArticle.image && (
                <div className="relative h-60 w-full flex-shrink-0">
                  <img 
                    src={selectedArticle.image} 
                    alt={selectedArticle.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  {selectedArticle.pinned && (
                    <span className="absolute top-6 left-6 flex items-center gap-1.5 px-3 py-1 bg-gold text-olive text-[9px] font-black uppercase tracking-widest rounded-full shadow-lg">
                      <Pin className="w-2.5 h-2.5 rotate-45" />
                      {t('common.important', 'IMPORTANT')}
                    </span>
                  )}
                </div>
              )}

              {/* Text elements */}
              <div className="p-8 overflow-y-auto flex-1">
                {/* Meta details */}
                <div className="flex items-center gap-4 text-[10px] font-mono tracking-wider text-stone-500 uppercase mb-4">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(selectedArticle.createdAt, i18n.language)}
                  </span>
                  {selectedArticle.authorName && (
                    <span className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" />
                      {selectedArticle.authorName}
                    </span>
                  )}
                </div>

                <h3 className="text-2xl md:text-3xl font-serif italic text-olive mb-6">
                  {selectedArticle.title}
                </h3>

                <div className="text-sm text-stone-600 leading-relaxed whitespace-pre-wrap space-y-4">
                  {selectedArticle.content}
                </div>

                {selectedArticle.video && (
                  <div className="mt-8 rounded-2xl overflow-hidden shadow-lg border border-stone-100 bg-stone-950 aspect-video flex flex-col items-center justify-center p-6 text-center">
                    <Play className="w-12 h-12 text-gold opacity-90 animate-pulse mb-3" />
                    <p className="text-xs text-white/70">{t('admin:media.videoLoaded', 'Contenu vidéo disponible')}</p>
                    <a 
                      href={selectedArticle.video} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="mt-4 px-6 py-2 border border-gold/40 text-gold rounded-full hover:bg-gold hover:text-olive transition-all text-xs font-black uppercase tracking-widest"
                    >
                      {t('admin:media.watchVideo', 'Visionner')}
                    </a>
                  </div>
                )}
              </div>

              {/* Close footer elements in modal */}
              <div className="p-6 bg-stone-50 border-t border-stone-100 flex justify-end flex-shrink-0">
                <Button 
                  onClick={() => setSelectedArticle(null)}
                  className="bg-stone-900 text-white hover:bg-gold hover:text-olive rounded-full text-xs font-black tracking-widest uppercase px-6"
                >
                  {t('common.close', 'Fermer')}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default NewsSection;
