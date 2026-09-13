import React from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../../lib/utils';

interface ArchiveTab {
  id: string;
  label: string;
  icon: any;
  count: number;
  collection: string;
}

interface ArchiveTabBarProps {
  tabs: readonly ArchiveTab[];
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const ArchiveTabBar: React.FC<ArchiveTabBarProps> = ({ tabs, activeTab, onTabChange }) => {
  const { t } = useTranslation();
  const tabsRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const activeElement = tabsRef.current?.querySelector(`[data-active="true"]`);
    if (activeElement && tabsRef.current) {
      const container = tabsRef.current;
      const scrollLeft = (activeElement as HTMLElement).offsetLeft - (container.offsetWidth / 2) + ((activeElement as HTMLElement).offsetWidth / 2);
      container.scrollTo({ left: scrollLeft, behavior: 'smooth' });
    }
  }, [activeTab]);

  return (
    <div ref={tabsRef} className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-6 -mx-2 px-2 border-b border-olive/5 mb-8">
      {tabs.map(tab => (
        <button
          key={tab.id}
          data-active={activeTab === tab.id}
          onClick={() => onTabChange(tab.id)}
          className={cn(
            "flex-shrink-0 px-6 py-3 rounded-2xl btn-text flex items-center gap-3 transition-all",
            activeTab === tab.id
              ? "bg-olive text-white shadow-lg"
              : "bg-white/50 text-olive/40 hover:bg-white hover:text-olive"
          )}
        >
          <tab.icon className={cn("w-4 h-4", activeTab === tab.id ? "text-gold" : "text-olive/20")} />
          <span className="whitespace-nowrap">{tab.label}</span>
          <span className={cn(
            "px-2 py-0.5 rounded-full text-[10px] font-black",
            activeTab === tab.id ? "bg-white/10 text-white" : "bg-olive/5 text-olive/40"
          )}>
            {tab.count}
          </span>
        </button>
      ))}
    </div>
  );
};
