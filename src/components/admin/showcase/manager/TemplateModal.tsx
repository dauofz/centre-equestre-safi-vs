import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Layout, List, Zap, RefreshCw } from 'lucide-react';
import { Button } from '../../../../ui/Button';
import { useTranslation } from 'react-i18next';
import { cn } from '../../../../lib/utils';
import { ShowcaseSection, SectionType } from '../../../../types/showcase';

interface TemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (templateId: string) => void;
}

interface TemplateOption {
  id: string;
  label: string;
  description: string;
  icon: any;
  sections: Array<{
    type: SectionType;
    contentOverride?: Partial<ShowcaseSection['content']>;
    layoutOverride?: Partial<ShowcaseSection['layout']>;
    effectsOverride?: Partial<ShowcaseSection['effects']>;
    dataOverride?: Partial<ShowcaseSection['data']>;
  }>;
}

export const TemplateModal: React.FC<TemplateModalProps> = ({
  isOpen, onClose, onSelect
}) => {
  const { t } = useTranslation('showcase');

  // Define the template options
  const templates: TemplateOption[] = [
    {
      id: 'complete-site',
      label: t('admin:vitrine.templateCompleteSite', { defaultValue: 'Site Complet' }),
      description: t('admin:vitrine.templateCompleteSiteDesc', { defaultValue: 'Une vitrine complète avec toutes les sections essentielles pour un centre équestre professionnel' }),
      icon: Layout,
      sections: [
        { type: 'hero_fullscreen' },
        { type: 'heritage_split' },
        { type: 'bento_services' },
        { type: 'values_marquee' },
        { type: 'testimonial_carousel' },
        { type: 'pricing_tiers' },
        { type: 'news_section' },
        { type: 'cta_dark' },
        { type: 'footer_modular' }
      ]
    },
    {
      id: 'light-showcase',
      label: t('admin:vitrine.templateLightShowcase', { defaultValue: 'Vitrine Légère' }),
      description: t('admin:vitrine.templateLightShowcaseDesc', { defaultValue: 'Une version légère focussant sur l\'essentiel : présentation, services et contact' }),
      icon: List,
      sections: [
        { type: 'hero_fullscreen' },
        { type: 'heritage_split' },
        { type: 'bento_services' },
        { type: 'cta_dark' },
        { type: 'footer_modular' }
      ]
    },
    {
      id: 'landing-page',
      label: t('admin:vitrine.templateLandingPage', { defaultValue: 'Page d\'Destination' }),
      description: t('admin:vitrine.templateLandingPageDesc', { defaultValue: 'Une page optimisée pour la conversion avec un fort appel à l\'action' }),
      icon: Zap,
      sections: [
        { type: 'hero_fullscreen' },
        { type: 'bento_services' },
        { type: 'testimonial_carousel' },
        { type: 'cta_dark' }
      ]
    },
    {
      id: 'recovery',
      label: t('admin:vitrine.templateRecovery', { defaultValue: 'Récupération' }),
      description: t('admin:vitrine.templateRecoveryDesc', { defaultValue: 'Commencer avec une configuration propre et minimale pour reconstruire votre vitrine' }),
      icon: RefreshCw,
      sections: [
        { type: 'hero_fullscreen' },
        { type: 'cta_dark' }
      ]
    }
  ];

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
            className="bg-white rounded-[40px] p-8 max-w-2xl w-full max-h-[85vh] overflow-y-auto custom-scrollbar"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-serif italic text-olive">{t('admin:vitrine.startWithTemplate')}</h3>
              <button onClick={onClose} className="p-2 hover:bg-stone-100 rounded-full transition-colors">
                <Plus className="w-6 h-6 text-olive/40" />
              </button>
            </div>

            {templates.map((template) => (
              <div key={template.id} className="mb-6">
                <div className="flex items-start gap-4 mb-3">
                  <div className="w-10 h-10 bg-olive/10 rounded-xl flex items-center justify-center">
                    {template.icon && <template.icon className="w-6 h-6 text-olive" />}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-lg font-bold text-olive">{template.label}</h4>
                    <p className="text-sm text-olive/40 mt-1">{template.description}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  {template.sections.map((section, index) => (
                    <div key={`${template.id}-${index}`} className="flex items-center gap-2 pl-4">
                      <div className="w-2 h-2 rounded-full bg-olive/20" />
                      <span className="text-xs font-medium text-olive/60 uppercase tracking-wider">
                        {/* Get the label for this section type */}
                        {(() => {
                          const typeLabels: Record<SectionType, string> = {
                            hero_fullscreen: t('admin:vitrine.typeHeroFullscreen', { defaultValue: 'Carte d\'en-tête (Hero Plein Écran)' }),
                            values_marquee: t('admin:vitrine.typeValuesMarquee', { defaultValue: 'Bandeau des Valeurs' }),
                            bento_services: t('admin:vitrine.typeBentoServices', { defaultValue: 'Grille de Services' }),
                            heritage_split: t('admin:vitrine.typeHeritageSplit', { defaultValue: 'Histoire & Esprit' }),
                            masonry_gallery: t('admin:vitrine.typeMasonryGallery', { defaultValue: 'Galerie Photos' }),
                            pricing_tiers: t('admin:vitrine.typePricingTiers', { defaultValue: 'Grille de Tarifs' }),
                            testimonial_carousel: t('admin:vitrine.typeTestimonialCarousel', { defaultValue: 'Avis Clients' }),
                            cta_dark: t('admin:vitrine.typeCtaDark', { defaultValue: 'Appel à l\'Action' }),
                            footer_modular: t('admin:vitrine.typeFooterModular', { defaultValue: 'Pied de Page' }),
                            news_section: t('admin:vitrine.typeNewsSection', { defaultValue: 'Actualités du Club' })
                          };
                          return typeLabels[section.type] || section.type;
                        })()}
                      </span>
                    </div>
                  ))}
                </div>

                <Button
                  onClick={() => onSelect(template.id)}
                  className="w-full bg-olive text-white hover:bg-olive/90 transition-colors"
                >
                  {t('admin:vitrine.useThisTemplate', { defaultValue: 'Utiliser ce modèle' })}
                </Button>
              </div>
            ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};