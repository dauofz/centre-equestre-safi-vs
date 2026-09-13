import React from 'react';
import { Skeleton } from './Skeleton';

interface SkeletonChartProps {
  width?: string | number;
  height?: string | number;
}

export const SkeletonChart: React.FC<SkeletonChartProps> = ({
  width = '100%',
  height = '200px',
}) => {
  return (
    <div
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height,
        backgroundColor: '#e2e8f0',
        borderRadius: '0.5rem',
        overflow: 'hidden',
      }}
    >
      <Skeleton width="100%" height="4rem" radius="0.5rem" className="mb-4" />
      <Skeleton width="80%" height="1.5rem" radius="0.375rem" className="mb-2" />
      <Skeleton width="60%" height="1.5rem" radius="0.375rem" className="mb-2" />
      <Skeleton width="40%" height="1.5rem" radius="0.375rem" className="mb-2" />
      <Skeleton width="20%" height="1.5rem" radius="0.375rem" />
    </div>
  );
};