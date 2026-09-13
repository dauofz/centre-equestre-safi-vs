import React from 'react';
import { useSortable, CSS } from '../../ui/DnDKit';
import { Icon } from '../../ui/Icon';
import { AlertItem } from './AlertItem';

export const SortableAlert: React.FC<{ alert: any, onEdit: any, members: any[] }> = ({ alert, onEdit, members }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: alert.id });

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
      <AlertItem alert={alert} onEdit={onEdit} members={members} />
    </div>
  );
};
