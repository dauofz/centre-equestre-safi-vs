import React, { Suspense } from 'react';
import * as Recharts from 'recharts';
import { SkeletonChart } from './SkeletonChart';

interface ChartProps {
  component: string;
}

const Chart = ({ component, ...props }: ChartProps & Record<string, any>) => {
  const ChartComponent = (Recharts as any)[component];

  if (!ChartComponent) {
    console.warn(`Chart component "${component}" not found in recharts`);
    return <SkeletonChart />;
  }

  return <ChartComponent {...props} />;
};

export default Chart;
