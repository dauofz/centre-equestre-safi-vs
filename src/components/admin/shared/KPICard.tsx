import React from 'react';
import { ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';
import { cn } from '../../../lib/utils';

interface KPICardProps {
  title: string;
  value: string | number;
  trend: string;
  icon: any;
  suffix?: string;
  change?: string;
  trendType?: 'up' | 'down';
  color?: string;
}

export const KPICard: React.FC<KPICardProps> = ({ 
  title, value, trend, icon: Icon, suffix, change, trendType, color = "olive" 
}) => {
  const isPositive = trend.startsWith('+') || trend === 'Stable' || trendType === 'up';
  
  return (
    <div className="bg-white p-6 rounded-[32px] border border-stone-100 shadow-sm flex flex-col gap-5 hover:shadow-md transition-all group h-full">
      <div className="flex justify-between items-start">
        <div className={cn(
          "w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 bg-stone-50 text-stone-400 group-hover:bg-olive group-hover:text-cream",
          color !== 'olive' && `group-hover:bg-${color}`
        )}>
          <Icon className="w-7 h-7" />
        </div>
        <div className={cn(
          "px-3 py-1 rounded-full text-[10px] font-black tracking-wider flex items-center gap-1.5",
          isPositive ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
        )}>
          {trend.startsWith('+') || trendType === 'up' ? <ArrowUpRight className="w-3.5 h-3.5" /> : (trend === 'Stable' ? <Activity className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />)}
          {change || trend.replace('+', '').replace('-', '')}
        </div>
      </div>
      <div>
        <p className="text-stone-400 text-[10px] uppercase font-black tracking-[0.2em] mb-1">{title}</p>
        <div className="flex items-baseline gap-1">
          <h3 className="text-3xl font-serif italic text-olive">{value}</h3>
          {suffix && <span className="text-sm font-bold text-olive/30">{suffix}</span>}
        </div>
      </div>
    </div>
  );
};
