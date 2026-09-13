import React from 'react';
import { useSortable, CSS } from '../../ui/DnDKit';
import { Icon } from '../../ui/Icon';
import { KPICard } from './KPICard';

export const SortableKPI: React.FC<{ kpi: any }> = ({ kpi }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: kpi.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
    opacity: isDragging ? 0.3 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="relative group cursor-grab active:cursor-grabbing">
      <div className="absolute top-4 right-4 p-2 opacity-0 group-hover:opacity-100 transition-opacity text-stone-300 hover:text-olive z-10">
        <Icon name="GripVertical" className="w-4 h-4" />
      </div>
      <KPICard 
        title={kpi.title} 
        value={kpi.value} 
        trend={kpi.trend} 
        icon={kpi.icon} 
        suffix={kpi.suffix} 
        change={kpi.change}
        trendType={kpi.trendType}
        color={kpi.color} 
      />
    </div>
  );
};
