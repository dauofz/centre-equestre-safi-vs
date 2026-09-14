import React, { Suspense, lazy } from 'react';
import type { PropsWithChildren } from 'react';

const MotionLazyInner = lazy(() =>
  import('motion/react').then((module) => {
    // Determine the motion object without triggering Vitest mock errors
    let motionObj: any;
    if (Object.prototype.hasOwnProperty.call(module, 'default')) {
      motionObj = module.default;
    } else if (Object.prototype.hasOwnProperty.call(module, 'motion')) {
      motionObj = module.motion;
    } else {
      motionObj = module;
    }
    // Return an object whose default property is the component function
    return {
      default: ({ component, children, ...props }) => {
        let Comp: any;
        if (component === 'AnimatePresence') {
          // Named export directly from the module
          Comp = module.AnimatePresence;
        } else if (component.includes('.')) {
          // Support dot notation, e.g., "motion.div"
          const parts = component.split('.');
          // Start from the motion object if available, otherwise from the module namespace
          let obj: any = motionObj;
          for (const part of parts) {
            if (obj == null) {
              break;
            }
            obj = obj[part];
          }
          Comp = obj;
        } else {
          // Try as a named export on the module (e.g., future custom named exports)
          Comp = module[component];
          // If not found, try as a property of the motion object (e.g., "div", "span")
          if (Comp === undefined && motionObj !== module) {
            Comp = (motionObj as any)[component];
          }
        }
        if (Comp === undefined) {
          console.error('MotionLazy: component undefined for', component, 'module:', module);
          Comp = React.Fragment;
        }
        return <Comp {...props}>{children}</Comp>;
      },
    };
  })
);

const MotionLazy = ({ component, children, ...props }: {
  component: string;
} & PropsWithChildren<any>) => {
  return (
    <Suspense fallback={<span>{children}</span>}>
      <MotionLazyInner component={component} {...props}>
        {children}
      </MotionLazyInner>
    </Suspense>
  );
};

export { MotionLazy };
