import React from 'react';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { KeyboardArrowDownIcon } from '@superuikit/icons/KeyboardArrowDownIcon';
import { Tag } from '../../../../packages/components/src/Tag';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    caption: 'To show',
    scale: 'large',
    show: () => (
      <Tag className="docs-anatomy__edged" size="medium" icon={<FavoriteIcon />} endIcon={<KeyboardArrowDownIcon />}>
        Label
      </Tag>
    ),
    parts: [
      { name: 'Container', need: 'required', use: 'Its color fits the word.', find: '.superui-tag' },
      {
        name: 'Leading icon',
        need: 'optional',
        use: 'Helps people tell tags apart.',
        find: '.superui-tag__icon',
        side: 'bottom',
      },
      { name: 'Label', need: 'required', use: 'One to three words.', find: '.superui-tag__label', side: 'top' },
      {
        name: 'Trailing icon',
        need: 'optional',
        use: 'An icon or a small picture after the label.',
        find: '.superui-tag__label + .superui-tag__icon',
        side: 'bottom',
      },
    ],
  },
  {
    caption: 'To remove',
    scale: 'large',
    show: () => (
      <Tag className="docs-anatomy__edged" size="medium" onRemove={nothing}>
        Label
      </Tag>
    ),
    parts: [
      { name: 'Container', need: 'required', use: 'Its color fits the word.', find: '.superui-tag' },
      { name: 'Label', need: 'required', use: 'One to three words.', find: '.superui-tag__label', side: 'top' },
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
