import React, { Suspense, lazy } from 'react';
import type { PropsWithChildren } from 'react';

const TooltipComponents: Record<string, any> = {};

const getTooltipComponent = (componentName: string) => {
  if (!TooltipComponents[componentName]) {
    TooltipComponents[componentName] = lazy(() =>
      import('motion/react').then(module => ({ default: (module as any)[componentName] }))
    );
  }
  return TooltipComponents[componentName];
};

type TooltipLazyProps = {
  component: string;
} & PropsWithChildren<any>;

export const TooltipLazy = ({ component, children, ...props }: TooltipLazyProps) => {
  const TooltipComponent = getTooltipComponent(component);

  return (
    <Suspense fallback={<span>{children}</span>}>
      <TooltipComponent {...props}>
        {children}
      </TooltipComponent>
    </Suspense>
  );
};