import React from 'react';
import { cn } from '../../lib/utils';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  radius?: string | number;
  className?: string;
  count?: number;
  margin?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = '1rem',
  radius = '0.25rem',
  className,
  count = 1,
  margin = '0.5rem 0',
}) => {
  return (
    <div className={cn('space-y-4', className)}>
      {[...Array(count)].map((_, i) => (
        <div
          key={i}
          className="animate-pulse"
          style={{
            width: typeof width === 'number' ? `${width}px` : width,
            height: typeof height === 'number' ? `${height}px` : height,
            borderRadius: typeof radius === 'number' ? `${radius}px` : radius,
            margin,
            backgroundColor: '#e2e8f0',
          }}
        />
      ))}
    </div>
  );
};