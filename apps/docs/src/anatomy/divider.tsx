import React from 'react';
import { Divider } from '../../../../packages/components/src/Divider';
import { Stack } from '../../../../packages/components/src/Stack';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    caption: 'Plain',
    show: () => (
      <Stack gap="spacing-component-large">
        <span>Name and address</span>
        <Divider />
        <span>Payment</span>
      </Stack>
    ),
    parts: [
      {
        name: 'Line',
        need: 'required',
        use: 'Sets two parts of the content apart.',
        find: '.superui-divider',
        side: 'end',
      },
    ],
  },
  {
    caption: 'With words',
    show: () => (
      <div className="docs-anatomy__wide">
        <Divider label="or" />
      </div>
    ),
    parts: [
      {
        name: 'Line',
        need: 'required',
        use: 'Sets two parts of the content apart.',
        find: '.superui-divider__line',
        side: 'top',
      },
      {
        name: 'Label',
        need: 'optional',
        use: 'A word or two in the middle.',
        find: '.superui-divider__label',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
