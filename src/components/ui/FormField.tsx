import React from 'react';
import { cn } from '../../lib/utils';
import { HelpIcon } from '../modals/shared';

interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  help?: string;
  error?: string | null;
  required?: boolean;
}

export const FormField = React.forwardRef<HTMLInputElement, FormFieldProps>(
  ({ label, help, error, required, className, id, ...props }, ref) => {
    const inputId = id || `field-${label.toLowerCase().replace(/\s+/g, '-')}`;

    return (
      <div className="space-y-2">
        {(label || help) && (
          <div className="flex items-center gap-2 mb-1">
            <label htmlFor={inputId} className="text-[10px] uppercase font-black tracking-widest text-olive/40">
              {label}
              {required && <span className="text-gold ml-1">*</span>}
            </label>
            {help && <HelpIcon text={help} />}
          </div>
        )}
        <input
          id={inputId}
          ref={ref}
          className={cn(
            "w-full bg-[#FAFAF8] rounded-2xl border-none focus:ring-2 focus:ring-gold py-4 px-5 font-bold text-olive transition-all",
            error && "ring-2 ring-rose-500",
            className
          )}
          {...props}
        />
        {error && (
          <p className="text-[10px] font-bold text-rose-500 mt-1">{error}</p>
        )}
      </div>
    );
  }
);

FormField.displayName = 'FormField';
