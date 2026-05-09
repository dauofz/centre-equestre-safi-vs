import React from 'react';
import { cn } from '../../lib/utils';

export const Button = ({ 
  children, 
  className, 
  variant = 'primary',
  size = 'default',
  ...props 
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { 
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline',
  size?: 'default' | 'sm' | 'lg' | 'icon'
}) => {
  const variants = {
    primary: 'bg-olive text-cream hover:bg-olive-light shadow-lg shadow-olive/10',
    secondary: 'bg-gold text-white hover:bg-gold/90 shadow-lg shadow-gold/20',
    ghost: 'hover:bg-sand text-ink',
    outline: 'border border-olive/20 text-olive hover:bg-sand'
  };

  const sizes = {
    default: 'px-8 py-3.5',
    sm: 'px-4 py-2 text-[9px]',
    lg: 'px-10 py-5',
    icon: 'p-2'
  };

  return (
    <button 
      className={cn(
        'rounded-full font-display text-[10px] uppercase tracking-[0.2em] font-bold transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};
