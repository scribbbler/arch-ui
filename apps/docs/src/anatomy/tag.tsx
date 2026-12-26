import React from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { Tag } from '../../../../packages/components/src/Tag';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    caption: 'To show',
    scale: 'medium',
    show: () => (
      <Tag icon={<CheckIcon />} variant="success">
        Paid
      </Tag>
    ),
    parts: [
      { name: 'Container', need: 'required', use: 'Its color fits the word.', find: '.superui-tag', side: 'top' },
      {
        name: 'Icon',
        need: 'optional',
        use: 'Helps people tell tags apart.',
        find: '.superui-tag__icon',
        side: 'bottom',
      },
      { name: 'Label', need: 'required', use: 'One or two words.', find: '.superui-tag__label', side: 'bottom' },
    ],
  },
  {
    caption: 'To remove',
    scale: 'medium',
    show: () => (
      <Tag onRemove={nothing} closeable>
        Design
      </Tag>
    ),
    parts: [
      { name: 'Container', need: 'required', use: 'Its color fits the word.', find: '.superui-tag', side: 'top' },
      { name: 'Label', need: 'required', use: 'One or two words.', find: '.superui-tag__label', side: 'bottom' },
      {
        name: 'Remove button',
        need: 'optional',
        use: 'Takes the tag away.',
        find: '.superui-tag__remove',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
