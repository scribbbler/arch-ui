import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button, type ButtonSize } from '../../../../packages/components/src/Button';
import { ButtonGroup } from '../../../../packages/components/src/ButtonGroup';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'XXSmall', value: 'xxsmall' },
    { name: 'XSmall', value: 'xsmall' },
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
    { name: 'XLarge', value: 'xlarge' },
  ],
  from: 'ButtonGroup, Button',
  hasNames: true,
  isWide: true,
  sample: ({ name, value }) => (
    <ButtonGroup aria-label={name} size={value as ButtonSize}>
      <Button>Yes</Button>
      <Button>No</Button>
    </ButtonGroup>
  ),
  show: (size) => (
    <Box className="docs-anatomy__edged" padding="spacing-component-medium">
      <ButtonGroup aria-label="View" size={size as ButtonSize}>
        <Button>Yes</Button>
        <Button>No</Button>
      </ButtonGroup>
    </Box>
  ),
  scale: 'large',
  measures: [
    {
      name: 'Height',
      find: '.superui-button-group .superui-button.superui-button--{size}.superui-button-group__item',
      property: 'min-block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-button-group .superui-button.superui-button--{size}.superui-button-group__item',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    { name: 'Gap', find: '.superui-button-group', property: 'column-gap', area: 'gap', side: 'bottom' },
    {
      name: 'Text size',
      find: '.superui-button-group .superui-button.superui-button--{size}.superui-button-group__item',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-button-group .superui-button.superui-button--{size}.superui-button-group__item',
      property: 'line-height',
      under: 'Text size',
    },
    {
      name: 'Corners',
      find: '.superui-button-group .superui-button.superui-button--{size}.superui-button-group__item:last-child',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
