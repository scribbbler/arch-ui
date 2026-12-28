import React from 'react';
import { PieChart, type ChartSize } from '../../../../packages/components/src/Charts';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium', isPlain: true },
    { name: 'Large', value: 'large' },
  ],
  hasNames: true,
  isWide: true,
  sample: ({ value }) => (
    <PieChart
      size={value as ChartSize}
      title="Orders"
      summary="Most orders come from the website."
      data={[
        { from: 'Website', orders: 60 },
        { from: 'Phone', orders: 40 },
      ]}
      x="from"
      y="orders"
    />
  ),
  show: (size) => (
    <PieChart
      size={size as ChartSize}
      title="Orders"
      summary="Most orders come from the website."
      data={[
        { from: 'Website', orders: 60 },
        { from: 'Phone', orders: 40 },
      ]}
      x="from"
      y="orders"
    />
  ),
  width: 'small',
  scale: 'real',
  measures: [
    {
      name: 'Donut and pie',
      find: '.superui-chart.superui-chart--{size}.superui-chart--pie .superui-chart__picture',
      property: 'inline-size',
      area: 'height',
      side: 'start',
    },
  ],
} satisfies SizeDrawing;
