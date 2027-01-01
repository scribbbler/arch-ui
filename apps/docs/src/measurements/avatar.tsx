import React from 'react';
import { Avatar, type AvatarSize } from '../../../../packages/components/src/Avatar';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'XSmall', value: 'xsmall' },
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
    { name: 'XLarge', value: 'xlarge' },
    { name: 'XXLarge', value: 'xxlarge' },
  ],
  hasNames: true,
  sample: ({ value }) => <Avatar size={value as AvatarSize} name="Ada Reed" />,
  show: (size) => <Avatar size={size as AvatarSize} name="Ada Reed" />,
  scale: 'large',
  darkPart: '.superui-avatar',
  measures: [
    {
      name: 'Height',
      find: '.superui-avatar.superui-avatar--{size}',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Width',
      find: '.superui-avatar.superui-avatar--{size}',
      property: 'inline-size',
      area: 'width',
      side: 'bottom',
    },
    {
      name: 'Text size',
      find: '.superui-avatar.superui-avatar--{size} .superui-avatar__initials',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
  ],
} satisfies SizeDrawing;
