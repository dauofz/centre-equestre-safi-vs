import React from 'react';
import { VideoPlayer } from './VideoPlayer';

interface UniversalMediaProps {
  src: string;
  className?: string;
  alt?: string;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  playbackSpeed?: number;
}

export const UniversalMedia: React.FC<UniversalMediaProps> = ({ 
  src, 
  className, 
  alt,
  onClick,
  onMouseEnter,
  onMouseLeave,
  playbackSpeed = 1
}) => {
  const isVideo = src?.startsWith('data:video/') || 
                  src?.includes('.mp4') || 
                  src?.includes('.webm') || 
                  src?.includes('youtube.com') || 
                  src?.includes('vimeo.com');

  if (isVideo) {
    return (
      <VideoPlayer 
        src={src} 
        className={className} 
        onClick={onClick}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        playbackSpeed={playbackSpeed}
      />
    );
  }

  return (
    <img 
      src={src} 
      className={className} 
      alt={alt} 
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      referrerPolicy="no-referrer"
    />
  );
};
