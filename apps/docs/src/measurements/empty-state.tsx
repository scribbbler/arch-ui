import React from 'react';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { EmptyState, type EmptyStateSize } from '../../../../packages/components/src/EmptyState';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'Small', value: 'small' },
    { name: 'Large', value: 'large', isPlain: true },
  ],
  from: 'EmptyState, Heading, Paragraph',
  hasNames: true,
  isWide: true,
  /* The component has a real heading. This is only a picture, so it stays out of the outline of the page. */
  sample: ({ value }) => (
    <div aria-hidden="true">
      <EmptyState
        size={value as EmptyStateSize}
        icon={<FolderIcon />}
        title="No files yet"
        description="Upload the first one."
      />
    </div>
  ),
  show: (size) => (
    <EmptyState
      className="docs-anatomy__edged"
      size={size as EmptyStateSize}
      icon={<FolderIcon />}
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
      name: 'Circle',
      find: '.superui-empty-state.superui-empty-state--{size} .superui-empty-state__icon',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Icon',
      find: '.superui-empty-state.superui-empty-state--{size} .superui-empty-state__icon > svg',
      property: 'inline-size',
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
