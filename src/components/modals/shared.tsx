import React from 'react';
import { HelpCircle } from 'lucide-react';
import { Tooltip } from '../ui/Tooltip';

export const HelpIcon = ({ text }: { text: string }) => (
  <Tooltip content={text} position="top" maxWidth={300}>
    <div className="p-1.5 -m-1.5 rounded-full hover:bg-gold/10 transition-colors cursor-help">
      <HelpCircle className="w-3.5 h-3.5 text-gold/60 hover:text-gold transition-all shrink-0" />
    </div>
  </Tooltip>
);

export const FormSection = ({ title, icon: Icon, children, help }: { title: string; icon: any; children: React.ReactNode; help?: string }) => (
  <div className="space-y-6">
    <div className="flex items-center gap-3 border-b border-olive/5 pb-2">
      <div className="w-6 h-6 rounded-lg bg-stone-100 flex items-center justify-center text-stone-400">
        <Icon className="w-3.5 h-3.5" />
      </div>
      <div className="flex-1 flex items-center justify-between">
        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-olive/60">{title}</h4>
        {help && <HelpIcon text={help} />}
      </div>
    </div>
    {children}
  </div>
);
