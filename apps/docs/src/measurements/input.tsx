import React from 'react';
import { MailIcon } from '@superuikit/icons/MailIcon';
import { Input } from '../../../../packages/components/src/Input';
import type { MeasureDrawing } from '../components/Anatomy/types';

export default {
  width: 'small',
  scale: 'medium',
  show: () => <Input leftElement={<MailIcon />} aria-label="Email" defaultValue="ada@example.com" />,
  measures: [
    {
      name: 'Height',
      find: '.superui-input-wrapper.superui-input-wrapper--has-left .superui-input.superui-input--md',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Corners',
      find: '.superui-input-wrapper.superui-input-wrapper--has-left .superui-input.superui-input--md',
      property: 'border-radius',
      area: 'corner',
      side: 'top',
    },
    { name: 'Icon', find: '.superui-input__element svg', property: 'inline-size', area: 'whole', side: 'bottom' },
    {
      name: 'Side padding',
      find: '.superui-input-wrapper.superui-input-wrapper--has-left .superui-input.superui-input--md',
      property: 'padding-inline-end',
      area: 'end',
      side: 'bottom',
    },
  ],
} satisfies MeasureDrawing;
