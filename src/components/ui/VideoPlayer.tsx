import React from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX } from 'lucide-react';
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
  const userPausedRef = React.useRef(false);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isMuted, setIsMuted] = React.useState(muted);
  const [progress, setProgress] = React.useState(0);

  const toggleMute = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setIsMuted(prev => {
      const next = !prev;
      if (videoRef.current) {
        videoRef.current.muted = next;
      }
      return next;
    });
  };

  React.useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (!userPausedRef.current) {
              video.play().catch(() => {});
              setIsPlaying(true);
            }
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

  // Clean up playback and audio on component unmount
  React.useEffect(() => {
    return () => {
      if (videoRef.current) {
        try {
          videoRef.current.pause();
          videoRef.current.muted = true;
          videoRef.current.currentTime = 0;
        } catch {
          // ignore
        }
      }
    };
  }, []);

  React.useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (!video.paused) {
      video.pause();
      setIsPlaying(false);
      userPausedRef.current = true;
    } else {
      video.play().catch(() => {});
      setIsPlaying(true);
      userPausedRef.current = false;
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
      userPausedRef.current = false;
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
        muted={isMuted}
        loop={loop}
        playsInline
        onTimeUpdate={handleTimeUpdate}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          if (onFinished) onFinished();
        }}
      />

      {/* Quick unmute pill on hover */}
      <button
        type="button"
        onClick={toggleMute}
        className="absolute top-3 right-3 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/70 hover:bg-black/90 backdrop-blur-md text-white text-[10px] font-bold border border-white/20 hover:border-gold/50 transition-all opacity-0 group-hover:opacity-100 shadow-xl cursor-pointer"
        title={isMuted ? "Activer le son" : "Couper le son"}
        aria-label={isMuted ? "Activer le son" : "Couper le son"}
      >
        {isMuted ? (
          <>
            <VolumeX className="w-3.5 h-3.5 text-white/80" />
            <span>Activer le son</span>
          </>
        ) : (
          <>
            <Volume2 className="w-3.5 h-3.5 text-gold animate-pulse" />
            <span className="text-gold">Son activé</span>
          </>
        )}
      </button>

      {/* Simplified Overlay Controls */}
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
                type="button"
                onClick={(e) => { e.stopPropagation(); togglePlay(); }}
                className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                title={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>
              <button 
                type="button"
                onClick={(e) => { e.stopPropagation(); reset(); }}
                className="w-8 h-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                title="Reset"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button 
                type="button"
                onClick={toggleMute}
                className={cn(
                  "w-8 h-8 rounded-full backdrop-blur-md flex items-center justify-center transition-all duration-300",
                  isMuted ? "bg-white/10 text-white hover:bg-white/20" : "bg-gold/25 text-gold border border-gold/40 shadow-sm shadow-gold/20"
                )}
                title={isMuted ? "Activer le son" : "Couper le son"}
                aria-label={isMuted ? "Activer le son" : "Couper le son"}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 animate-pulse" />}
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
