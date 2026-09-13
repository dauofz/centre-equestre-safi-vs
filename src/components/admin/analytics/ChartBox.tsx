import React from 'react';
import { cn } from '../../../lib/utils';

interface ChartBoxProps {
  title: string;
  description?: string;
  icon?: any;
  children: React.ReactNode;
  className?: string;
}

export const ChartBox: React.FC<ChartBoxProps> = ({ title, description, icon: Icon, children, className }) => (
  <div className={cn("bg-white border border-stone-100 p-8 rounded-[48px] shadow-sm flex flex-col gap-6", className)}>
    <div className="flex items-center gap-4">
      {Icon && (
        <div className="w-10 h-10 rounded-xl bg-stone-50 flex items-center justify-center text-stone-400">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <div>
        <h4 className="text-xl font-serif italic text-olive">{title}</h4>
        {description && <p className="text-[10px] uppercase font-black tracking-widest text-stone-300 mt-0.5">{description}</p>}
      </div>
    </div>
    <div className="flex-1 min-h-0">
      {children}
    </div>
  </div>
);
