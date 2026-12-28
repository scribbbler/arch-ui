import React from 'react';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { Tag, type TagSize } from '../../../../packages/components/src/Tag';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'XSmall', value: 'xsmall' },
    { name: 'Small', value: 'small' },
    { name: 'Medium', value: 'medium' },
    { name: 'Large', value: 'large' },
  ],
  sample: ({ name, value }) => <Tag size={value as TagSize}>{name}</Tag>,
  show: (size) => (
    <Tag className="docs-anatomy__edged" size={size as TagSize} icon={<FavoriteIcon />}>
      Label
    </Tag>
  ),
  scale: 'xlarge',
  measures: [
    {
      name: 'Height',
      find: '.superui-tag.superui-tag--{size}',
      property: 'block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-tag.superui-tag--{size}',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Side padding',
      find: '.superui-tag.superui-tag--{size}',
      property: 'padding-inline-end',
      area: 'end',
      side: 'bottom',
    },
    {
      name: 'Space next to an icon',
      find: '.superui-tag.superui-tag--{size}',
      property: 'gap',
      area: 'gap',
      side: 'bottom',
    },
    {
      name: 'Icon',
      find: '.superui-tag.superui-tag--{size} .superui-tag__icon svg',
      property: 'inline-size',
      area: 'whole',
      side: 'top',
    },
    {
      name: 'Text size',
      find: '.superui-tag.superui-tag--{size}',
      property: 'font-size',
      area: 'text',
      side: 'top',
    },
    {
      name: 'Corners',
      find: '.superui-tag.superui-tag--{size}',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
