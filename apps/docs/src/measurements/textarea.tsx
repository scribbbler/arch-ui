import React from 'react';
import { Textarea, type TextareaSize } from '../../../../packages/components/src/Textarea';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'XSmall', value: 'xsmall' },
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
  ],
  hasNames: true,
  isWide: true,
  sample: ({ name, value }) => (
    <Textarea size={value as TextareaSize} rows={2} aria-label={name} defaultValue="See you on Friday." />
  ),
  show: (size) => <Textarea size={size as TextareaSize} rows={1} aria-label="Message" defaultValue="Message" />,
  width: 'xsmall',
  scale: 'large',
  measures: [
    {
      name: 'Top padding',
      find: '.superui-textarea-wrapper.superui-textarea-wrapper--{size} .superui-textarea.superui-textarea--{size}',
      property: 'padding-block-start',
      area: 'top',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-textarea-wrapper.superui-textarea-wrapper--{size} .superui-textarea.superui-textarea--{size}',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Side padding',
      find: '.superui-textarea-wrapper.superui-textarea-wrapper--{size} .superui-textarea.superui-textarea--{size}',
      property: 'padding-inline-end',
      area: 'end',
      side: 'bottom',
    },
    {
      name: 'Text size',
      find: '.superui-textarea-wrapper.superui-textarea-wrapper--{size} .superui-textarea.superui-textarea--{size}',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-textarea-wrapper.superui-textarea-wrapper--{size} .superui-textarea.superui-textarea--{size}',
      property: 'line-height',
      under: 'Text size',
    },
    {
      name: 'Corners',
      find: '.superui-textarea-wrapper.superui-textarea-wrapper--{size} .superui-textarea.superui-textarea--{size}',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
