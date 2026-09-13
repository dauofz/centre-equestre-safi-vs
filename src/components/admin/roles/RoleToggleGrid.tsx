import React from 'react';
import { cn } from '../../../lib/utils';

interface ToggleItem {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}

interface RoleToggleGridProps {
  items: ToggleItem[];
  selected: string[];
  onToggle: (id: string) => void;
  variant?: 'vertical' | 'horizontal';
}

export const RoleToggleGrid: React.FC<RoleToggleGridProps> = ({
  items,
  selected,
  onToggle,
  variant = 'vertical',
}) => {
  return (
    <div
      className={cn(
        variant === 'vertical'
          ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4'
          : 'grid grid-cols-2 sm:grid-cols-3 gap-4'
      )}
    >
      {items.map(item => (
        <button
          key={item.id}
          type="button"
          onClick={() => onToggle(item.id)}
          className={cn(
            'p-4 rounded-3xl border-2 transition-all',
            variant === 'vertical'
              ? 'flex flex-col items-center gap-3'
              : 'flex items-center gap-3',
            selected.includes(item.id)
              ? 'bg-white border-gold text-gold shadow-lg'
              : 'bg-white/50 border-transparent text-olive/30 grayscale opacity-60'
          )}
        >
          {item.icon && (
            <item.icon
              className={variant === 'vertical' ? 'w-6 h-6' : 'w-5 h-5 shrink-0'}
            />
          )}
          <span
            className={cn(
              'font-black uppercase text-center leading-tight',
              variant === 'vertical' ? 'text-[10px]' : 'text-[10px] text-left'
            )}
          >
            {item.label}
          </span>
        </button>
      ))}
    </div>
  );
};
