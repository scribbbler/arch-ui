import React from 'react';
import { Stepper, type StepperSize } from '../../../../packages/components/src/Stepper';
import { nothing, type SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'XSmall', value: 'xsmall' },
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
  ],
  from: 'Stepper, Button',
  hasNames: true,
  isWide: true,
  sample: ({ name, value }) => <Stepper size={value as StepperSize} aria-label={name} value={2} onChange={nothing} />,
  show: (size) => <Stepper size={size as StepperSize} aria-label="Seats" value={2} onChange={nothing} />,
  scale: 'large',
  measures: [
    {
      name: 'Height',
      find: '.superui-stepper.superui-stepper--{size}',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Button',
      find: '.superui-stepper.superui-stepper--{size} .superui-button.superui-button--{size}.superui-button--shape-square.superui-stepper__button',
      property: 'inline-size',
      area: 'width',
      side: 'bottom',
    },
    {
      name: 'Narrowest number',
      find: '.superui-stepper.superui-stepper--{size} .superui-stepper__value',
      property: 'min-inline-size',
      area: 'width',
      side: 'bottom',
    },
    {
      name: 'Icon',
      find: '.superui-stepper.superui-stepper--{size} .superui-button.superui-button--{size}.superui-stepper__button .superui-button__enhancer svg',
      property: 'inline-size',
      area: 'whole',
      side: 'top',
    },
    {
      name: 'Text size',
      find: '.superui-stepper.superui-stepper--{size} .superui-stepper__value',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-stepper.superui-stepper--{size} .superui-stepper__value',
      property: 'line-height',
      under: 'Text size',
    },
    {
      name: 'Corners',
      find: '.superui-stepper.superui-stepper--{size}',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
