import React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../../lib/utils';

interface StockCategoriesBarProps {
  activeCategory: string;
  onCategoryChange: (category: string) => void;
}

export const StockCategoriesBar: React.FC<StockCategoriesBarProps> = ({
  activeCategory,
  onCategoryChange,
}) => {
  const { t } = useTranslation();
  const tabsRef = React.useRef<HTMLDivElement>(null);

  // Auto-center active category
  React.useEffect(() => {
    const activeElement = tabsRef.current?.querySelector(`[data-active="true"]`);
    if (activeElement && tabsRef.current) {
      const container = tabsRef.current;
      const scrollLeft = (activeElement as HTMLElement).offsetLeft - (container.offsetWidth / 2) + ((activeElement as HTMLElement).offsetWidth / 2);
      container.scrollTo({ left: scrollLeft, behavior: 'smooth' });
    }
  }, [activeCategory]);

  const categories = [
    { id: 'all', label: t('allCategories') },
    { id: 'alimentation', label: t('stockCat.alimentation') },
    { id: 'litiere', label: t('stockCat.litiere') },
    { id: 'sellerie', label: t('stockCat.sellerie') },
    { id: 'soins', label: t('stockCat.soins') },
    { id: 'pansage', label: t('stockCat.pansage') },
    { id: 'horsewear', label: t('stockCat.horsewear') },
    { id: 'entretien', label: t('stockCat.entretien') },
    { id: 'clotures', label: t('stockCat.clotures') },
    { id: 'pret', label: t('stockCat.pret') },
    { id: 'revente', label: t('stockCat.revente') },
  ];

  return (
    <div ref={tabsRef} className="flex overflow-x-auto no-scrollbar gap-2 mb-8 pb-2">
      {categories.map((cat) => (
        <button
          key={cat.id}
          data-active={activeCategory === cat.id}
          onClick={() => onCategoryChange(cat.id)}
          className={cn(
            "px-6 py-3 rounded-2xl whitespace-nowrap text-[10px] uppercase font-black tracking-widest transition-all",
            activeCategory === cat.id 
              ? "bg-olive text-cream shadow-lg shadow-olive/10" 
              : "bg-olive/5 text-olive/40 hover:bg-olive/10 hover:text-olive/60"
          )}
        >
          {cat.label}
        </button>
      ))}
    </div>
  );
};
