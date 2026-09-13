import React from 'react';
import { cn } from '../../../lib/utils';
import { Button } from '../../ui/Button';

interface MaintenanceCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  buttonLabel: string | React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  variant?: 'default' | 'gold';
}

export const MaintenanceCard: React.FC<MaintenanceCardProps> = ({
  icon,
  title,
  description,
  buttonLabel,
  onClick,
  disabled = false,
  variant = 'default',
}) => {
  return (
    <div
      className={cn(
        "p-8 rounded-[32px] space-y-6 shadow-sm transition-all",
        variant === 'gold'
          ? "bg-gold/5 border border-gold/10 hover:border-gold/30"
          : "bg-white border border-stone-100 hover:border-gold/20"
      )}
    >
      <div className="flex items-center gap-3">
        {icon}
        <h4 className="text-sm font-bold text-olive">{title}</h4>
      </div>
      <p className="text-[11px] text-olive/60 leading-relaxed">
        {description}
      </p>        <Button
        variant={variant === 'gold' ? 'secondary' : 'outline'}
        onClick={onClick}
        disabled={disabled}
        className="w-full text-[10px] uppercase font-black"
      >
        {buttonLabel}
      </Button>
    </div>
  );
};
