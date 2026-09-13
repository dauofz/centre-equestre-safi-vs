export interface ClubSettings {
  appName?: string;
  latitude: string;
  longitude: string;
  address: string;
  currencySymbol?: string;
  whatsappNumber?: string;
}

export interface VitrineConfig {
  heroImage: string;
  heroTitle: string;
  heroSlogan: string;
  heroDesc: string;
  whatsappNumber: string;
  currencySymbol: string;
  currencyCode: string;
  videoHero?: string;
  videoHeroUrl?: string;
  videoHeroType?: 'upload' | 'url';
  videoGallery?: string;
  pricing: any[];
  [key: string]: any;
}

export interface StateVisualConfig {
  active: StateVisualStyle;
  inactive: StateVisualStyle;
}

export interface StateVisualStyle {
  fontFamily: string;
  fontSize: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
}

export const DEFAULT_STATE_VISUAL_CONFIG: StateVisualConfig = {
  active: {
    fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
    fontSize: '10px',
    bgColor: '#D1FAE5',
    textColor: '#065F46',
    borderColor: '#D1FAE5',
  },
  inactive: {
    fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
    fontSize: '10px',
    bgColor: '#FEF3C7',
    textColor: '#92400E',
    borderColor: '#FEF3C7',
  },
};

/** Font family options for the visual state config selector */
export const FONT_FAMILY_OPTIONS = [
  { value: 'Inter, ui-sans-serif, system-ui, sans-serif', label: 'Inter (sans-serif)' },
  { value: 'Cormorant Garamond, serif', label: 'Cormorant Garamond (serif)' },
  { value: 'Montserrat, sans-serif', label: 'Montserrat (sans-serif)' },
  { value: 'Georgia, serif', label: 'Georgia (serif)' },
  { value: 'system-ui, sans-serif', label: 'System UI' },
];

/** Font size options */
export const FONT_SIZE_OPTIONS = [
  { value: '8px', label: '8px' },
  { value: '9px', label: '9px' },
  { value: '10px', label: '10px' },
  { value: '11px', label: '11px' },
  { value: '12px', label: '12px' },
  { value: '13px', label: '13px' },
  { value: '14px', label: '14px' },
];
