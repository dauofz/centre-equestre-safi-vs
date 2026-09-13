import React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';
import { HelpIcon } from '../modals/shared';

interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  help?: string;
  error?: string | null;
  children: React.ReactNode;
}

export const FormSelect = React.forwardRef<HTMLSelectElement, FormSelectProps>(
  ({ label, help, error, className, children, id, ...props }, ref) => {
    const selectId = id || `select-${label?.toLowerCase().replace(/\s+/g, '-')}`;

    return (
      <div className="space-y-2">
        {(label || help) && (
          <div className="flex items-center gap-2 mb-1">
            {label && (
              <label htmlFor={selectId} className="text-[10px] uppercase font-black tracking-widest text-olive/40">
                {label}
              </label>
            )}
            {help && <HelpIcon text={help} />}
          </div>
        )}
        <div className="relative group">
          <select
            id={selectId}
            ref={ref}
            className={cn(
              "w-full bg-[#FAFAF8] rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive appearance-none transition-all pr-12",
              error && "ring-2 ring-rose-500",
              className
            )}
            {...props}
          >
            {children}
          </select>
          <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-olive/20 pointer-events-none group-hover:text-gold/40 transition-colors" />
        </div>
        {error && (
          <p className="text-[10px] font-bold text-rose-500 mt-1">{error}</p>
        )}
      </div>
    );
  }
);

FormSelect.displayName = 'FormSelect';
