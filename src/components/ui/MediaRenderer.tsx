import React from 'react';
import { VideoPlayer } from './VideoPlayer';
import { cn } from '../../lib/utils';

interface MediaRendererProps {
  src: string;
  metadata?: any;
  className?: string;
  imgClassName?: string;
  alt?: string;
  onClick?: () => void;
  onHover?: (hover: boolean) => void;
}

export const isVideo = (src: string) => {
  return src?.startsWith('data:video/') || 
         src?.startsWith('blob:') || 
         src?.includes('.mp4') || 
         src?.includes('youtube.com') || 
         src?.includes('vimeo.com');
};

export const MediaRenderer: React.FC<MediaRendererProps> = ({
  src,
  metadata,
  className,
  imgClassName,
  alt = "Media content",
  onClick,
  onHover
}) => {
  const isVid = isVideo(src);

  return (
    <div 
      className={cn("relative overflow-hidden", className)}
      onMouseEnter={() => onHover?.(true)}
      onMouseLeave={() => onHover?.(false)}
      onClick={onClick}
    >
      {isVid ? (
        <VideoPlayer 
          src={src} 
          metadata={metadata} 
          className="w-full h-full" 
          autoPlay={true}
          loop={true}
          muted={true}
          resetOnExit={true}
        />
      ) : src ? (
        <img 
          src={src} 
          alt={alt} 
          className={cn("w-full h-full object-cover", imgClassName)} 
          referrerPolicy="no-referrer"
        />
      ) : null}
    </div>
  );
};
