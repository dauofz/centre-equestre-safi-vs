import React, { Suspense, lazy } from 'react';

const MotionComponents: Record<string, any> = {};

const getMotionComponent = (componentName: string) => {
  if (!MotionComponents[componentName]) {
    MotionComponents[componentName] = lazy(() =>
      import('motion/react').then((module) => {
        let component: any;
        // Handle dot notation (e.g., "motion.div")
        if (componentName.includes('.')) {
          const parts = componentName.split('.');
          // Start with the default export (the motion object) if exists, else the module itself
          let obj: any = module.default ?? module;
          for (const part of parts) {
            if (obj == null) {
              break;
            }
            obj = obj[part];
          }
          component = obj;
        } else {
          // Try named export first, then default export as fallback
          component = module[componentName] || module.default?.[componentName];
        }
        // Debug
        if (component === undefined) {
          console.error('MotionLazy: component undefined for', componentName, 'module:', module);
        }
        // Return object with default property for lazy()
        return { default: component };
      })
    );
  }
  return MotionComponents[componentName];
};

const MotionLazy = ({ component, children, ...props }: {
  component: string;
} & React.PropsWithChildren<any>) => {
  const MotionComponent = getMotionComponent(component);

  return (
    <Suspense fallback={<span>{children}</span>}>
      <MotionComponent {...props}>
        {children}
      </MotionComponent>
    </Suspense>
  );
};

export { MotionLazy };
