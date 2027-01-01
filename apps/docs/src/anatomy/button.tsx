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
      <Button
        className="docs-anatomy__edged"
        kind="secondary"
        startEnhancer={<FavoriteIcon />}
        endEnhancer={<KeyboardArrowDownIcon />}
      >
        Label
      </Button>
    ),
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'The whole box. People can press it anywhere.',
        find: '.superui-button',
      },
      {
        name: 'Leading icon',
        need: 'optional',
        use: 'Helps people recognize the action. Without a label, its name is read aloud.',
        find: '.superui-button__enhancer--start',
        side: 'bottom',
      },
      { name: 'Label', need: 'required', use: 'Says what happens.', find: '.superui-button__label', side: 'bottom' },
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
    show: () => (
      <Button
        className="docs-anatomy__edged"
        kind="secondary"
        startEnhancer={<FavoriteIcon />}
        shape="square"
        aria-label="Save"
      />
    ),
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'The whole box. People can press it anywhere.',
        find: '.superui-button',
      },
      {
        name: 'Leading icon',
        need: 'required',
        use: 'Helps people recognize the action. Without a label, its name is read aloud.',
        find: '.superui-button__enhancer--start',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
