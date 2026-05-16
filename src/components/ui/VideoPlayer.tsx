import React from 'react';
import { Play, Pause, RotateCcw, FastForward } from 'lucide-react';
import { cn } from '../../lib/utils';

interface VideoPlayerProps {
  src: string;
  className?: string;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  onFinished?: () => void;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  resetOnExit?: boolean;
  metadata?: any;
  playbackSpeed?: number;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  src,
  className,
  autoPlay = true,
  loop = true,
  muted = true,
  onClick,
  onMouseEnter,
  onMouseLeave,
  resetOnExit = true,
  metadata,
  playbackSpeed = 1
}) => {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            video.play().catch(() => {});
            setIsPlaying(true);
          } else {
            video.pause();
            if (resetOnExit) {
              video.currentTime = 0;
            }
            setIsPlaying(false);
          }
        });
      },
      { 
        threshold: 0.1, // Trigger earlier 
        rootMargin: '50px' // Pre-start
      }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [resetOnExit, src]);

  React.useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const p = (videoRef.current.currentTime / videoRef.current.duration) * 100;
      setProgress(p);
    }
  };

  const reset = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  return (
    <div 
      ref={containerRef}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={cn("relative group bg-black overflow-hidden", className)}
    >
      <video
        ref={videoRef}
        src={src}
        className={cn(
          "w-full h-full",
          metadata?.fit === 'contain' ? "object-contain" : "object-cover"
        )}
        muted={muted}
        loop={loop}
        playsInline
        onTimeUpdate={handleTimeUpdate}
      />

      {/* Simplified Overlay Controls - No speed control here per user request */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 p-4">
        <div className="space-y-3">
          {/* Progress Bar */}
          <div className="h-0.5 w-full bg-white/20 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gold transition-[width]" 
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button 
                onClick={(e) => { e.stopPropagation(); togglePlay(); }}
                className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                title={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); reset(); }}
                className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                title="Reset"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
            
            {playbackSpeed !== 1 && (
              <span className="text-[10px] font-black text-white/60 bg-black/40 px-2 py-0.5 rounded-md border border-white/5">
                {playbackSpeed}x
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
