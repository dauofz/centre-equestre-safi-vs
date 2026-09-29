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
          Comp = module.AnimatePresence;
        } else {
          const rawTag = component.startsWith('motion.') ? component.slice(7) : component;
          Comp = (module.motion as any)?.[rawTag] || (module.default?.motion as any)?.[rawTag] || (motionObj as any)?.[rawTag] || module[component];
        }
        if (Comp === undefined) {
          const fallbackTag = component.startsWith('motion.') ? component.slice(7) : component;
          Comp = fallbackTag && fallbackTag !== 'Fragment' ? fallbackTag : 'div';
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
