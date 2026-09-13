import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../../../lib/utils';
import { SectionType } from '../../../../types/showcase';

interface SectionTypeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (type: SectionType) => void;
  sectionTypes?: any[];
  existingTypes?: string[];
}

export const SectionTypeModal: React.FC<SectionTypeModalProps> = ({
  isOpen, onClose, onSelect, sectionTypes = [], existingTypes = []
}) => {
  const { t } = useTranslation('showcase');
  const [search, setSearch] = useState('');
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);

  // Get unique categories from sectionTypes
  const categories = Array.from(new Set(
    sectionTypes
      .map((type: any) => type.category)
      .filter(Boolean)
  ));

  const normalize = (str: string) =>
    str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[-_]/g, ' ');

  const SECTION_KEYWORDS: Record<string, string[]> = {
    hero_fullscreen: ['carte', 'entete', 'en tete', 'hero', 'header', 'banniere', 'accueil', 'fullscreen'],
    values_marquee: ['valeurs', 'marquee', 'defilant', 'bandeau', 'points forts'],
    bento_services: ['services', 'bento', 'prestations', 'cours', 'pension', 'grille'],
    heritage_split: ['histoire', 'patrimoine', 'heritage', 'club', 'presentation'],
    masonry_gallery: ['galerie', 'photos', 'images', 'masonry', 'album'],
    pricing_tiers: ['tarifs', 'prix', 'grille', 'abonnements', 'cotisations'],
    testimonial_carousel: ['temoignages', 'avis', 'clients', 'retours', 'carrousel'],
    cta_dark: ['cta', 'appel action', 'contact', 'rejoindre', 'inscription', 'bouton'],
    footer_modular: ['pied de page', 'footer', 'bas', 'liens', 'coordonnees'],
    news_section: ['actualites', 'news', 'evenements', 'blog', 'nouvelles'],
  };

  // Filter by search and category
  const filteredTypes = sectionTypes.filter((type: any) => {
    // Search filter
    if (search.trim()) {
      const q = normalize(search.trim());
      const queryWords = q.split(/\s+/).filter(Boolean);
      const label = normalize(type.label || '');
      const desc = normalize(type.description || '');
      const keywords = (SECTION_KEYWORDS[type.id] || []).map(normalize);
      const allText = `${label} ${desc} ${keywords.join(' ')}`;

      const matchesAllWords = queryWords.every((word) => allText.includes(word));
      if (!matchesAllWords) return false;
    }

    // Category filter (if in uncontrolled mode)
    if (selectedCategory && type.category !== selectedCategory) {
      return false;
    }

    return true;
  });

  // Reset focused index when filtered list changes
  useEffect(() => {
    setFocusedIndex(-1);
  }, [filteredTypes.length, selectedCategory]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
      return;
    }

    if (filteredTypes.length === 0) return;

    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex((prev) => {
        if (e.key === 'ArrowDown') {
          return prev < filteredTypes.length - 1 ? prev + 1 : 0;
        } else {
          return prev > 0 ? prev - 1 : filteredTypes.length - 1;
        }
      });
    }

    if (e.key === 'Enter' && focusedIndex >= 0 && focusedIndex < filteredTypes.length) {
      e.preventDefault();
      onSelect(filteredTypes[focusedIndex].id);
    }
  }, [onClose, onSelect, filteredTypes, focusedIndex]);

  useEffect(() => {
    // Only attach listener when modal is open
    if (!isOpen) return;
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleKeyDown]);

  // Scroll focused button into view
  useEffect(() => {
    if (focusedIndex < 0 || !buttonsRef.current) return;
    const buttons = buttonsRef.current.querySelectorAll('button');
    if (buttons[focusedIndex]) {
      buttons[focusedIndex].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }, [focusedIndex]);

  // Check if a section type is unique and already exists
  const isUniqueAndExisting = (type: any): boolean => {
    // Define which section types are unique (can only appear once)
    const uniqueTypes = ['hero_fullscreen', 'footer_modular', 'news_section'];
    return uniqueTypes.includes(type.id) && (existingTypes || []).includes(type.id);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-8"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[40px] p-8 max-w-4xl w-full max-h-[80vh] overflow-y-auto custom-scrollbar"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-serif italic text-olive">{t('admin:vitrine.selectType')}</h3>
              <button onClick={onClose} className="p-2 hover:bg-stone-100 rounded-full transition-colors">
                <X className="w-6 h-6 text-olive/40" />
              </button>
            </div>

            {/* Search input */}
            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/30" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('admin:vitrine.searchType', { defaultValue: 'Rechercher un type…' })}
                className="w-full pl-11 pr-4 py-3 bg-stone-50 border-2 border-stone-200 rounded-2xl text-sm text-olive placeholder:text-olive/30 focus:outline-none focus:border-gold/50 focus:bg-white transition-all"
                autoFocus
              />
            </div>

            {/* Category filter (only show in uncontrolled mode) */}
            {categories.length > 0 && (
              <div className="mb-6 flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all hover:scale-105",
                    selectedCategory === null
                      ? "bg-olive text-white"
                      : "bg-stone-100 text-olive hover:bg-stone-200"
                  )}
                >
                  {t('admin:vitrine.allCategories', { defaultValue: 'Toutes' })}
                </button>
                {categories.map((category: string) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all hover:scale-105",
                      selectedCategory === category
                        ? "bg-olive text-white"
                        : "bg-stone-100 text-olive hover:bg-stone-200"
                    )}
                  >
                    {category}
                  </button>
                ))}
              </div>
            )}

            {filteredTypes.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-sm text-olive/40 italic">
                  {t('admin:vitrine.noSearchResults', { defaultValue: 'Aucun type ne correspond à votre recherche' })}
                </p>
              </div>
            ) : (
              <div ref={buttonsRef} className="grid grid-cols-1 md:grid-cols-2 gap-4" role="listbox" aria-label={t('admin:vitrine.selectType')}>
                {filteredTypes.map((type: any, index: number) => {
                  const isUniqueExisting = isUniqueAndExisting(type);

                  return (
                    <button
                      key={type.id}
                      role="option"
                      aria-selected={focusedIndex === index}
                      onClick={() => onSelect(type.id)}
                      onMouseEnter={() => setFocusedIndex(index)}
                      className={cn(
                        "p-6 border-2 rounded-2xl text-left transition-all group cursor-pointer",
                        focusedIndex === index
                          ? "border-gold/50 bg-gold/5 shadow-md"
                          : isUniqueExisting
                            ? "border-stone-200 bg-stone-50/80 hover:border-gold/30 hover:bg-gold/5"
                            : "border-transparent bg-stone-50 hover:bg-gold/5 hover:border-gold/30"
                      )}
                    >
                      <div className="flex items-start gap-4">
                        {/* Preview container */}
                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm">
                          {/* Use previewClass if provided, otherwise default styling */}
                          <div className={`${cn("w-10 h-10 flex items-center justify-center")} ${type.previewClass || ''}`}>
                            {type.icon && <type.icon className="w-6 h-6 text-gold" />}
                          </div>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-1">
                            <h4 className="text-sm font-bold text-olive">{type.label}</h4>
                            {isUniqueExisting && (
                              <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                {t('admin:vitrine.alreadyConfigured', { defaultValue: 'Configurée · Modifier' })}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-olive/40 mt-1 leading-relaxed">{type.description}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
