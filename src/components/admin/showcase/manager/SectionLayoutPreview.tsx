import React from 'react';
import { SectionType, ShowcaseSection } from '../../../../types/showcase';
import { cn } from '../../../../lib/utils';

interface SectionLayoutPreviewProps {
  type: SectionType;
  section?: ShowcaseSection;
  className?: string;
}

/**
 * Renders a minimal SVG mini-preview of the section's actual layout,
 * so the admin can recognise each section at a glance in the Bento Grid.
 */
export const SectionLayoutPreview: React.FC<SectionLayoutPreviewProps> = ({
  type,
  section,
  className,
}) => {
  const isDark = section?.layout?.bgType === 'dark';
  const fg = isDark ? '#ffffff' : '#2C3E36';
  const fgMuted = isDark ? 'rgba(255,255,255,0.3)' : 'rgba(44,62,54,0.25)';
  const accent = '#967035';
  const cream = '#FDFCF8';
  const bg = isDark ? '#2C3E36' : '#f5f2ed';

  const baseProps: React.SVGProps<SVGSVGElement> = {
    viewBox: '0 0 200 120',
    className: cn('w-full h-full', className),
    preserveAspectRatio: 'xMidYMid slice',
  };

  switch (type) {
    /* ─────────────── HERO Fullscreen ─────────────── */
    case 'hero_fullscreen':
      return (
        <svg {...baseProps}>
          {/* Background image placeholder */}
          <rect width="200" height="120" fill={isDark ? '#3A524A' : '#d4cfc4'} />
          <rect width="200" height="120" fill="rgba(0,0,0,0.25)" />
          {/* Overlay accent bar */}
          <rect x="0" y="0" width="4" height="120" fill={accent} opacity="0.3" />
          {/* Centered title */}
          <rect x="35" y="35" width="130" height="10" rx="5" fill={accent} opacity="0.8" />
          <rect x="45" y="50" width="110" height="6" rx="3" fill={fg} opacity="0.5" />
          <rect x="60" y="62" width="80" height="6" rx="3" fill={fg} opacity="0.3" />
          {/* CTA button */}
          <rect x="70" y="82" width="60" height="14" rx="7" fill={accent} />
          {/* Scroll indicator */}
          <circle cx="100" cy="108" r="3" fill={fg} opacity="0.3" />
        </svg>
      );

    /* ─────────────── Values Marquee ─────────────── */
    case 'values_marquee':
      return (
        <svg {...baseProps}>
          <rect width="200" height="120" fill={bg} />
          {/* Marquee band */}
          <rect x="0" y="40" width="200" height="40" fill={isDark ? '#3A524A' : cream} />
          {/* Scrolling chips */}
          {[0, 1, 2, 3, 4].map((i) => (
            <rect
              key={i}
              x={10 + i * 42}
              y="48"
              width="34"
              height="24"
              rx="12"
              fill={accent}
              opacity={0.7 - i * 0.1}
            />
          ))}
          {/* Small dots under */}
          <circle cx="100" cy="100" r="2" fill={fgMuted} />
        </svg>
      );

    /* ─────────────── Bento Services ─────────────── */
    case 'bento_services':
      return (
        <svg {...baseProps}>
          <rect width="200" height="120" fill={bg} />
          {/* Badge */}
          <rect x="70" y="8" width="60" height="6" rx="3" fill={accent} opacity="0.6" />
          {/* 3-column card grid */}
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x={8 + i * 64}
              y="22"
              width="58"
              height="88"
              rx="8"
              fill={cream}
              stroke={fgMuted}
              strokeWidth="0.5"
            />
          ))}
          {/* Card content hints */}
          {[0, 1, 2].map((i) => (
            <React.Fragment key={i}>
              <circle cx={37 + i * 64} cy="42" r="6" fill={accent} opacity="0.5" />
              <rect x={18 + i * 64} y="56" width="38" height="4" rx="2" fill={fg} opacity="0.4" />
              <rect x={20 + i * 64} y="64" width="34" height="3" rx="1.5" fill={fgMuted} />
              <rect x={22 + i * 64} y="70" width="30" height="3" rx="1.5" fill={fgMuted} />
            </React.Fragment>
          ))}
        </svg>
      );

    /* ─────────────── Heritage Split ─────────────── */
    case 'heritage_split':
      return (
        <svg {...baseProps}>
          <rect width="200" height="120" fill={bg} />
          {/* Image side */}
          <rect x="0" y="0" width="95" height="120" fill={isDark ? '#3A524A' : '#d4cfc4'} />
          {/* Badge on image */}
          <rect x="8" y="8" width="40" height="5" rx="2.5" fill={accent} opacity="0.7" />
          {/* Text side */}
          <rect x="105" y="20" width="85" height="8" rx="4" fill={fg} opacity="0.7" />
          <rect x="105" y="34" width="60" height="5" rx="2.5" fill={accent} opacity="0.5" />
          <rect x="105" y="46" width="80" height="3" rx="1.5" fill={fgMuted} />
          <rect x="105" y="53" width="70" height="3" rx="1.5" fill={fgMuted} />
          <rect x="105" y="60" width="75" height="3" rx="1.5" fill={fgMuted} />
          {/* Feature items */}
          {[0, 1].map((i) => (
            <React.Fragment key={i}>
              <circle cx={115} cy={80 + i * 18} r="4" fill={accent} opacity="0.5" />
              <rect x={125} y={77 + i * 18} width="40" height="4" rx="2" fill={fgMuted} />
              <rect x={125} y={83 + i * 18} width="30" height="2" rx="1" fill={fgMuted} opacity="0.5" />
            </React.Fragment>
          ))}
          {/* CTA */}
          <rect x="105" y="100" width="50" height="11" rx="5.5" fill={accent} />
        </svg>
      );

    /* ─────────────── Masonry Gallery ─────────────── */
    case 'masonry_gallery':
      return (
        <svg {...baseProps}>
          <rect width="200" height="120" fill={bg} />
          {/* Badge */}
          <rect x="65" y="6" width="70" height="6" rx="3" fill={accent} opacity="0.6" />
          {/* Masonry columns */}
          <rect x="8" y="18" width="58" height="40" rx="6" fill={isDark ? '#3A524A' : '#d4cfc4'} />
          <rect x="70" y="18" width="58" height="55" rx="6" fill={isDark ? '#3A524A' : '#c5bfb0'} />
          <rect x="132" y="18" width="58" height="30" rx="6" fill={isDark ? '#3A524A' : '#d4cfc4'} />
          <rect x="8" y="62" width="58" height="50" rx="6" fill={isDark ? '#3A524A' : '#c5bfb0'} />
          <rect x="132" y="52" width="58" height="60" rx="6" fill={isDark ? '#3A524A' : '#d4cfc4'} />
        </svg>
      );

    /* ─────────────── Pricing Tiers ─────────────── */
    case 'pricing_tiers':
      return (
        <svg {...baseProps}>
          <rect width="200" height="120" fill={bg} />
          {/* Section badge */}
          <rect x="65" y="6" width="70" height="6" rx="3" fill={accent} opacity="0.6" />
          {/* Three pricing cards */}
          {[0, 1, 2].map((i) => (
            <rect
              key={i}
              x={6 + i * 64}
              y="18"
              width="58"
              height="94"
              rx="8"
              fill={cream}
              stroke={i === 1 ? accent : fgMuted}
              strokeWidth={i === 1 ? 1.5 : 0.5}
            />
          ))}
          {/* Highlighted card (center) - premium badge */}
          <rect x="36" y="14" width="20" height="5" rx="2.5" fill={accent} />
          {/* Card content */}
          {[0, 1, 2].map((i) => (
            <React.Fragment key={i}>
              <rect x={14 + i * 64} y="28" width="42" height="4" rx="2" fill={fg} opacity="0.5" />
              <rect x={22 + i * 64} y="36" width="26" height="8" rx="4" fill={accent} opacity="0.8" />
              <rect x={18 + i * 64} y="48" width="34" height="2" rx="1" fill={fgMuted} />
              <rect x={18 + i * 64} y="54" width="34" height="2" rx="1" fill={fgMuted} />
              <rect x={18 + i * 64} y="60" width="34" height="2" rx="1" fill={fgMuted} />
              <rect x={18 + i * 64} y="66" width="34" height="2" rx="1" fill={fgMuted} />
              <rect x={20 + i * 64} y="88" width="30" height="8" rx="4" fill={accent} opacity="0.6" />
            </React.Fragment>
          ))}
        </svg>
      );

    /* ─────────────── Testimonial Carousel ─────────────── */
    case 'testimonial_carousel':
      return (
        <svg {...baseProps}>
          <rect width="200" height="120" fill={bg} />
          {/* Title */}
          <rect x="55" y="8" width="90" height="6" rx="3" fill={fg} opacity="0.5" />
          {/* Quote card */}
          <rect x="20" y="22" width="160" height="75" rx="10" fill={cream} stroke={fgMuted} strokeWidth="0.5" />
          {/* Stars */}
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={35 + i * 14} cy="36" r="3" fill={accent} opacity="0.7" />
          ))}
          {/* Quote text lines */}
          <rect x="35" y="48" width="120" height="3" rx="1.5" fill={fgMuted} />
          <rect x="35" y="55" width="110" height="3" rx="1.5" fill={fgMuted} />
          <rect x="38" y="62" width="105" height="3" rx="1.5" fill={fgMuted} />
          {/* Author avatar + name */}
          <circle cx="45" cy="82" r="8" fill={accent} opacity="0.4" />
          <rect x="58" y="78" width="50" height="4" rx="2" fill={fg} opacity="0.4" />
          <rect x="58" y="85" width="35" height="3" rx="1.5" fill={accent} opacity="0.4" />
          {/* Pagination dots */}
          <circle cx="80" cy="110" r="2.5" fill={accent} />
          <circle cx="95" cy="110" r="2" fill={fgMuted} />
          <circle cx="110" cy="110" r="2" fill={fgMuted} />
        </svg>
      );

    /* ─────────────── CTA Dark ─────────────── */
    case 'cta_dark':
      return (
        <svg {...baseProps}>
          <rect width="200" height="120" fill="#2C3E36" />
          {/* Accent top border */}
          <rect x="0" y="0" width="200" height="3" fill={accent} opacity="0.4" />
          {/* Title */}
          <rect x="40" y="30" width="120" height="8" rx="4" fill={cream} opacity="0.8" />
          {/* Body text */}
          <rect x="55" y="45" width="90" height="4" rx="2" fill={cream} opacity="0.3" />
          <rect x="60" y="53" width="80" height="4" rx="2" fill={cream} opacity="0.3" />
          {/* CTA Button */}
          <rect x="65" y="75" width="70" height="16" rx="8" fill={accent} />
          {/* Subtle bottom decoration */}
          <rect x="0" y="117" width="200" height="3" fill={accent} opacity="0.2" />
        </svg>
      );

    /* ─────────────── Footer Modular ─────────────── */
    case 'footer_modular':
      return (
        <svg {...baseProps}>
          <rect width="200" height="120" fill={isDark ? '#2C3E36' : '#1A1C1B'} />
          {/* 4-column layout */}
          {[0, 1, 2, 3].map((i) => (
            <React.Fragment key={i}>
              {/* Column header */}
              <rect x={6 + i * 48} y="10" width="40" height="4" rx="2" fill={accent} opacity="0.6" />
              {/* Column items */}
              <rect x={6 + i * 48} y="20" width="36" height="2" rx="1" fill={cream} opacity="0.2" />
              <rect x={6 + i * 48} y="26" width="30" height="2" rx="1" fill={cream} opacity="0.15" />
              <rect x={6 + i * 48} y="32" width="34" height="2" rx="1" fill={cream} opacity="0.15" />
            </React.Fragment>
          ))}
          {/* Divider */}
          <rect x="10" y="80" width="180" height="0.5" fill={cream} opacity="0.1" />
          {/* Copyright bar */}
          <rect x="50" y="90" width="100" height="3" rx="1.5" fill={cream} opacity="0.2" />
          <rect x="65" y="100" width="70" height="2" rx="1" fill={cream} opacity="0.1" />
          {/* Social icons */}
          <circle cx="80" cy="112" r="3" fill={accent} opacity="0.4" />
          <circle cx="95" cy="112" r="3" fill={accent} opacity="0.4" />
          <circle cx="110" cy="112" r="3" fill={accent} opacity="0.4" />
        </svg>
      );

    /* ─────────────── News Section ─────────────── */
    case 'news_section':
      return (
        <svg {...baseProps}>
          <rect width="200" height="120" fill={bg} />
          {/* Section title */}
          <rect x="65" y="8" width="70" height="6" rx="3" fill={accent} opacity="0.6" />
          {/* News cards grid */}
          {[0, 1].map((i) => (
            <React.Fragment key={i}>
              <rect x={8 + i * 96} y="22" width="88" height="88" rx="8" fill={cream} stroke={fgMuted} strokeWidth="0.5" />
              {/* Image placeholder */}
              <rect x={12 + i * 96} y="26" width="80" height="40" rx="5" fill={isDark ? '#3A524A' : '#d4cfc4'} />
              {/* Date */}
              <rect x={16 + i * 96} y="72" width="30" height="3" rx="1.5" fill={accent} opacity="0.5" />
              {/* Title */}
              <rect x={16 + i * 96} y="80" width="70" height="4" rx="2" fill={fg} opacity="0.5" />
              {/* Excerpt */}
              <rect x={16 + i * 96} y="88" width="60" height="2.5" rx="1.25" fill={fgMuted} />
              <rect x={16 + i * 96} y="94" width="55" height="2.5" rx="1.25" fill={fgMuted} />
            </React.Fragment>
          ))}
        </svg>
      );

    /* ─────────────── Default ─────────────── */
    default:
      return (
        <svg {...baseProps}>
          <rect width="200" height="120" fill={bg} />
          <text
            x="100"
            y="65"
            textAnchor="middle"
            dominantBaseline="middle"
            fill={fgMuted}
            fontSize="10"
            fontFamily="system-ui"
            fontWeight="700"
            letterSpacing="1"
          >
            {type}
          </text>
        </svg>
      );
  }
};

export default SectionLayoutPreview;
