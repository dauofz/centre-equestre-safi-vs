/**
 * JDD déterministes centralisés pour les tests E2E de la vitrine (Showcase)
 * Utilisés par les micro-lots de test métier VIT-02 à VIT-12.
 *
 * Règles strictes :
 * - Valeurs françaises lisibles
 * - Préfixe standard E2E-VITRINE-
 * - Aucune date dynamique
 * - Aucun Math.random
 * - Aucune URL Cloudinary
 * - Liens internes uniquement (#hero, #services, #tarifs, #contact)
 * - Aucune donnée réelle ou de production
 */

export const JDD_HERO = {
  sectionType: 'hero_fullscreen',
  title: 'E2E-VITRINE-HERO Titre Excellence Équestre',
  subtitle: 'E2E-VITRINE-HERO Sous-titre Découverte et passion face à l océan',
  badge: 'E2E-VITRINE-HERO HARAS OFFICIEL',
  ctaLabel: 'E2E-VITRINE-HERO Découvrir nos cours',
  ctaLink: '#services',
  cta2Label: 'E2E-VITRINE-HERO Nous contacter',
  cta2Link: '#contact',
  anchorId: 'hero',
} as const;

export const JDD_VALUES_MARQUEE = {
  sectionType: 'values_marquee',
  title: 'E2E-VITRINE-VALEURS Nos Engagements Fondateurs',
  speed: 50,
  direction: 'left' as const,
  pauseOnHover: true,
  anchorId: 'valeurs',
  item1: {
    label: 'E2E-VITRINE-VALEURS BIEN-ÊTRE ÉQUIN',
    description: 'Respect et écoute du cheval en toute circonstance',
    icon: 'heart',
    highlight: true,
  },
  item2: {
    label: 'E2E-VITRINE-VALEURS RIGUEUR & EXCELLENCE',
    description: 'Enseignement diplômé et progression certifiée',
    icon: 'award',
    highlight: false,
  },
} as const;

export const JDD_CTA_DARK = {
  sectionType: 'cta_dark',
  title: 'E2E-VITRINE-CTA Rejoignez notre Club Équestre',
  subtitle: 'E2E-VITRINE-CTA Stages d initiation et inscriptions ouvertes toute l année',
  badge: 'E2E-VITRINE-CTA INSCRIPTIONS 2026',
  ctaLabel: 'E2E-VITRINE-CTA Réserver une séance',
  ctaLink: '#services',
  cta2Label: 'E2E-VITRINE-CTA Poser une question',
  cta2Link: '#contact',
  anchorId: 'contact',
} as const;

export const JDD_PRICING = {
  sectionType: 'pricing_tiers',
  title: 'E2E-VITRINE-TARIFS Formules d Adhésion',
  subtitle: 'E2E-VITRINE-TARIFS Des tarifs clairs et transparents pour cavaliers passionnés',
  badge: 'E2E-VITRINE-TARIFS COTISATIONS',
  anchorId: 'tarifs',
  tier1: {
    title: 'E2E-VITRINE-TARIFS Formule Passion Club',
    price: '3 500',
    currency: 'MAD',
    period: '/ mois',
    description: 'Accès illimité aux installations et deux cours collectifs par semaine',
    feature1: '2 cours par semaine avec moniteur BPJEPS',
    feature2: 'Accès libre à la carrière couverte',
    isHighlighted: true,
    ctaLabel: 'Souscrire cette formule',
    ctaLink: '#contact',
  },
} as const;

export const JDD_BENTO_SERVICES = {
  sectionType: 'bento_services',
  title: 'E2E-VITRINE-BENTO Prestations Équestres',
  subtitle: 'E2E-VITRINE-BENTO Un éventail d activités pour cavaliers débutants et confirmés',
  badge: 'E2E-VITRINE-BENTO NOS SERVICES',
  anchorId: 'services',
  service1: {
    title: 'E2E-VITRINE-BENTO École d Équitation et Poney-Club',
    description: 'Pédagogie bienveillante de la découverte au Galop 7',
    badge: 'Tous Niveaux',
  },
} as const;

export const JDD_HERITAGE = {
  sectionType: 'heritage_split',
  title: 'E2E-VITRINE-HERITAGE Histoire et Tradition Équestre',
  subtitle: 'E2E-VITRINE-HERITAGE Un ancrage séculaire sur la côte atlantique',
  badge: 'E2E-VITRINE-HERITAGE PATRIMOINE',
  body: 'E2E-VITRINE-HERITAGE Le Centre Équestre de Safi perpétue l art du dressage et de l équitation traditionnelle marocaine.',
  ctaLabel: 'E2E-VITRINE-HERITAGE Découvrir notre histoire',
  ctaLink: '#contact',
  anchorId: 'heritage',
} as const;

export const JDD_FOOTER = {
  sectionType: 'footer_modular',
  title: 'E2E-VITRINE-FOOTER Centre Équestre de Safi',
  brandSlogan: 'E2E-VITRINE-FOOTER Tradition et Modernité Équestre',
  body: 'E2E-VITRINE-FOOTER Le haras d excellence de la côte de Safi',
  contactEmail: 'e2e-vitrine-footer@example.test',
  contactPhone: '+212 5 00 00 00 00',
  contactAddress: 'E2E-VITRINE-ADRESSE-TEST, Safi',
  copyright: 'E2E-VITRINE-FOOTER © 2026 Centre Équestre de Safi. Tous droits réservés.',
  anchorId: 'footer',
} as const;

export const JDD_TESTIMONIAL = {
  sectionType: 'testimonial_carousel',
  title: 'E2E-VITRINE-AVIS Témoignages de nos Membres',
  subtitle: 'E2E-VITRINE-AVIS Ce que disent les cavaliers et parents du club',
  badge: 'E2E-VITRINE-AVIS CONFIANCE',
  anchorId: 'temoignages',
  item1: {
    authorName: 'E2E-VITRINE-AVIS Kenza Alami',
    authorRole: 'Cavalière Galop 6 - Propriétaire',
    quote: 'E2E-VITRINE-AVIS Une structure exceptionnelle avec un encadrement attentif et des chevaux remarquables.',
    rating: 5,
  },
} as const;

export const JDD_GALLERY = {
  sectionType: 'masonry_gallery',
  title: 'E2E-VITRINE-GALERIE Galerie Photographique',
  subtitle: 'E2E-VITRINE-GALERIE Les moments forts de nos compétitions et balades',
  badge: 'E2E-VITRINE-GALERIE PHOTOS',
  anchorId: 'galerie',
  item1: {
    caption: 'E2E-VITRINE-GALERIE Concours de saut d obstacles au crépuscule',
    credit: 'Photographie Officielle CES',
    // Indication non exécutable : VIT-10 devra sélectionner une fixture réellement présente dans le dépôt ou créer une fixture approuvée
    imageUrl: null,
    imageUrlToConfirmLocally: true,
  },
} as const;

export const JDD_NEWS = {
  sectionType: 'news_section',
  title: 'E2E-VITRINE-NEWS Actualités du Haras',
  subtitle: 'E2E-VITRINE-NEWS Restez informés des événements, stages et concours à venir',
  badge: 'E2E-VITRINE-NEWS ÉVÉNEMENTS',
  anchorId: 'actualites',
} as const;

/**
 * Registre complet des JDD indexé par nom de module vitrine.
 */
export const SHOWCASE_JDD = {
  hero: JDD_HERO,
  valuesMarquee: JDD_VALUES_MARQUEE,
  ctaDark: JDD_CTA_DARK,
  pricing: JDD_PRICING,
  bentoServices: JDD_BENTO_SERVICES,
  heritage: JDD_HERITAGE,
  footer: JDD_FOOTER,
  testimonial: JDD_TESTIMONIAL,
  gallery: JDD_GALLERY,
  news: JDD_NEWS,
} as const;
