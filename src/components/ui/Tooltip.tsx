import React, { useState, useRef, useLayoutEffect, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';

interface TooltipProps {
  children: React.ReactNode;
  content: string;
  className?: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  maxWidth?: number;
}

export function Tooltip({ children, content, className, position = 'top', maxWidth = 280 }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [coords, setCoords] = useState({ top: -1000, left: -1000 });
  const [actualMaxWidth, setActualMaxWidth] = useState(maxWidth);
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const updatePosition = () => {
    if (!triggerRef.current || !isVisible) return;
    
    const triggerRect = triggerRef.current.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const margin = 12;
    const screenPadding = 20;

    // Try to find the closest modal or form container to respect its boundaries
    // We look for common modal classes or roles, prioritizing the outermost dialog
    const modal = triggerRef.current.closest('[role="dialog"]');
    const container = modal || 
                      triggerRef.current.closest('.bg-cream') ||
                      triggerRef.current.closest('.bg-white.rounded-3xl') ||
                      document.body;
    
    const containerRect = container.getBoundingClientRect();
    
    // Boundary logic: stay within the container with a safe margin
    const isBody = container === document.body;
    const innerPadding = isBody ? screenPadding : 24; // Increased margin for modals
    
    const boundaryLeft = Math.ceil(containerRect.left + innerPadding);
    const boundaryRight = Math.floor(containerRect.right - innerPadding);

    const maxAllowedWidth = Math.max(160, boundaryRight - boundaryLeft);
    const resolvedMaxWidth = Math.min(maxWidth, maxAllowedWidth);
    
    // Update state for rendering
    setActualMaxWidth(resolvedMaxWidth);
    
    // Measure width accurately using bounding client rect for sub-pixel precision
    const measuredRect = tooltipRef.current?.getBoundingClientRect();
    const measuredWidth = measuredRect?.width || Math.min(resolvedMaxWidth, 240);
    const measuredHeight = measuredRect?.height || 60;
    
    const tipWidth = Math.min(measuredWidth, resolvedMaxWidth);
    const tipHeight = measuredHeight;

    let left = triggerRect.left + (triggerRect.width / 2) - (tipWidth / 2);
    let top = triggerRect.top - tipHeight - margin;

    // Flip to bottom if no space at top
    if (top < screenPadding) {
      top = triggerRect.bottom + margin;
    }

    // Horizontal containment within the detected boundary
    if (left < boundaryLeft) {
      left = boundaryLeft;
    } else if (left + tipWidth > boundaryRight) {
      left = boundaryRight - tipWidth;
    }

    // Double check against viewport as absolute fallback
    if (left < screenPadding) left = screenPadding;
    if (left + tipWidth > viewportWidth - screenPadding) {
      left = viewportWidth - tipWidth - screenPadding;
    }

    // Vertical containment safety
    if (top + tipHeight > viewportHeight - screenPadding) {
      top = viewportHeight - tipHeight - screenPadding;
    }

    setCoords({ top: Math.round(top), left: Math.round(left) });
  };

  useLayoutEffect(() => {
    if (isVisible) {
      const handlePosition = () => {
        updatePosition();
      };
      
      handlePosition();
      const raf = requestAnimationFrame(handlePosition);
      window.addEventListener('scroll', handlePosition, true);
      window.addEventListener('resize', handlePosition);
      
      return () => {
        cancelAnimationFrame(raf);
        window.removeEventListener('scroll', handlePosition, true);
        window.removeEventListener('resize', handlePosition);
      };
    }
  }, [isVisible, content]);

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div 
      ref={triggerRef}
      className={cn("inline-flex items-center justify-center cursor-help", className)}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onClick={(e) => {
        e.stopPropagation();
        setIsVisible(!isVisible);
      }}
    >
      {children}
      {mounted && createPortal(
        <AnimatePresence mode="wait">
          {isVisible && content && (
            <motion.div
              key="tooltip-portal-final"
              ref={tooltipRef}
              initial={{ opacity: 0, scale: 0.98, y: 5 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 5 }}
              transition={{ duration: 0.12, ease: [0.23, 1, 0.32, 1] }}
              style={{ 
                position: 'fixed',
                top: coords.top,
                left: coords.left,
                maxWidth: actualMaxWidth,
                width: 'max-content',
                zIndex: 2100000, 
                pointerEvents: 'none',
                boxSizing: 'border-box'
              }}
              className="px-4 py-3 bg-zinc-900 border border-white/20 text-white text-[11.5px] font-bold rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] leading-relaxed text-center whitespace-normal break-words"
            >
              <div className="relative z-10">{content}</div>
              <div className="absolute inset-0 rounded-2xl bg-black/40 -z-10 blur-sm" />
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}
