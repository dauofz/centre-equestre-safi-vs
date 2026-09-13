import React from 'react';

interface SectionLayoutProps {
  title: string;
  subtitle?: string;
  icon: any;
  children: React.ReactNode;
  sideContent?: React.ReactNode;
}

export const SectionLayout: React.FC<SectionLayoutProps> = ({ title, subtitle, icon: Icon, children, sideContent }) => (
  <div className="bg-white border border-stone-100 rounded-[48px] shadow-sm flex flex-col xl:flex-row min-h-[450px] overflow-hidden">
    <div className="flex-1 p-6 md:p-10 flex flex-col gap-8 overflow-visible">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-stone-50 flex items-center justify-center text-stone-400">
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <h4 className="text-3xl font-serif italic text-olive">{title}</h4>
          {subtitle && <p className="text-[10px] uppercase font-black tracking-widest text-stone-300 mt-1">{subtitle}</p>}
        </div>
      </div>
      <div className="flex-1 overflow-visible">
        {children}
      </div>
    </div>
    {sideContent && (
      <div className="xl:w-[350px] bg-stone-50 border-l border-stone-100 p-8 md:p-10 flex flex-col gap-8 shadow-inner">
        {sideContent}
      </div>
    )}
  </div>
);
