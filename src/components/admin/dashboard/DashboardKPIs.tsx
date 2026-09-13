import React from 'react';
import { useTranslation } from 'react-i18next';
import { Icon } from '../../../components/ui/Icon';
import {
  DndContext, closestCorners,
  KeyboardSensor, PointerSensor, useSensor, useSensors,
  CSS, arrayMove, SortableContext, sortableKeyboardCoordinates, rectSortingStrategy, useSortable,
  restrictToWindowEdges
} from '../../../components/ui/DnDKit';
import { cn } from '../../../lib/utils';

const KPICard: React.FC<{ kpi: any }> = ({ kpi }) => (
  <div className="bg-white border border-stone-100 p-8 rounded-[32px] shadow-sm hover:shadow-md transition-all group flex flex-col gap-5 h-full">
    <div className="flex justify-between items-start">
      <div className="w-14 h-14 rounded-2xl bg-stone-50 flex items-center justify-center text-stone-400 group-hover:bg-olive group-hover:text-cream transition-all duration-500">
        <kpi.icon className="w-7 h-7" />
      </div>
      <div className={cn(
        "px-3 py-1 rounded-full text-[10px] font-black tracking-wider flex items-center gap-1.5",
        kpi.trend === 'up' ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
      )}>
        {kpi.trend === 'up' ? <Icon name="ArrowUpRight" className="w-3.5 h-3.5" /> : <Icon name="ArrowDownRight" className="w-3.5 h-3.5" />}
        {kpi.change}
      </div>
    </div>
    <div>
      <p className="text-stone-400 text-[10px] uppercase font-black tracking-[0.2em] mb-1">{kpi.title}</p>
      <h3 className="text-3xl font-serif italic text-olive">{kpi.value}</h3>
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
      <KPICard kpi={kpi} />
    </div>
  );
};

interface KPISectionProps {
  orderedKPIs: any[];
  kpiCols: number;
  setKpiCols: (cols: number) => void;
  setKpiOrder: (order: string[]) => void;
}

export const KPISection: React.FC<KPISectionProps> = ({ orderedKPIs, kpiCols, setKpiCols, setKpiOrder }) => {
  const { t } = useTranslation();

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

  const gridCols = kpiCols === 2 ? "grid-cols-1 sm:grid-cols-2" : kpiCols === 3 ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-[10px] uppercase font-black tracking-widest text-stone-300">
          {t('dashboard.kpiTitle') || 'Indicateurs de performance réorganisables'}
        </p>
        <div className="flex items-center gap-3">
          <span className="text-[9px] font-black uppercase text-stone-400">Colonnes :</span>
          <div className="flex bg-stone-50 p-1 rounded-xl">
            {[2, 3, 4].map(cols => (
              <button key={cols} onClick={() => setKpiCols(cols)}
                className={cn("w-8 h-8 rounded-lg flex items-center justify-center transition-all text-[10px] font-bold",
                  kpiCols === cols ? "bg-white text-olive shadow-sm" : "text-stone-300 hover:text-stone-500")}>
                {cols}
              </button>
            ))}
          </div>
        </div>
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd} modifiers={[restrictToWindowEdges]}>
        <SortableContext items={orderedKPIs.map((k: any) => k.id)} strategy={rectSortingStrategy}>
          <div className={cn("grid gap-6 transition-all duration-500", gridCols)}>
            {orderedKPIs.map((kpi: any) => (
              <SortableKPI key={kpi.id} kpi={kpi} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
};