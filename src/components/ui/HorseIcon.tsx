import React from 'react';

interface HorseIconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

export const HorseIcon: React.FC<HorseIconProps> = ({ className, ...props }) => {
  return (
    <svg 
      viewBox="0 0 100 100" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
      {...props}
    >
      {/* Head & Neck Outline Container with soft translucency */}
      <path 
        d="M 25 80 C 25 65, 30 50, 45 35 C 50 30, 55 25, 60 25 C 65 25, 75 30, 80 40 C 83 46, 85 52, 80 58 C 76 63, 68 64, 60 62 C 55 60, 50 63, 48 68 C 45 75, 42 80, 38 80 Z" 
        fill="currentColor" 
        fillOpacity="0.12" 
      />
      {/* Ears */}
      <path d="M 60 25 L 63 12 C 63 11, 61 10, 60 11 L 56 21" />
      <path d="M 56 26 L 57 15 C 57 14, 55 13, 54 14 L 51 22" />
      {/* Flowing wind-swept mane ridge detailing */}
      <path d="M 45 35 Q 38 38, 35 45" />
      <path d="M 38 48 Q 30 52, 28 60" />
      <path d="M 30 65 Q 22 70, 20 78" />
      {/* Eye of the horse */}
      <circle cx="68" cy="40" r="2" fill="currentColor" />
      {/* Nostril accent */}
      <path d="M 77 52 A 1 1 0 1 0 78 52" strokeWidth="3" />
      {/* Sleek, subtle nose bridle for prestige character */}
      <path d="M 65 42 L 74 49" strokeWidth="1.5" opacity="0.6" />
      <path d="M 61 50 Q 64 54, 67 48" strokeWidth="1.5" opacity="0.6" />
    </svg>
  );
};

export default HorseIcon;
