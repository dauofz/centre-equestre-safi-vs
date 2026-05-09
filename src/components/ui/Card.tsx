import React from 'react';
import { cn } from '../../lib/utils';

export const Card = ({ children, className, ...props }: { children: React.ReactNode, className?: string } & React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('bg-white rounded-[40px] p-8 shadow-sm border border-black/[0.03]', className)} {...props}>
    {children}
  </div>
);
