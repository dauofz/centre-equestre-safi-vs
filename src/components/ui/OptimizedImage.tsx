import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { cn } from '../../lib/utils';

interface OptimizedImageProps {
  src?: string;
  alt?: string;
  className?: string;
  containerClassName?: string;
  aspectRatio?: 'auto' | 'square' | 'video' | 'portrait';
  priority?: boolean;
}

export const OptimizedImage: React.FC<OptimizedImageProps> = ({ 
  src, 
  alt = "", 
  className, 
  containerClassName,
  aspectRatio = 'auto',
  priority = false,
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const aspectRatioClass = {
    auto: '',
    square: 'aspect-square',
    video: 'aspect-video',
    portrait: 'aspect-[3/4]'
  }[aspectRatio];

  return (
    <div className={cn("relative overflow-hidden bg-stone-100", aspectRatioClass, containerClassName)}>
      {/* Skeleton / Shimmer */}
      <AnimatePresence>
        {!isLoaded && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-0 bg-stone-100"
          >
            <motion.div 
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ 
                repeat: Infinity, 
                duration: 1.5, 
                ease: "linear" 
              }}
              className="w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {src ? (
        <motion.img
          src={src}
          alt={alt}
          onLoad={() => setIsLoaded(true)}
          initial={{ opacity: 0 }}
          animate={{ opacity: isLoaded ? 1 : 0 }}
          transition={{ duration: prefersReducedMotion ? 0.3 : 0.8, ease: "easeOut" }}
          className={cn(
            "w-full h-full object-cover",
            (!prefersReducedMotion && !isLoaded) ? "scale-105" : "scale-100 transition-transform duration-700",
            className
          )}
          loading={priority ? undefined : "lazy"}
          {...(priority ? { fetchPriority: "high" } as any : {})}
          referrerPolicy="no-referrer"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-stone-300">
           {/* Fallback Icon placeholder if needed */}
        </div>
      )}
    </div>
  );
};
