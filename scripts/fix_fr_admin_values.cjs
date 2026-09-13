const fs = require('fs');
const path = require('path');

function fixAdminFile(lang, isFrench) {
  const filePath = `public/locales/${lang}/admin.json`;
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  // If French, fix admin.* values that are in English
  if (isFrench) {
    const admin = data.admin || {};
    
    // French corrections map
    const frCorrections = {
      // Rôles
      administrator: 'Administrateur',
      instructor: 'Instructeur',
      rider: 'Cavalier',
      secretary: 'Secrétaire',
      
      // Galops
      galopReference: 'Référentiel des Galops',
      manageGalopLevels: 'Gérer les niveaux de galop',
      noLevelConfigured: 'Aucun niveau configuré',
      loadDefaultLevels: 'Charger les niveaux par défaut',
      loadDefaultLevelsConfirm: 'Voulez-vous charger les niveaux standards (Maroc - Faris 1-4) ?',
      loadDefaults: 'Charger les niveaux par défaut',
      fullLabel: 'Libellé complet',
      noDescription: 'Aucune description',
      cancel: 'Annuler',
      save: 'Enregistrer',
      savingError: 'Erreur lors de l\'enregistrement',
      galopLevel: 'Niveau Galop',
      
      // Various English auto-generated
      archived: 'Archivé',
      assessSkills: 'Évaluer les compétences',
      attentionPoints: 'Points d\'attention',
      confirm: 'Confirmer',
      currentStable: 'Écurie actuelle',
      downloadPDF: 'Télécharger le PDF',
      enableAll: 'Tout activer',
      in4Weeks: 'Dans 4 semaines',
      noEvent: 'Aucun événement',
      noNoteEntered: 'Aucune note saisie',
      noRecentAssessment: 'Aucune évaluation récente',
      noRecord: 'Aucun enregistrement',
      noSessionNotes: 'Aucune note de séance',
      pending: 'En attente',
      recordHoofCare: 'Enregistrer les soins',
      recordSession: 'Enregistrer la séance',
      reminder: 'Rappel',
      uploadVideo: 'Télécharger une vidéo',
      validatePayment: 'Valider le paiement',
      videoLink: 'Lien vidéo',
      videoPreview: 'Aperçu vidéo'
    };

    // Apply fixes inside admin object
    for (const [key, value] of Object.entries(frCorrections)) {
      if (key in admin) {
        admin[key] = value;
      }
    }

    // Add missing galopX key
    if (!('galopX' in admin)) {
      admin.galopX = 'Galop {{level}}';
    }

    // Fix vitrine sub-object (auto-generated English)
    const vitrine = admin.vitrine || {};
    const vitrineCorrections = {
      actionDelete: 'Supprimer',
      actionDuplicate: 'Dupliquer',
      actionEdit: 'Modifier',
      addSection: 'Ajouter une section',
      animationParallax: 'Parallaxe',
      animParallaxShort: 'Parallaxe',
      animSlideShort: 'Glissement',
      animZoomShort: 'Zoom',
      applyNow: 'Pouler',
      badgePhoto: 'Photo',
      badgeVideo: 'Vidéo',
      descBento: 'Services en grille Bento',
      descCTA: 'Appel à l\'action',
      descFooter: 'Pied de page modulaire',
      descGallery: 'Galerie Masonry',
      descHeritage: 'Histoire et patrimoine',
      descHero: 'Hero plein écran',
      descNews: 'Section actualités',
      descPricing: 'Grille tarifaire',
      descTestimonials: 'Témoignages clients',
      descValues: 'Valeurs en marquee',
      editSection: 'Modifier la section',
      emptyStateDesc: 'Commencez par ajouter une section depuis le bouton ci-dessus.',
      emptyStateTitle: 'Aucune section encore',
      fieldContainerWidth: 'Largeur du conteneur',
      hidePreview: 'Masquer l\'aperçu',
      livePreview: 'Aperçu en direct',
      loadingSections: 'Chargement des sections...',
      mockupTitle: 'Aperçu de la page',
      previewLive: 'Aperçu direct',
      previewNote: 'L\'aperçu reflète l\'état actuel des modifications non publiées.',
      previewSync: 'Synchronisation',
      realTimeSync: 'Synchronisation en temps réel',
      sectionLabel: 'Nom de la section',
      selectType: 'Choisir un type',
      showPreview: 'Afficher l\'aperçu',
      statusActive: 'Active',
      statusHiddenOverlay: 'Masquée',
      statusInactive: 'Inactive',
      subtitle: 'Sous-titre',
      title: 'Titre',
      typeBentoServices: 'Services en Bento',
      typeCtaDark: 'Appel à l\'action (sombre)',
      typeFooterModular: 'Pied de page modulaire',
      typeHeritageSplit: 'Histoire & Patrimoine',
      typeHeroFullscreen: 'Hero plein écran',
      typeMasonryGallery: 'Galerie Masonry',
      typeNewsSection: 'Actualités',
      typePricingTiers: 'Grille tarifaire',
      typeTestimonialCarousel: 'Témoignages',
      typeValuesMarquee: 'Valeurs (défilant)',
      unsavedChanges: 'Modifications non sauvegardées',
      unsavedChangesDesc: 'Vous avez des modifications non publiées. Publiez-les pour les rendre visibles sur le site.',
      viewList: 'Liste',
      viewMockup: 'Aperçu page',
      widthFull: 'Pleine largeur',
      widthNarrow: 'Étroite',
      widthWide: 'Large',
      zoom: 'Zoom'
    };

    for (const [key, value] of Object.entries(vitrineCorrections)) {
      if (key in vitrine) {
        vitrine[key] = value;
      }
    }
  } else {
    // For EN file, fix vitrine sub-object (auto-generated English garbage)
    const admin = data.admin || {};
    const vitrine = admin.vitrine || {};
    const enVitrineCorrections = {
      actionDelete: 'Delete',
      actionDuplicate: 'Duplicate',
      actionEdit: 'Edit',
      addSection: 'Add section',
      animationParallax: 'Parallax speed',
      animParallaxShort: 'Parallax',
      animSlideShort: 'Slide',
      animZoomShort: 'Zoom',
      applyNow: 'Apply now',
      badgePhoto: 'Photo badge',
      badgeVideo: 'Video badge',
      descBento: 'Bento grid services',
      descCTA: 'Call to action block',
      descFooter: 'Modular footer',
      descGallery: 'Masonry gallery',
      descHeritage: 'Heritage & history',
      descHero: 'Fullscreen hero',
      descNews: 'News section',
      descPricing: 'Pricing tiers',
      descTestimonials: 'Client testimonials',
      descValues: 'Values marquee',
      editSection: 'Edit section',
      emptyStateDesc: 'Start by adding a section using the button above.',
      emptyStateTitle: 'No sections yet',
      fieldContainerWidth: 'Container width',
      hidePreview: 'Hide preview',
      livePreview: 'Live preview',
      loadingSections: 'Loading sections...',
      mockupTitle: 'Page preview',
      previewLive: 'Live preview',
      previewNote: 'Preview shows current unpublished changes.',
      previewSync: 'Sync',
      realTimeSync: 'Real-time sync',
      sectionLabel: 'Section label',
      selectType: 'Select type',
      showPreview: 'Show preview',
      statusActive: 'Active',
      statusHiddenOverlay: 'Hidden',
      statusInactive: 'Inactive',
      subtitle: 'Subtitle',
      title: 'Title',
      typeBentoServices: 'Bento Services',
      typeCtaDark: 'Call to Action (Dark)',
      typeFooterModular: 'Modular Footer',
      typeHeritageSplit: 'Heritage & Split',
      typeHeroFullscreen: 'Hero Fullscreen',
      typeMasonryGallery: 'Masonry Gallery',
      typeNewsSection: 'News Section',
      typePricingTiers: 'Pricing Tiers',
      typeTestimonialCarousel: 'Testimonials',
      typeValuesMarquee: 'Values Marquee',
      unsavedChanges: 'Unsaved changes',
      unsavedChangesDesc: 'You have unpublished changes. Publish them to make them visible on the site.',
      viewList: 'List',
      viewMockup: 'Page preview',
      widthFull: 'Full width',
      widthNarrow: 'Narrow',
      widthWide: 'Wide',
      zoom: 'Zoom'
    };

    for (const [key, value] of Object.entries(enVitrineCorrections)) {
      if (key in vitrine) {
        vitrine[key] = value;
      }
    }
  }

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  console.log(`✅ ${lang}/admin.json corrigé`);
}

// Fix FR
fixAdminFile('fr', true);
// Fix EN
fixAdminFile('en', false);

console.log('\n✨ Correction terminée');
