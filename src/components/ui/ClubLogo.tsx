import React from 'react';
import { useData } from '../../context/DataContext';

interface ClubLogoProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
  variant?: 'color' | 'light' | 'dark';
}

export const ClubLogo: React.FC<ClubLogoProps> = ({ 
  className = 'w-full h-full', 
  variant = 'color',
  ...props 
}) => {
  const { vitrineConfig } = useData();
  const topText = (vitrineConfig?.logoTextTop || "CLUB ÉQUESTRE DE SAFI").trim().toUpperCase();
  const bottomText = (vitrineConfig?.logoTextBottom || "KARTING, SAFI - MOROCCO").trim().toUpperCase();

  // Define color tokens based on variant
  const textCol = variant === 'light' ? '#ffffff' : '#232c30';
  const horseCol = variant === 'light' ? '#ffffff' : '#232c30';
  const castleFill = variant === 'light' ? 'rgba(255,255,255,0.2)' : variant === 'dark' ? 'rgba(35,44,48,0.15)' : '#dfb06c';
  const castleStroke = variant === 'light' ? '#ffffff' : '#232c30';
  const dotCol = variant === 'light' ? '#ffffff' : '#dfb06c';

  return (
    <svg 
      viewBox="0 0 400 400" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      {...props}
    >
      <defs>
        {/* Curved Path for TOP text - flowing clockwise */}
        <path 
          id="logo-top-text-path" 
          d="M 50,200 A 150,150 0 0,1 350,200" 
          fill="none" 
        />
        {/* Curved Path for BOTTOM text - flowing clockwise (left-to-right at bottom) to remain upright */}
        <path 
          id="logo-bottom-text-path" 
          d="M 350,200 A 150,150 0 0,1 50,200" 
          fill="none" 
        />
      </defs>

      {/* Decorative Outer Ring dots */}
      <circle cx="200" cy="200" r="185" stroke={castleStroke} strokeWidth="1.5" strokeDasharray="3,6" opacity="0.15" />

      {/* Circular Text */}
      <g className="font-serif select-none" style={{ fontFamily: '"Space Grotesk", "Georgia", serif' }}>
        {/* Top Text */}
        <text fill={textCol} fontSize="21" fontWeight="900" letterSpacing="5">
          <textPath href="#logo-top-text-path" startOffset="50%" textAnchor="middle">
            {topText}
          </textPath>
        </text>

        {/* Bottom Text */}
        <text fill={textCol} fontSize="19" fontWeight="800" letterSpacing="4">
          <textPath href="#logo-bottom-text-path" startOffset="50%" textAnchor="middle">
            {bottomText}
          </textPath>
        </text>
      </g>

      {/* Elegant Separator Dots */}
      <circle cx="48" cy="204" r="7" fill={dotCol} />
      <circle cx="352" cy="204" r="7" fill={dotCol} />

      {/* Safi Fortress Wall (Ksar El Bahar) */}
      <g id="safi-fortress">
        {/* Base filled shape for the castle wall with specific Portuguese design */}
        <path 
          d="M 94,228 
             L 94,250 
             C 94,252 100,256 110,257 
             L 134,261 
             C 170,266 220,266 250,261
             L 284,257 
             C 294,256 300,252 300,250
             L 300,240
             L 286,240
             L 286,245
             L 272,245
             L 272,232
             L 258,232
             L 258,228
             L 244,228
             L 244,232
             L 194,232
             L 194,244
             L 158,244
             L 158,236
             L 134,236
             L 134,224
             L 121,224
             L 121,228
             L 108,228
             L 108,224
             L 94,224 Z" 
          fill={castleFill} 
          stroke={castleStroke} 
          strokeWidth="3.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
        />
        
        {/* Castle Details */}
        {/* Portuguese Arch Gateway in left tower */}
        <path 
          d="M 103,252 L 103,243 A 5,5 0 0,1 113,243 L 113,252 Z" 
          fill={castleStroke} 
        />
        
        {/* Window loops & crenellation slits */}
        <path d="M 141,241 H 149" stroke={castleStroke} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M 166,248 H 174" stroke={castleStroke} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M 204,238 H 212" stroke={castleStroke} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M 221,242 H 230" stroke={castleStroke} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M 276,238 M 276,244" stroke={castleStroke} strokeWidth="2.5" strokeLinecap="round" />
        
        {/* Masonry horizontal joints for authentic stonework style */}
        <path d="M 124,249 C 150,252 190,254 230,252" stroke={castleStroke} strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
        <path d="M 134,258 C 170,261 210,261 250,258" stroke={castleStroke} strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
      </g>

      {/* Jumping Horse & Rider Silhouette/Line Art */}
      <g id="horse-jumping" stroke={horseCol} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* Rider head */}
        <circle cx="215" cy="120" r="9.5" fill={horseCol} stroke="none" />
        
        {/* Rider torso leaning far forward in jumping action */}
        <path d="M 213,130 C 205,135 190,140 178,145 C 172,147 165,142 166,134" strokeWidth="3.5" />
        
        {/* Rider arms / hold of the reins */}
        <path d="M 213,130 Q 228,144 246,148" />
        <path d="M 246,148 L 264,154" strokeWidth="2" opacity="0.7" />

        {/* Rider leg on stirrup */}
        <path d="M 183,143 Q 180,158 190,166 L 187,174" strokeWidth="3.5" />

        {/* Horse Head and Neck */}
        <path d="M 218,136 C 228,138 244,148 258,146" strokeWidth="4" />
        {/* Horse head outline */}
        <path 
          d="M 258,146 C 263,144 271,146 270,152 C 269,158 262,170 258,178 C 255,184 248,183 246,176 C 243,170 240,158 234,153 Z" 
          fill={variant === 'light' ? '#232c30' : '#ffffff'} 
          strokeWidth="4" 
        />
        {/* Horse ears */}
        <path d="M 255,145 L 261,133" strokeWidth="3.5" />
        <path d="M 249,147 L 253,135" strokeWidth="3" />
        {/* Eye */}
        <circle cx="258" cy="159" r="2.2" fill={horseCol} stroke="none" />
        {/* Bridle loop */}
        <path d="M 244,156 Q 248,166 253,158" strokeWidth="1.5" opacity="0.5" />

        {/* Arched dynamic back running into tail */}
        <path d="M 218,136 C 188,144 168,148 148,168 C 130,186 118,206 114,233" strokeWidth="4" />

        {/* Dynamic sweeping rear leg */}
        <path d="M 144,174 C 134,195 130,214 117,235" strokeWidth="4" />

        {/* Flowing horse chest and underbelly */}
        <path d="M 233,153 C 214,161 184,171 176,198" strokeWidth="4" />

        {/* Arched front leg tucked for clearing the wall */}
        <path d="M 238,158 C 224,178 208,188 198,193" strokeWidth="4" />
        <path d="M 224,164 Q 212,185 204,204" strokeWidth="3.5" />

        {/* Elegant stirrup leather */}
        <path d="M 168,148 Q 174,166 182,163" strokeWidth="1.5" opacity="0.6" />
      </g>
    </svg>
  );
};

export default ClubLogo;
