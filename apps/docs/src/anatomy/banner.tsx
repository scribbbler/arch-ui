import React from 'react';
import { GroupIcon } from '@superuikit/icons/GroupIcon';
import { Banner } from '../../../../packages/components/src/Banner';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'large',
    show: () => (
      <Banner title="Work together" icon={<GroupIcon />} actionText="Invite" onAction={nothing} onClose={nothing}>
        Invite your team to this project.
      </Banner>
    ),
    parts: [
      { name: 'Container', need: 'required', use: 'A wide row for one message.', find: '.superui-banner', side: 'top' },
      {
        name: 'Icon',
        need: 'optional',
        use: 'A picture can take its place.',
        find: '.superui-banner__icon',
        side: 'start',
      },
      { name: 'Title', need: 'optional', use: 'Says it in a few words.', find: '.superui-banner__title', side: 'top' },
      {
        name: 'Message',
        need: 'required',
        use: 'The rest of the message.',
        find: '.superui-banner__content',
        side: 'bottom',
      },
      { name: 'Action', need: 'optional', use: 'Takes people there.', find: '.superui-banner__action', side: 'bottom' },
      {
        name: 'Close button',
        need: 'optional',
        use: 'Puts the banner away.',
        find: '.superui-banner__close',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
