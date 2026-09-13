import React, { Suspense, lazy } from 'react';
import type { PropsWithChildren } from 'react';

const MotionComponents: Record<string, any> = {};

const getMotionComponent = (componentName: string) => {
  if (!MotionComponents[componentName]) {
    MotionComponents[componentName] = lazy(() =>
      import('motion/react').then(module => ({ default: (module as any)[componentName] }))
    );
  }
  return MotionComponents[componentName];
};

const Motion = ({ component, children, ...props }: {
  component: string;
} & PropsWithChildren<any>) => {
  const MotionComponent = getMotionComponent(component);

  return (
    <Suspense fallback={<span>{children}</span>}>
      <MotionComponent {...props}>
        {children}
      </MotionComponent>
    </Suspense>
  );
};

export default Motion;