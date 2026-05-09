import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle, X, Info } from 'lucide-react';
import { cn } from '../../lib/utils';

export type NotificationType = 'success' | 'error' | 'info';

interface NotificationProps {
  message: string;
  type?: NotificationType;
  duration?: number;
  onClose: () => void;
}

export const Notification: React.FC<NotificationProps> = ({ 
  message, 
  type = 'success', 
  duration = 5000, 
  onClose 
}) => {
  useEffect(() => {
    const timer = setTimeout(() => onClose(), duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const icons = {
    success: <CheckCircle2 className="w-6 h-6 text-emerald-500" />,
    error: <AlertCircle className="w-6 h-6 text-rose-500" />,
    info: <Info className="w-6 h-6 text-blue-500" />
  };

  const bgColors = {
    success: "bg-emerald-50/90 border-emerald-100",
    error: "bg-rose-50/90 border-rose-100",
    info: "bg-blue-50/90 border-blue-100"
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      className="fixed inset-0 z-[20000] flex items-center justify-center p-4 pointer-events-none"
    >
      <div className={cn(
        "pointer-events-auto min-w-[320px] max-w-md bg-white/95 backdrop-blur-xl border p-6 rounded-[32px] shadow-2xl flex items-center gap-4",
        bgColors[type]
      )}>
        <div className="shrink-0">{icons[type]}</div>
        <div className="flex-1">
          <p className="text-sm font-bold text-olive leading-tight">{message}</p>
        </div>
        <button 
          onClick={onClose}
          className="w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4 text-olive/40" />
        </button>
      </div>
    </motion.div>
  );
};
