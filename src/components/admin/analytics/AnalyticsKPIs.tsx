import React from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../../ui/Icon';
import {
  DndContext, closestCorners, KeyboardSensor, PointerSensor, useSensor, useSensors
} from '../../../ui/DnDKit';
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates, rectSortingStrategy, useSortable
} from '../../../ui/DnDKit';
import { CSS } from '../../../ui/DnDKit';
import { restrictToWindowEdges } from '../../../ui/DnDKit';
import { cn } from '../../../lib/utils';

const KPICard: React.FC<{
  title: string; value: string | number; trend: string;
  icon: React.ElementType; suffix?: string; color?: string;
}> = ({ title, value, trend, icon: Icon, suffix, color = "olive" }) => (
  <div className="bg-white p-6 rounded-2xl border border-stone-100 shadow-sm flex flex-col gap-3 hover:shadow-md transition-all group h-full">
    <div className="flex justify-between items-start">
      <div className="p-2.5 rounded-xl bg-stone-50 text-stone-400 group-hover:bg-olive group-hover:text-cream transition-colors">
        <Icon className="w-5 h-5" />
      </div>
      <div className={cn(
        "flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full",
        trend.startsWith('+') || trend === 'Stable' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
      )}>
        {trend.startsWith('+') ? <Icon name="ArrowUpRight" className="w-3 h-3" /> : (trend === 'Stable' ? <Icon name="Activity" className="w-3 h-3" /> : <Icon name="ArrowDownRight" className="w-3 h-3" />)}
        {trend.replace('+', '').replace('-', '')}
      </div>
    </div>
    <div>
      <p className="text-[10px] uppercase font-black tracking-widest text-stone-400 mb-1">{title}</p>
      <div className="flex items-baseline gap-1">
        <h3 className="text-2xl font-bold text-stone-800">{value}</h3>
        {suffix && <span className="text-sm font-medium text-stone-400">{suffix}</span>}
      </div>
    </div>
  </div>
);

const SortableKPI: React.FC<{ kpi: any }> = ({ kpi }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: kpi.id });
  const style = { transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 50 : 'auto', opacity: isDragging ? 0.3 : 1 };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="relative group cursor-grab active:cursor-grabbing">
      <div className="absolute top-4 right-4 p-2 opacity-0 group-hover:opacity-100 transition-opacity text-stone-300 hover:text-olive z-10">
        <Icon name="GripVertical" className="w-4 h-4" />
      </div>
      <KPICard title={kpi.title} value={kpi.value} trend={kpi.trend} icon={kpi.icon} suffix={kpi.suffix} color={kpi.color} />
    </div>
  );
};

interface AnalyticsKPIsProps {
  orderedKPIs: any[];
  kpiCols: number;
  setKpiOrder: (order: string[]) => void;
}

export const AnalyticsKPIs: React.FC<AnalyticsKPIsProps> = ({ orderedKPIs, kpiCols, setKpiOrder }) => {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = orderedKPIs.findIndex((item: any) => item.id === active.id);
      const newIndex = orderedKPIs.findIndex((item: any) => item.id === over.id);
      setKpiOrder(arrayMove(orderedKPIs.map((k: any) => k.id), oldIndex, newIndex));
    }
  };

  const gridCols = kpiCols === 3
    ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
    : kpiCols === 4
    ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6";

  return (
    <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd} modifiers={[restrictToWindowEdges]}>
      <SortableContext items={orderedKPIs.map((k: any) => k.id)} strategy={rectSortingStrategy}>
        <div className={cn("grid gap-4 transition-all duration-500", gridCols)}>
          {orderedKPIs.map((kpi: any) => (
            <SortableKPI key={kpi.id} kpi={kpi} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
};
