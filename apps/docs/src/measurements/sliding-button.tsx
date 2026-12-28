import React from 'react';
import { SlideButton, type SlideButtonProps } from '../../../../packages/components/src/SlideButton';
import { nothing, type SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'Medium', value: 'medium', isPlain: true },
    { name: 'Large', value: 'large' },
  ],
  hasNames: true,
  isWide: true,
  sample: ({ value }) => (
    <SlideButton size={value as SlideButtonProps['size']} onConfirm={nothing}>
      Pay
    </SlideButton>
  ),
  show: (size) => (
    <SlideButton size={size as SlideButtonProps['size']} onConfirm={nothing}>
      Pay
    </SlideButton>
  ),
  width: 'xsmall',
  scale: 'large',
  darkPart: '.superui-slide-button',
  measures: [
    {
      name: 'Lowest height',
      find: '.superui-slide-button.superui-slide-button--{size}',
      property: 'min-block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Handle',
      find: '.superui-slide-button.superui-slide-button--{size} .superui-slide-button__handle',
      property: 'inline-size',
      area: 'width',
      side: 'bottom',
    },
    {
      name: 'Icon',
      find: '.superui-slide-button.superui-slide-button--{size} .superui-slide-button__handle > svg',
      property: 'inline-size',
      area: 'whole',
      side: 'top',
    },
    {
      name: 'Text size',
      find: '.superui-slide-button.superui-slide-button--{size} .superui-slide-button__label',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-slide-button.superui-slide-button--{size} .superui-slide-button__label',
      property: 'line-height',
      under: 'Text size',
    },
    {
      name: 'Corners',
      find: '.superui-slide-button.superui-slide-button--{size}',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
