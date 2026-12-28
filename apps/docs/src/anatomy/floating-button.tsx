import React from 'react';
import { AddIcon } from '@superuikit/icons/AddIcon';
import { FloatingButton } from '../../../../packages/components/src/FloatingButton';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    caption: 'With label',
    scale: 'medium',
    darkPart: '.superui-floating-button',
    show: () => <FloatingButton icon={<AddIcon />} label="New task" showLabel corner="none" />,
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'Floats above the page.',
        find: '.superui-floating-button',
      },
      {
        name: 'Icon',
        need: 'optional',
        use: 'Shows what the button does.',
        find: '.superui-floating-button svg',
        side: 'bottom',
      },
      {
        name: 'Label',
        need: 'required',
        use: 'Says what the button does.',
        find: '.superui-button__label',
        side: 'bottom',
      },
    ],
  },
  {
    caption: 'Icon only',
    scale: 'medium',
    darkPart: '.superui-floating-button',
    show: () => <FloatingButton icon={<AddIcon />} label="New task" corner="none" />,
    parts: [
      {
        name: 'Container',
        need: 'required',
        use: 'Floats above the page.',
        find: '.superui-floating-button',
      },
      {
        name: 'Icon',
        need: 'required',
        use: 'Shows what the button does.',
        find: '.superui-floating-button svg',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
