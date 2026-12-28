import React from 'react';
import { AddIcon } from '@superuikit/icons/AddIcon';
import { FloatingButton, type FloatingButtonSize } from '../../../../packages/components/src/FloatingButton';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'XSmall', value: 'xsmall' },
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
    { name: 'XLarge', value: 'xlarge' },
  ],
  from: 'FloatingButton, Button',
  sample: ({ name, value }) => (
    <FloatingButton size={value as FloatingButtonSize} icon={<AddIcon />} label={name} showLabel corner="none" />
  ),
  show: (size) => (
    <FloatingButton
      kind="neutral"
      size={size as FloatingButtonSize}
      icon={<AddIcon />}
      label="Label"
      showLabel
      corner="none"
    />
  ),
  scale: 'large',
  measures: [
    {
      name: 'Height',
      find: '.superui-floating-button.superui-button.superui-floating-button--{size}',
      property: 'min-block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-floating-button.superui-button.superui-floating-button--{size}.superui-floating-button--with-label',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Side padding',
      find: '.superui-floating-button.superui-button.superui-floating-button--{size}.superui-floating-button--with-label',
      property: 'padding-inline-end',
      area: 'end',
      side: 'bottom',
    },
    {
      name: 'Icon',
      find: '.superui-floating-button.superui-button.superui-floating-button--{size} .superui-button__enhancer svg',
      property: 'inline-size',
      area: 'whole',
      side: 'top',
    },
    {
      name: 'Text size',
      find: '.superui-floating-button.superui-button.superui-floating-button--{size} .superui-button__label',
      property: 'font-size',
      tokens: {
        xsmall: 'typography-scale-label-small-font-size',
        small: 'typography-scale-label-medium-font-size',
        medium: 'typography-scale-label-medium-font-size',
        large: 'typography-scale-label-large-font-size',
        xlarge: 'typography-scale-label-large-font-size',
      },
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-floating-button.superui-button.superui-floating-button--{size} .superui-button__label',
      property: 'line-height',
      tokens: {
        xsmall: 'typography-scale-label-small-line-height',
        small: 'typography-scale-label-medium-line-height',
        medium: 'typography-scale-label-medium-line-height',
        large: 'typography-scale-label-large-line-height',
        xlarge: 'typography-scale-label-large-line-height',
      },
      under: 'Text size',
    },
    {
      name: 'Corners',
      find: '.superui-floating-button.superui-button.superui-floating-button--{size}',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
