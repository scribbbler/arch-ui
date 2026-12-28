import React from 'react';
import { BarChart } from '../../../../packages/components/src/Charts';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'large',
    show: () => (
      <BarChart
        title="Orders per month"
        summary="Orders went up each month."
        data={[
          { month: 'Jan', web: 40, phone: 18 },
          { month: 'Feb', web: 52, phone: 21 },
          { month: 'Mar', web: 61, phone: 24 },
        ]}
        x="month"
        xName="Month"
        y={[
          { key: 'web', name: 'Website' },
          { key: 'phone', name: 'Phone' },
        ]}
      />
    ),
    parts: [
      {
        name: 'Title',
        need: 'required',
        use: 'Says what the chart is about.',
        find: '.superui-chart__title',
        side: 'top',
      },
      {
        name: 'Summary',
        need: 'required',
        use: 'Says what people should take from it.',
        find: '.superui-chart__summary',
        side: 'start',
        narrowSide: 'end',
      },
      {
        name: 'Table button',
        need: 'optional',
        use: 'Shows the same numbers as a table. A small chart can leave it out.',
        find: '.superui-chart__switch',
        side: 'end',
      },
      {
        name: 'Plot',
        need: 'required',
        use: 'The picture of the numbers.',
        find: '.superui-chart__plot > svg',
        side: 'end',
      },
      {
        name: 'Legend',
        need: 'optional',
        use: 'Names the colors. It shows with two or more series.',
        find: '.superui-chart__legend',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
