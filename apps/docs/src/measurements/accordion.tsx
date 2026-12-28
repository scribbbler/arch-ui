import React from 'react';
import { Accordion, type AccordionDensity } from '../../../../packages/components/src/Accordion';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'Default', value: 'default', isPlain: true },
    { name: 'Compact', value: 'compact' },
  ],
  hasNames: true,
  isWide: true,
  sample: ({ value }) => (
    <Accordion
      density={value as AccordionDensity}
      headingLevel={4}
      items={[{ title: value === 'compact' ? 'How do I stop?' : 'When do I pay?', content: 'On the first day.' }]}
    />
  ),
  show: (size) => (
    <Accordion density={size as AccordionDensity} items={[{ title: 'Question', content: 'On the first day.' }]} />
  ),
  width: 'small',
  scale: 'medium',
  measures: [
    {
      name: 'Lowest height',
      find: '.superui-accordion.superui-accordion--{size} .superui-accordion__trigger',
      property: 'min-block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-accordion.superui-accordion--{size} .superui-accordion__trigger',
      property: 'padding-inline-start',
      area: 'start',
      side: 'top',
    },
    {
      name: 'Text size',
      find: '.superui-accordion.superui-accordion--{size} .superui-accordion__trigger > span',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-accordion.superui-accordion--{size} .superui-accordion__trigger',
      property: 'line-height',
      under: 'Text size',
    },
    {
      name: 'Arrow',
      find: '.superui-accordion.superui-accordion--{size} .superui-accordion__trigger .superui-accordion__arrow',
      property: 'inline-size',
      area: 'whole',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
