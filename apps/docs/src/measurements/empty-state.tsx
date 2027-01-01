import React from 'react';
import { EmptyState, type EmptyStateSize } from '../../../../packages/components/src/EmptyState';
import type { SizeDrawing } from '../components/Anatomy/types';
import { ExampleBadge } from '../components/ExampleBadge';

const showBadge = (size: string) => <ExampleBadge name="checklist" size={size === 'small' ? 48 : 64} />;

export default {
  sizes: [
    { name: 'Small', value: 'small' },
    { name: 'Large', value: 'large', isPlain: true },
  ],
  from: 'EmptyState, illustration-slot, Heading, Paragraph',
  hasNames: true,
  isWide: true,
  /* The component has a real heading. This is only a picture, so it stays out of the outline of the page. */
  sample: ({ value }) => (
    <div aria-hidden="true">
      <EmptyState
        size={value as EmptyStateSize}
        illustration={showBadge(value)}
        title="No files yet"
        description="Upload the first one."
      />
    </div>
  ),
  show: (size) => (
    <EmptyState
      className="docs-anatomy__edged"
      size={size as EmptyStateSize}
      illustration={showBadge(size)}
      title="No files yet"
      description="Add one"
    />
  ),
  width: 'xsmall',
  scale: 'medium',
  measures: [
    {
      name: 'Top padding',
      find: '.superui-empty-state.superui-empty-state--{size}',
      property: 'padding-block-start',
      area: 'top',
      side: 'start',
    },
    {
      name: 'Badge',
      find: '.superui-illustration-slot',
      property: 'inline-size',
      tokens: { small: 'size-slot-small', large: 'size-slot-large' },
      area: 'whole',
      side: 'end',
    },
    {
      name: 'Space between',
      find: '.superui-empty-state.superui-empty-state--{size}',
      property: 'gap',
      area: 'gap',
      side: 'end',
    },
    {
      name: 'Title size',
      find: '.superui-empty-state.superui-empty-state--{size} .superui-heading',
      property: 'font-size',
      tokens: { small: 'typography-scale-heading-xsmall-font-size', large: 'typography-scale-heading-small-font-size' },
      area: 'text',
      side: 'start',
    },
    {
      name: 'Title line height',
      find: '.superui-empty-state.superui-empty-state--{size} .superui-heading',
      property: 'line-height',
      tokens: {
        small: 'typography-scale-heading-xsmall-line-height',
        large: 'typography-scale-heading-small-line-height',
      },
      under: 'Title size',
    },
    {
      name: 'Text size',
      find: '.superui-empty-state.superui-empty-state--{size} .superui-paragraph',
      property: 'font-size',
      tokens: {
        small: 'typography-scale-paragraph-small-font-size',
        large: 'typography-scale-paragraph-medium-font-size',
      },
      area: 'text',
      side: 'end',
    },
    {
      name: 'Text line height',
      find: '.superui-empty-state.superui-empty-state--{size} .superui-paragraph',
      property: 'line-height',
      tokens: {
        small: 'typography-scale-paragraph-small-line-height',
        large: 'typography-scale-paragraph-medium-line-height',
      },
      under: 'Text size',
    },
  ],
} satisfies SizeDrawing;
