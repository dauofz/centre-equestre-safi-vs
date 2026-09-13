import React from 'react';
import { cn } from '../../lib/utils';

interface ToggleSwitchProps {
  enabled: boolean;
  onChange: (value: boolean) => void;
  label?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
  activeColor?: string;
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  enabled,
  onChange,
  label,
  disabled = false,
  size = 'md',
  activeColor = 'bg-gold',
}) => {
  const heights = { sm: 'h-6', md: 'h-8' };
  const widths = { sm: 'w-10', md: 'w-14' };
  const knobs = { sm: 'w-4 h-4', md: 'w-6 h-6' };
  const translates = { sm: 'translate-x-4', md: 'translate-x-6' };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!enabled)}
      className={cn(
        "flex items-center gap-3 group",
        disabled && "opacity-50 cursor-not-allowed"
      )}
    >
      <div className={cn(
        "rounded-full transition-all relative shrink-0 flex items-center px-1",
        heights[size],
        widths[size],
        enabled ? activeColor : "bg-olive/10",
        !disabled && "cursor-pointer"
      )}>
        <div className={cn(
          "absolute bg-white rounded-full shadow-md transition-all",
          knobs[size],
          enabled ? translates[size] : "left-1"
        )} />
      </div>
      {label && (
        <span className="text-[9px] font-black uppercase text-olive/60 group-hover:text-olive/80 transition-colors">
          {label}
        </span>
      )}
    </button>
  );
};
