import React from 'react';
import { PageControl, type PageControlSize } from '../../../../packages/components/src/PageControl';
import { nothing, type SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium', isPlain: true },
    { name: 'Large', value: 'large' },
  ],
  hasNames: true,
  sample: ({ value }) => (
    <PageControl size={value as PageControlSize} numPages={3} currentPage={1} onChange={nothing} />
  ),
  show: (size) => <PageControl size={size as PageControlSize} numPages={3} currentPage={1} onChange={nothing} />,
  scale: 'xlarge',
  measures: [
    {
      name: 'Dot',
      find: '.superui-page-control.superui-page-control--{size} .superui-page-control__dot:not(.superui-page-control__dot--active)',
      property: 'inline-size',
      area: 'whole',
      side: 'top',
    },
    {
      name: 'Space between',
      find: '.superui-page-control.superui-page-control--{size}',
      property: 'gap',
      area: 'gap',
      side: 'bottom',
    },
    {
      name: 'Top padding',
      find: '.superui-page-control.superui-page-control--{size}',
      property: 'padding-block-start',
      area: 'top',
      side: 'end',
    },
    {
      name: 'Side padding',
      find: '.superui-page-control.superui-page-control--{size}',
      property: 'padding-inline-start',
      area: 'start',
      side: 'start',
    },
  ],
} satisfies SizeDrawing;
