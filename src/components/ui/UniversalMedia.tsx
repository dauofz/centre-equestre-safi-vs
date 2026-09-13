import React from 'react';
import { VideoPlayer } from './VideoPlayer';
import { cn } from '../../lib/utils';

interface UniversalMediaProps {
  src: string;
  className?: string;
  imageClassName?: string;
  alt?: string;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  playbackSpeed?: number;
  fit?: 'cover' | 'contain' | 'smart';
  position?: 'center' | 'top' | 'bottom' | 'left' | 'right';
}

export const UniversalMedia: React.FC<UniversalMediaProps> = ({ 
  src, 
  className, 
  imageClassName,
  alt,
  onClick,
  onMouseEnter,
  onMouseLeave,
  playbackSpeed = 1,
  fit = 'cover',
  position = 'center',
}) => {
  const isVideo = src?.startsWith('data:video/') || 
                  src?.includes('.mp4') || 
                  src?.includes('.webm') || 
                  src?.includes('youtube.com') || 
                  src?.includes('vimeo.com');

  const positionClass = 
    position === 'top' ? 'object-top' :
    position === 'bottom' ? 'object-bottom' :
    position === 'left' ? 'object-left' :
    position === 'right' ? 'object-right' : 'object-center';

  if (isVideo) {
    return (
      <VideoPlayer 
        src={src} 
        className={cn(className, positionClass)} 
        onClick={onClick}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        playbackSpeed={playbackSpeed}
      />
    );
  }

  if (!src) return null;

  if (fit === 'smart' && !isVideo) {
    return (
      <div 
        className={cn("relative overflow-hidden flex items-center justify-center bg-stone-50", className)}
        onClick={onClick}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        {/* Background blur layer to fill the container without bars */}
        <img 
          src={src} 
          className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-25 scale-110"
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
        />
        {/* Main image - contained to show the whole subject */}
        <img 
          src={src} 
          className={cn("relative max-w-full max-h-full object-contain z-10", positionClass, imageClassName)} 
          alt={alt} 
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  return (
    <img 
      src={src} 
      className={cn(
        "w-full h-full",
        fit === 'cover' && "object-cover",
        fit === 'contain' && "object-contain",
        positionClass,
        className, 
        imageClassName
      )} 
      alt={alt} 
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      referrerPolicy="no-referrer"
    />
  );
};
