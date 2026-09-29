/**
 * Showcase seed service
 * Seeds the Firestore `site_sections` collection with default showcase sections.
 */
import { showcaseRepository } from './showcaseRepository';
import { SectionType } from '../../types/showcase';
import { initMultilingualContent } from '../../utils/multilingual';
import { getSectionMlFields } from '../../constants/showcase';

interface SeedSection {
  type: SectionType;
  order: number;
  isActive: boolean;
  anchorId?: string;
  content: Record<string, any>;
  layout: Record<string, any>;
  effects: Record<string, any>;
  media?: Record<string, any>;
  data?: Record<string, any>;
}

export const DEFAULT_SECTIONS: SeedSection[] = [
  {
    type: 'hero_fullscreen',
    order: 10,
    isActive: true,
    anchorId: 'hero',
    content: {
      ctaLink: '#services',
      cta2Link: '#contact',
      ...initMultilingualContent(getSectionMlFields('hero_fullscreen'), {
        title: { fr: 'Centre Équestre de Safi', en: 'Safi Equestrian Center', es: 'Centro Ecuestre de Safi', ar: 'المركز الفروسي لآسفي' },
        subtitle: { fr: 'L\'art et la passion équestre d\'excellence face à l\'océan Atlantique', en: 'The art and passion of equestrian excellence facing the Atlantic Ocean', es: 'El arte y la pasión ecuestre de excelencia frente al Océano Atlántico', ar: 'فن وشغف الفروسية المتميزة المطلة على المحيط الأطلسي' },
        badge: { fr: 'HARAS & CLUB ÉQUESTRE D’EXCEPTION', en: 'EXCEPTIONAL HARAS & EQUESTRIAN CLUB', es: 'HARAS Y CLUB ECUESTRE DE EXCEPCIÓN', ar: 'نادي ومربط فروسية استثنائي' },
        ctaLabel: { fr: 'Découvrir nos cours', en: 'Discover our lessons', es: 'Descubrir nuestras clases', ar: 'اكتشف دروسنا' },
        cta2Label: { fr: 'Nous contacter', en: 'Contact us', es: 'Contáctenos', ar: 'اتصل بنا' },
      }),
    },
    layout: { bgType: 'dark', alignment: 'center', containerWidth: 'full', spacing: 'large' },
    effects: { scrollAnimation: 'fade', hoverEffect: 'none', duration: 1000, parallaxSpeed: 0.3 },
    media: { 
      type: 'image', 
      url: '', 
      overlay: true, 
      overlayOpacity: 0.55 
    },
  },
  {
    type: 'values_marquee',
    order: 20,
    isActive: true,
    anchorId: 'valeurs',
    content: {
      items: [
        { id: 'val-1', title: { fr: 'PASSION ÉQUESTRE', en: 'EQUESTRIAN PASSION', es: 'PASIÓN ECUESTRE', ar: 'شغف الفروسية' }, icon: 'horse', isHighlighted: true },
        { id: 'val-2', title: { fr: 'RESPECT DU BIEN-ÊTRE ANIMAL', en: 'ANIMAL WELFARE', es: 'BIENESTAR ANIMAL', ar: 'رفاهية الحيوان' }, icon: 'heart', isHighlighted: false },
        { id: 'val-3', title: { fr: 'EXCELLENCE & DISCIPLINE', en: 'EXCELLENCE & DISCIPLINE', es: 'EXCELENCIA Y DISCIPLINA', ar: 'التميز والانضباط' }, icon: 'award', isHighlighted: true },
        { id: 'val-4', title: { fr: 'CADRE OCÉANIQUE NATUREL', en: 'NATURAL OCEANIC SETTING', es: 'ENTORNO OCEÁNICO NATURAL', ar: 'محيط بحري طبيعي' }, icon: 'compass', isHighlighted: false },
        { id: 'val-5', title: { fr: 'PÉDAGOGIE BIENVEILLANTE', en: 'CARING PEDAGOGY', es: 'PEDAGOGÍA ATENTA', ar: 'تربية إيجابية' }, icon: 'sparkles', isHighlighted: true },
        { id: 'val-6', title: { fr: 'TRADITION MAROCAINE', en: 'MOROCCAN TRADITION', es: 'TRADICIÓN MARROQUÍ', ar: 'تقاليد مغربية' }, icon: 'shield', isHighlighted: false },
      ],
      ...initMultilingualContent(getSectionMlFields('values_marquee'), {
        title: { fr: 'Nos Valeurs Fondatrices', en: 'Our Core Values', es: 'Nuestros Valores', ar: 'قيمنا الأساسية' },
      }),
    },
    data: {
      speed: 35,
      direction: 'left',
      pauseOnHover: true,
      items: [
        { id: 'val-1', label: 'PASSION ÉQUESTRE', icon: 'horse', highlight: true },
        { id: 'val-2', label: 'RESPECT DU BIEN-ÊTRE ANIMAL', icon: 'heart', highlight: false },
        { id: 'val-3', label: 'EXCELLENCE & DISCIPLINE', icon: 'award', highlight: true },
        { id: 'val-4', label: 'CADRE OCÉANIQUE NATUREL', icon: 'compass', highlight: false },
        { id: 'val-5', label: 'PÉDAGOGIE BIENVEILLANTE', icon: 'sparkles', highlight: true },
        { id: 'val-6', label: 'TRADITION MAROCAINE', icon: 'shield', highlight: false },
      ],
    },
    layout: { bgType: 'light', alignment: 'center', containerWidth: 'full', spacing: 'standard' },
    effects: { scrollAnimation: 'none', hoverEffect: 'none', duration: 800 },
  },
  {
    type: 'bento_services',
    order: 30,
    isActive: true,
    anchorId: 'services',
    content: {
      items: [
        { 
          id: 'srv-1', 
          span: { col: 2, row: 1 }, 
          title: 'École d’Équitation & Poney-Club', 
          description: 'Du baby-poney aux galops 7, notre équipe de moniteurs diplômés enseigne la complicité avec le cheval et la rigueur sportive.', 
          icon: 'Award', 
          badge: 'Tous Niveaux' 
        },
        { 
          id: 'srv-2', 
          span: { col: 1, row: 1 }, 
          title: 'Pension Équestre 5★', 
          description: 'Boxes spacieux et aérés, foin à volonté, alimentation floconnée sur-mesure et surveillance attentive 24h/24.', 
          icon: 'Home', 
          badge: 'Propriétaires', 
          bgOverride: 'light' 
        },
        { 
          id: 'srv-3', 
          span: { col: 1, row: 1 }, 
          title: 'Balades Côtières & Plage', 
          description: 'Échappées au galop sur les grandes plages de Safi et randonnées côtières au crépuscule face à l’Atlantique.', 
          icon: 'Compass', 
          badge: 'Évasion', 
          bgOverride: 'dark' 
        },
        { 
          id: 'srv-4', 
          span: { col: 1, row: 1 }, 
          title: 'Saut d’Obstacles (CSO)', 
          description: 'Carrière de compétition en sable fibré, parc d’obstacles d’entraînement et coaching vers les concours officiels.', 
          icon: 'Zap', 
          badge: 'Compétition' 
        },
        { 
          id: 'srv-5', 
          span: { col: 2, row: 1 }, 
          title: 'Dressage & Haute École', 
          description: 'Harmonie des aides, travail dans la légèreté et perfectionnement des allures dans le respect de la tradition classique.', 
          icon: 'Sparkles', 
          badge: 'Perfectionnement' 
        },
        { 
          id: 'srv-6', 
          span: { col: 1, row: 1 }, 
          title: 'Stages & Passages de Galops', 
          description: 'Semaines immersives théoriques et pratiques durant les vacances pour progresser et valider les diplômes officiels.', 
          icon: 'Calendar', 
          badge: 'Immersion' 
        },
      ],
      ...initMultilingualContent(getSectionMlFields('bento_services'), {
        title: { fr: 'Disciplines & Prestations Équestres', en: 'Equestrian Disciplines & Services', es: 'Disciplinas y Servicios Ecuestres', ar: 'التخصصات والخدمات الفروسية' },
        subtitle: { fr: 'Des installations de standard international et un accompagnement professionnel pour tous les âges et tous les niveaux', en: 'International standard facilities and professional coaching for all ages and levels', es: 'Instalaciones de nivel internacional y apoyo profesional para todas las edades y niveles', ar: 'مرافق بمواصفات دولية وتأطير احترافي لجميع الأعمار والمستويات' },
        badge: { fr: 'SAVOIR-FAIRE & PASSION', en: 'EXPERTISE & PASSION', es: 'EXPERIENCIA Y PASIÓN', ar: 'خبرة وشغف' },
      }),
    },
    layout: { bgType: 'light', alignment: 'center', containerWidth: 'wide', spacing: 'large' },
    effects: { scrollAnimation: 'fade', hoverEffect: 'lift', duration: 800, staggerDelay: 100 },
  },
  {
    type: 'heritage_split',
    order: 40,
    isActive: true,
    anchorId: 'heritage',
    content: {
      items: [
        { title: '30+ Années', description: 'De passion et transmission' },
        { title: '45 Boxes', description: 'Spacieux et aérés' },
        { title: '12 Hectares', description: 'De carrières et pistes' },
        { title: '100% Bien-être', description: 'Respect de l’animal' },
      ],
      ...initMultilingualContent(getSectionMlFields('heritage_split'), {
        title: { fr: 'Un Sanctuaire Équestre Face à l’Atlantique', en: 'An Equestrian Sanctuary Facing the Atlantic', es: 'Un Santuario Ecuestre Frente al Atlántico', ar: 'ملاذ فروسي يطل على المحيط الأطلسي' },
        subtitle: { fr: 'Plus de 30 années au service du noble animal', en: 'Over 30 years dedicated to the noble animal', es: 'Más de 30 años al service du noble animal', ar: 'أكثر من 30 عامًا في خدمة الحصان النبيل' },
        badge: { fr: 'NOTRE HÉRITAGE', en: 'OUR HERITAGE', es: 'NUESTRA HERENCIA', ar: 'تراثنا' },
        body: { 
          fr: 'Fondé dans l’amour inconditionnel du cheval, le Centre Équestre de Safi s’étend sur un domaine préservé entre dunes dorées et océan. Nous perpétuons l’art équestre avec respect, en valorisant tant la fierté de la tradition marocaine (cheval Barbe et Arabe) que les exigences du sport moderne.', 
          en: 'Founded in unconditional love for horses, the Safi Equestrian Center spans a preserved estate between golden dunes and the ocean.', 
          es: 'Fundado en el amor incondicional por el caballo, el Centro Ecuestre de Safi se extiende sobre una finca preservada.', 
          ar: 'تأسس المركز الفروسي لآسفي انطلاقاً من حب الخيل غير المشروط، ويمتد على مساحة طبيعية خلابة.' 
        },
      }),
    },
    layout: { bgType: 'light', alignment: 'left', containerWidth: 'standard', spacing: 'large', imagePosition: 'right' },
    effects: { scrollAnimation: 'slide', hoverEffect: 'none', duration: 800, parallaxSpeed: 0.3 },
    media: { 
      type: 'image', 
      url: '', 
      aspectRatio: '4/5', 
      overlay: false 
    },
  },
  {
    type: 'masonry_gallery',
    order: 50,
    isActive: true,
    anchorId: 'galerie',
    content: {
      items: [],
      ...initMultilingualContent(getSectionMlFields('masonry_gallery'), {
        title: { fr: 'Instants et Émotions du Club', en: 'Club Moments & Emotions', es: 'Momentos y Emociones del Club', ar: 'لحظات ومشاعر النادي' },
        subtitle: { fr: 'La beauté brute du cheval et la complicité des cavaliers immortalisées en images', en: 'The raw beauty of the horse and rider connection captured in photos', es: 'La belleza del caballo y la complicidad capturada en fotos', ar: 'جمال الخيل وتناغم الفرسان في لقطات حية' },
        badge: { fr: 'GALERIE DU DOMAINE', en: 'ESTATE GALLERY', es: 'GALERÍA DE LA FINCA', ar: 'معرض النادي' },
      }),
    },
    layout: { bgType: 'light', alignment: 'center', containerWidth: 'wide', spacing: 'standard', columns: 3 },
    effects: { scrollAnimation: 'fade', hoverEffect: 'scale', duration: 800, staggerDelay: 100 },
  },
  {
    type: 'pricing_tiers',
    order: 60,
    isActive: true,
    anchorId: 'tarifs',
    content: {
      items: [
        {
          title: 'Séance Découverte',
          price: '300 MAD',
          frequency: 'par séance',
          description: 'Idéal pour s’initier ou évaluer son niveau lors d’un premier cours encadré.',
          features: ['Séance de 45 min avec moniteur', 'Prêt de bombe homologuée', 'Cheval ou poney adapté', 'Accès aux installations'],
          isPopular: false,
          ctaLabel: 'Réserver un cours',
          ctaLink: '#contact',
        },
        {
          title: 'Forfait Passion',
          price: '1 200 MAD',
          frequency: 'par mois',
          description: 'La formule incontournable pour monter chaque semaine et progresser à son rythme.',
          features: ['4 séances par mois (1h / semaine)', 'Priorité d’inscription aux stages', 'Licence fédérale FRMSE incluse', 'Suivi personnalisé des galops'],
          isPopular: true,
          badge: 'Le plus populaire',
          ctaLabel: 'S’inscrire au club',
          ctaLink: '#contact',
        },
        {
          title: 'Pension Équine Complète',
          price: '3 500 MAD',
          frequency: 'par mois',
          description: 'Un confort 5 étoiles et une attention continue pour le bien-être de votre cheval.',
          features: ['Box spacieux paillé chaque jour', '3 repas floconnés + foin à volonté', 'Sortie quotidienne au paddock', 'Accès libre à toutes les carrières'],
          isPopular: false,
          ctaLabel: 'Demander un box',
          ctaLink: '#contact',
        },
      ],
      ...initMultilingualContent(getSectionMlFields('pricing_tiers'), {
        title: { fr: 'Formules & Adhésions', en: 'Pricing & Memberships', es: 'Tarifas y Membresías', ar: 'الأسعار والاشتراكات' },
        subtitle: { fr: 'Des tarifs clairs et transparents pour cavaliers occasionnels, réguliers et propriétaires', en: 'Clear and transparent pricing for occasional, regular, and owner riders', es: 'Tarifas claras y transparentes para todos los jinetes', ar: 'أسعار واضحة وشفافة لجميع الفرسان' },
        badge: { fr: 'TARIFICATION', en: 'PRICING', es: 'TARIFAS', ar: 'الأسعار' },
      }),
    },
    layout: { bgType: 'gradient', alignment: 'center', containerWidth: 'standard', spacing: 'large' },
    effects: { scrollAnimation: 'fade', hoverEffect: 'lift', duration: 800, staggerDelay: 120 },
  },
  {
    type: 'testimonial_carousel',
    order: 70,
    isActive: true,
    anchorId: 'avis',
    content: {
      items: [
        {
          author: 'Yasmine Benjelloun',
          role: 'Propriétaire d’un Barbe-Arabe',
          text: 'Un cadre exceptionnel à Safi ! Mon cheval est soigné comme un prince, l’équipe est aux petits soins et les carrières sont toujours impeccablement entretenues.',
          rating: 5,
        },
        {
          author: 'Karim Mansouri',
          role: 'Cavalier Galop 6 (CSO)',
          text: 'Le coaching en saut d’obstacles est d’une grande précision. J’ai énormément progressé cette saison grâce à la pédagogie bienveillante de l’équipe.',
          rating: 5,
        },
        {
          author: 'Fatima-Zahra El Idrissi',
          role: 'Maman de 2 cavalières au poney-club',
          text: 'Mes filles adorent leurs cours du samedi. La sécurité est irréprochable et l’ambiance est très conviviale et chaleureuse.',
          rating: 5,
        },
        {
          author: 'David Moreau',
          role: 'Visiteur en séjour à Safi',
          text: 'La balade au galop sur la plage de Sidi Bouzid au coucher du soleil restera l’un de mes plus beaux souvenirs du Maroc. Chevaux nobles et très bien dressés.',
          rating: 5,
        },
      ],
      ...initMultilingualContent(getSectionMlFields('testimonial_carousel'), {
        title: { fr: 'Les Avis de Nos Cavaliers', en: 'Rider Testimonials', es: 'Opiniones de Nuestros Jinetes', ar: 'آراء فرساننا' },
        subtitle: { fr: 'Ce que pensent nos membres, parents et visiteurs de leur expérience au club', en: 'What members, parents, and visitors think of their club experience', es: 'Lo que dicen nuestros miembros y visitantes', ar: 'ما يقوله أعضاؤنا وزوارنا عن تجربتهم' },
        badge: { fr: 'CONFIANCE & TÉMOIGNAGES', en: 'TRUST & TESTIMONIALS', es: 'CONFIANZA', ar: 'ثقة وشهادات' },
      }),
    },
    layout: { bgType: 'light', alignment: 'center', containerWidth: 'standard', spacing: 'standard', columns: 1, loop: true },
    effects: { scrollAnimation: 'fade', hoverEffect: 'none', duration: 800 },
    media: { autoPlay: true, autoPlayDelay: 6000 },
  },
  {
    type: 'news_section',
    order: 80,
    isActive: true,
    anchorId: 'actualites',
    content: initMultilingualContent(getSectionMlFields('news_section'), {
      title: { fr: 'Actualités & Agenda du Club', en: 'Club News & Events', es: 'Noticias y Agenda', ar: 'أخبار وأجندة النادي' },
      subtitle: { fr: 'Restez informés des concours régionaux, des stages vacances et de la vie du domaine', en: 'Stay informed about regional competitions, holiday clinics, and estate life', es: 'Manténgase informado sobre concursos y actividades', ar: 'ابق على اطلاع على آخر المسابقات والأنشطة' },
      badge: { fr: 'VIE DU CLUB', en: 'CLUB LIFE', es: 'VIDA DEL CLUB', ar: 'أخبار النادي' },
    }),
    layout: { bgType: 'light', alignment: 'center', containerWidth: 'standard', spacing: 'large' },
    effects: { scrollAnimation: 'fade', hoverEffect: 'lift', duration: 800, staggerDelay: 100 },
  },
  {
    type: 'cta_dark',
    order: 90,
    isActive: true,
    anchorId: 'contact',
    content: {
      ctaLink: 'tel:+212524621020',
      cta2Link: '#tarifs',
      ...initMultilingualContent(getSectionMlFields('cta_dark'), {
        title: { fr: 'Prêt à Rejoindre l’Aventure Équestre ?', en: 'Ready to Join the Equestrian Adventure?', es: '¿Listo para Unirse a la Aventura Ecuestre?', ar: 'هل أنت مستعد للانضمام إلى مغامرة الفروسية؟' },
        subtitle: { fr: 'Venez découvrir notre centre équestre au bord de l’océan ou contactez-nous pour réserver votre première séance.', en: 'Come visit our oceanfront equestrian center or contact us to book your first session.', es: 'Venga a descubrir nuestro centro o contáctenos.', ar: 'تفضل بزيارة مركزنا أو اتصل بنا لحجز جلستك الأولى.' },
        badge: { fr: 'REJOIGNEZ-NOUS', en: 'JOIN US', es: 'ÚNETE A NOSOTROS', ar: 'انضم إلينا' },
        ctaLabel: { fr: 'Appeler le Club', en: 'Call the Club', es: 'Llamar al Club', ar: 'اتصل بالنادي' },
        cta2Label: { fr: 'Découvrir nos Tarifs', en: 'View Pricing', es: 'Ver Tarifas', ar: 'الاطلاع على الأسعار' },
      }),
    },
    layout: { bgType: 'dark', alignment: 'center', containerWidth: 'standard', spacing: 'large' },
    effects: { scrollAnimation: 'fade', hoverEffect: 'none', duration: 800 },
    media: { icon: 'Trophy' },
  },
  {
    type: 'footer_modular',
    order: 100,
    isActive: true,
    anchorId: 'pied-de-page',
    content: {
      title: 'Centre Équestre de Safi',
      brandSlogan: 'L’art et la passion équestre d’excellence face à l’océan Atlantique. Enseignement, compétition, pension et balades.',
      phone: '+212 5 24 62 10 20',
      email: 'contact@centre-equestre-safi.ma',
      address: 'Route de la Plage Sidi Bouzid, Safi, Maroc',
      socials: {
        instagram: 'https://instagram.com/centreequestresafi',
        facebook: 'https://facebook.com/centreequestresafi',
      },
      items: [
        { label: 'Accueil', url: '#hero' },
        { label: 'Disciplines', url: '#services' },
        { label: 'Notre Histoire', url: '#heritage' },
        { label: 'Galerie', url: '#galerie' },
        { label: 'Tarifs', url: '#tarifs' },
        { label: 'Avis Membres', url: '#avis' },
        { label: 'Contact', url: '#contact' },
      ],
    },
    layout: { bgType: 'dark', containerWidth: 'wide', columns: 4 },
    effects: { scrollAnimation: 'none' },
  },
];

/**
 * Seeds the showcase with default sections.
 * @param override If true, deletes all existing sections before seeding.
 */
export async function seedShowcaseData(overwrite = false): Promise<void> {
  if (overwrite) {
    await showcaseRepository.clear();
  }
  await showcaseRepository.seedSections(DEFAULT_SECTIONS as any);
}