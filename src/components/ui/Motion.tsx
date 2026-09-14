import React, { Suspense, lazy } from 'react';
import type { PropsWithChildren } from 'react';

const MotionInner = lazy(() =>
  import('motion/react').then((module) => {
    const motionObj = module.default ?? module;

    return ({ component, children, ...props }) => {
      const Comp: any = (module as any)[component] ?? motionObj[component];

      if (Comp === undefined) {
        console.error('Motion: component undefined for', component);
        return <>{children}</>;
      }

      return <Comp {...props}>{children}</Comp>;
    };
  })
);

const Motion = ({ component, children, ...props }: {
  component: string;
} & PropsWithChildren<any>) => {
  return (
    <Suspense fallback={<span>{children}</span>}>
      <MotionInner component={component} {...props}>
        {children}
      </MotionInner>
    </Suspense>
  );
};

export default Motion;