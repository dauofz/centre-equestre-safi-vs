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

const AlertItem: React.FC<{ alert: any; onEdit: any; members: any[] }> = ({ alert, onEdit, members }) => (
  <div className={cn(
    "flex flex-col p-8 rounded-[32px] bg-white border transition-all hover:shadow-xl group min-h-[200px] h-full",
    alert.severity === 'critical' ? "border-rose-100 bg-rose-50/5" : "border-stone-100"
  )}>
    <div className="flex justify-between items-center mb-6">
      <span className="text-[9px] uppercase font-black tracking-[0.2em] text-stone-400 flex items-center gap-2">
        <Icon name="Clock" className="w-3.5 h-3.5" /> {alert.date}
      </span>
      {alert.severity === 'critical' && (
        <span className="px-2.5 py-1 rounded-full bg-rose-600 text-white text-[7px] font-black uppercase">Urgent</span>
      )}
    </div>
    <div className="flex-1 space-y-2 mb-8">
      <div className="flex justify-between items-start gap-4">
        <h6 className="text-sm font-bold text-olive line-clamp-2">{alert.label.split(' - ')[0]}</h6>
        {alert.amount && <span className="text-sm font-black text-rose-600 whitespace-nowrap">{alert.amount.toLocaleString()} DH</span>}
      </div>
      <p className="text-xs text-stone-400 leading-relaxed italic">{alert.label.split(' - ')[1] || alert.label}</p>
    </div>
    <div className="flex items-center gap-2 pt-6 border-t border-stone-50 mt-auto">
      <Button onClick={(e) => { e.stopPropagation(); window.open(`https://wa.me/${alert.memberPhone?.replace(/\+/g, '')}`, '_blank'); }}
        className="flex-1 py-3.5 rounded-2xl bg-emerald-600 text-white text-[9px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20">
        <Icon name="MessageCircle" className="w-4 h-4" /> WhatsApp
      </Button>
      <button onClick={(e) => { e.stopPropagation(); if (alert.memberEmail) window.location.href = `mailto:${alert.memberEmail}`; }}
        className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all flex items-center justify-center border border-blue-100" title="Email">
        <Icon name="Mail" className="w-4 h-4" />
      </button>
      <button onClick={(e) => { e.stopPropagation(); const m = members.find((member: any) => member.uid === alert.memberId); if (m) onEdit(m); }}
        className="w-12 h-12 rounded-2xl bg-stone-50 text-stone-400 hover:bg-gold hover:text-white transition-all flex items-center justify-center border border-stone-100" title="Éditer">
        <Icon name="Edit" className="w-4 h-4" />
      </button>
    </div>
  </div>
);

const SortableAlert: React.FC<{ alert: any; onEdit: any; members: any[] }> = ({ alert, onEdit, members }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: alert.id });
  const style = { transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 50 : 'auto', opacity: isDragging ? 0.3 : 1 };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="relative group cursor-grab active:cursor-grabbing">
      <div className="absolute top-4 right-4 p-2 opacity-0 group-hover:opacity-100 transition-opacity text-stone-300 hover:text-olive z-10">
        <Icon name="GripVertical" className="w-4 h-4" />
      </div>
      <AlertItem alert={alert} onEdit={onEdit} members={members} />
    </div>
  );
};

interface AlertsSectionProps {
  filteredAlerts: any[];
  alertCols: number;
  setAlertCols: (cols: number) => void;
  alertFilter: string;
  setAlertFilter: (filter: any) => void;
  setAlertOrder: (order: string[]) => void;
  onEditMember: (m: any) => void;
  members: any[];
}

export const AlertsSection: React.FC<AlertsSectionProps> = ({
  filteredAlerts, alertCols, setAlertCols, alertFilter, setAlertFilter,
  setAlertOrder, onEditMember, members
}) => {
  const { t } = useTranslation();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (active.id !== over?.id) {
      const oldIndex = filteredAlerts.findIndex((item: any) => item.id === active.id);
      const newIndex = filteredAlerts.findIndex((item: any) => item.id === over.id);
      setAlertOrder(arrayMove(filteredAlerts.map((a: any) => a.id), oldIndex, newIndex));
    }
  };

  const filterBtns = [
    { id: 'all', label: t('dashboard.all') || 'Toutes' },
    { id: 'horses', label: t('dashboard.health') || 'Santé' },
    { id: 'finance', label: t('dashboard.finance') || 'Finances' },
    { id: 'stock', label: t('dashboard.stock') || 'Stocks' },
  ];

  const gridCols = alertCols === 1 ? "grid-cols-1" : alertCols === 2 ? "grid-cols-1 lg:grid-cols-2" : alertCols === 3 ? "grid-cols-1 lg:grid-cols-2 xl:grid-cols-3" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4";

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-6">
        <div className="flex bg-stone-50 p-1 rounded-2xl self-start border border-stone-200">
          {filterBtns.map(f => (
            <button key={f.id} onClick={() => setAlertFilter(f.id)}
              className={cn("px-5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all",
                alertFilter === f.id ? "bg-white text-olive shadow-md" : "text-stone-400 hover:text-stone-600")}>
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[9px] font-black uppercase text-stone-400">{t('dashboard.display') || 'Affichage :'}</span>
          <div className="flex bg-stone-100 p-1 rounded-xl">
            {[1, 2, 3, 4].map(cols => (
              <button key={cols} onClick={() => setAlertCols(cols)}
                className={cn("w-8 h-8 rounded-lg flex items-center justify-center transition-all",
                  alertCols === cols ? "bg-white text-olive shadow-sm" : "text-stone-400")}>
                {cols}
              </button>
            ))}
          </div>
        </div>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd} modifiers={[restrictToWindowEdges]}>
        <SortableContext items={filteredAlerts.map(a => a.id)} strategy={rectSortingStrategy}>
          <div className={cn("grid gap-6 overflow-y-auto max-h-[600px] pr-2 custom-scrollbar transition-all duration-500", gridCols)}>
            {filteredAlerts.length === 0 ? (
              <div className="col-span-full py-24 text-center border-2 border-dashed border-stone-50 rounded-[40px]">
                <Icon name="CheckCircle2" className="w-16 h-16 text-emerald-100 mx-auto mb-4" />
                <p className="text-[10px] font-black uppercase text-stone-200">{t('dashboard.noAlerts') || 'Zéro dossier critique'}</p>
              </div>
            ) : (
              filteredAlerts.map((alert: any) => (
                <SortableAlert key={alert.id} alert={alert} onEdit={onEditMember} members={members} />
              ))
            )}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
};
