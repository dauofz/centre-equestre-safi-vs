import React from 'react';

/**
 * Compose multiple React providers into a single component.
 * Flattens deeply nested provider trees like:
 *   <A><B><C>{children}</C></B></A>
 * into:
 *   <Composed>{children}</Composed>
 */
export function composeProviders(
  providers: React.FC<{ children: React.ReactNode }>[]
): React.FC<{ children: React.ReactNode }> {
  return providers.reduceRight((Acc, Provider) => {
    return ({ children }) => <Provider><Acc>{children}</Acc></Provider>;
  }, ({ children }: { children: React.ReactNode }) => <>{children}</>);
}
