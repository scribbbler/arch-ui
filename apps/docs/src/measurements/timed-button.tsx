import React from 'react';
import { ButtonTimed, type ButtonTimedSize } from '../../../../packages/components/src/ButtonTimed';
import { nothing, type SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'XSmall', value: 'xsmall' },
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
  ],
  from: 'ButtonTimed, Button',
  sample: ({ name, value }) => (
    <ButtonTimed size={value as ButtonTimedSize} initialTime={30} isPaused onTimeout={nothing}>
      {name}
    </ButtonTimed>
  ),
  show: (size) => (
    <ButtonTimed
      className="docs-anatomy__edged"
      kind="secondary"
      size={size as ButtonTimedSize}
      initialTime={30}
      isPaused
      onTimeout={nothing}
    >
      Confirm
    </ButtonTimed>
  ),
  scale: 'large',
  measures: [
    {
      name: 'Height',
      find: '.superui-button.superui-button--{size}.superui-button-timed',
      property: 'min-block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-button.superui-button--{size}.superui-button-timed',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Side padding',
      find: '.superui-button.superui-button--{size}.superui-button-timed',
      property: 'padding-inline-end',
      area: 'end',
      side: 'bottom',
    },
    {
      name: 'Text size',
      find: '.superui-button.superui-button--{size}.superui-button-timed',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-button.superui-button--{size}.superui-button-timed',
      property: 'line-height',
      under: 'Text size',
    },
    {
      name: 'Corners',
      find: '.superui-button.superui-button--{size}.superui-button-timed',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
