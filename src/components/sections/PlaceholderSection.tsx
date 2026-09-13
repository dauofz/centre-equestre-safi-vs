import React from 'react';
import { ActiveSection } from '../../types/showcase';
import { SECTION_TYPE_LABELS } from '../../constants/showcase';

const PlaceholderSection: React.FC<{ section: ActiveSection }> = ({ section }) => {
  const items = section.content.items || [];

  return (
    <section className="py-24 px-12 text-center bg-white border-b border-stone-100">
      <div className="max-w-4xl mx-auto space-y-6">
        <span className="text-[10px] font-black tracking-widest text-gold uppercase">{SECTION_TYPE_LABELS[section.type] || 'Section'}</span>
        <h2 className="text-4xl font-serif italic text-olive">{section.content.title}</h2>
        {section.content.subtitle && <p className="text-lg text-olive/40">{section.content.subtitle}</p>}
        
        {items.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-8">
            {items.map((item, idx) => (
              <div key={idx} className="p-4 bg-stone-50 rounded-2xl border border-stone-100">
                <p className="text-[10px] font-black uppercase text-olive/40 mb-1">Item {idx + 1}</p>
                <p className="font-bold text-olive">{item.title || 'Sans titre'}</p>
              </div>
            ))}
          </div>
        )}

        <div className="h-64 bg-stone-50 rounded-[40px] flex flex-col items-center justify-center border border-dashed border-stone-200 mt-8">
          <p className="italic text-olive/20 mb-2">Section en cours d'implémentation visuelle</p>
          <p className="text-[8px] font-black uppercase tracking-[0.2em] text-gold">Section provisoire</p>
        </div>
      </div>
    </section>
  );
};

export default PlaceholderSection;
