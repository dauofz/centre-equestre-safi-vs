import React, { lazy, Suspense } from 'react';

// Lazy load DndContext from @dnd-kit/core with proper wrapper for lazy()
const DndContextComponent = lazy(() =>
  import('@dnd-kit/core').then(module => ({
    default: module.DndContext
  }))
);

// Lazy load SortableContext from @dnd-kit/sortable with proper wrapper for lazy()
const SortableContextComponent = lazy(() =>
  import('@dnd-kit/sortable').then(module => ({
    default: module.SortableContext
  }))
);

// Re-export individual hooks and utilities from dnd-kit packages
export {
  useSensor,
  useSensors,
  closestCorners,
  closestCenter,
  PointerSensor,
  KeyboardSensor
} from '@dnd-kit/core';

export {
  arrayMove,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';

export {
  CSS
} from '@dnd-kit/utilities';

// Fix: Use correct export location for restrictToWindowEdges
export {
  restrictToWindowEdges
} from '@dnd-kit/modifiers';

// Wrapped components that include Suspense fallback for loading states
export const DndContext = ({ children, ...props }: { children: React.ReactNode; [key: string]: any }) => {
  return (
    <Suspense fallback={<div>{children}</div>}>
      <DndContextComponent {...props}>
        {children}
      </DndContextComponent>
    </Suspense>
  );
};

export const SortableContext = ({ items, strategy, children }: {
  items: any[];
  strategy: any;
  children: React.ReactNode
}) => {
  return (
    <Suspense fallback={<div>{children}</div>}>
      <SortableContextComponent items={items} strategy={strategy}>
        {children}
      </SortableContextComponent>
    </Suspense>
  );
};