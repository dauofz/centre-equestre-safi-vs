import React, { Suspense, lazy } from 'react';
import type { PropsWithChildren } from 'react';

const TooltipInner = lazy(() =>
  import('motion/react').then((module) => {
    const motionObj = module.default ?? module;

    return ({ component, children, ...props }) => {
      const Comp: any = (module as any)[component] ?? motionObj[component];

      if (Comp === undefined) {
        console.error('TooltipLazy: component undefined for', component);
        return <>{children}</>;
      }

      return <Comp {...props}>{children}</Comp>;
    };
  })
);

type TooltipLazyProps = {
  component: string;
} & PropsWithChildren<any>;

export const TooltipLazy = ({ component, children, ...props }: TooltipLazyProps) => {
  return (
    <Suspense fallback={<span>{children}</span>}>
      <TooltipInner component={component} {...props}>
        {children}
      </TooltipInner>
    </Suspense>
  );
};