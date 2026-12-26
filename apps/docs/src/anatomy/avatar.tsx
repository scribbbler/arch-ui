import React from 'react';
import { Avatar } from '../../../../packages/components/src/Avatar';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    caption: 'Initials',
    scale: 'large',
    show: () => <Avatar name="Ada Reed" />,
    parts: [
      {
        name: 'Initials',
        need: 'required',
        use: 'Show when there is a name but no picture.',
        find: '.superui-avatar__initials',
        side: 'bottom',
      },
    ],
  },
  {
    caption: 'Picture',
    scale: 'large',
    show: (picture) => <Avatar name="Mei Tanaka" src={picture} />,
    parts: [
      { name: 'Picture', need: 'optional', use: 'Shows the person.', find: '.superui-avatar__image', side: 'bottom' },
    ],
  },
  {
    caption: 'Nothing known',
    scale: 'large',
    show: () => <Avatar />,
    parts: [
      {
        name: 'Icon',
        need: 'optional',
        use: 'Shows when there is no name or picture.',
        find: '.superui-avatar__icon',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
