import React from 'react';
import { SectionHeading, type SectionHeadingSize } from '../../../../packages/components/src/SectionHeading';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
  ],
  from: 'SectionHeading, Heading, Paragraph',
  hasNames: true,
  isWide: true,
  /* The component has a real heading. This is only a picture, so it stays out of the outline of the page. */
  sample: ({ value }) => (
    <div aria-hidden="true">
      <SectionHeading size={value as SectionHeadingSize} title="Team" description="Four people work on this." />
    </div>
  ),
  show: (size) => <SectionHeading size={size as SectionHeadingSize} title="Team" description="Four people" />,
  width: 'small',
  scale: 'medium',
  measures: [
    {
      name: 'Title size',
      find: '.superui-section-heading .superui-section-heading__text .superui-heading',
      property: 'font-size',
      tokens: {
        small: 'typography-scale-heading-xsmall-font-size',
        medium: 'typography-scale-heading-small-font-size',
        large: 'typography-scale-heading-medium-font-size',
      },
      area: 'text',
      side: 'top',
    },
    {
      name: 'Title line height',
      find: '.superui-section-heading .superui-section-heading__text .superui-heading',
      property: 'line-height',
      tokens: {
        small: 'typography-scale-heading-xsmall-line-height',
        medium: 'typography-scale-heading-small-line-height',
        large: 'typography-scale-heading-medium-line-height',
      },
      under: 'Title size',
    },
    {
      name: 'Description size',
      find: '.superui-section-heading .superui-section-heading__text .superui-paragraph',
      property: 'font-size',
      tokens: {
        small: 'typography-scale-paragraph-small-font-size',
        medium: 'typography-scale-paragraph-medium-font-size',
        large: 'typography-scale-paragraph-medium-font-size',
      },
      area: 'text',
      side: 'bottom',
    },
    {
      name: 'Description line height',
      find: '.superui-section-heading .superui-section-heading__text .superui-paragraph',
      property: 'line-height',
      tokens: {
        small: 'typography-scale-paragraph-small-line-height',
        medium: 'typography-scale-paragraph-medium-line-height',
        large: 'typography-scale-paragraph-medium-line-height',
      },
      under: 'Description size',
    },
    {
      name: 'Space between',
      find: '.superui-section-heading .superui-section-heading__text',
      property: 'gap',
      area: 'gap',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
