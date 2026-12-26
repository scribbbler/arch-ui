import React from 'react';
import { KeyboardArrowDownIcon } from '@superuikit/icons/KeyboardArrowDownIcon';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { Button } from '../../../../packages/components/src/Button';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    caption: 'With label',
    scale: 'large',
    show: () => (
      <Button startEnhancer={<FavoriteIcon />} endEnhancer={<KeyboardArrowDownIcon />}>
        Label
      </Button>
    ),
    parts: [
      { name: 'Label', need: 'required', use: 'Says what happens.', find: '.superui-button__label', side: 'top' },
      {
        name: 'Leading icon',
        need: 'optional',
        use: 'Helps people recognize the action.',
        find: '.superui-button__enhancer--start',
        side: 'bottom',
      },
      {
        name: 'Trailing icon',
        need: 'optional',
        use: 'Shows what comes next, such as a menu.',
        find: '.superui-button__enhancer--end',
        side: 'bottom',
      },
    ],
  },
  {
    caption: 'Icon only',
    scale: 'large',
    show: () => <Button startEnhancer={<FavoriteIcon />} shape="square" aria-label="Save" />,
    parts: [
      {
        name: 'Leading icon',
        need: 'required',
        use: 'Helps people recognize the action.',
        find: '.superui-button__enhancer--start',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
