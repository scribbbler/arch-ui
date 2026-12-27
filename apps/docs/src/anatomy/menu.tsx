import React from 'react';
import { DeleteIcon } from '@superuikit/icons/DeleteIcon';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { Menu } from '../../../../packages/components/src/Menu';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'xsmall',
    scale: 'medium',
    show: () => (
      <Menu
        aria-label="File"
        items={[
          {
            type: 'group',
            label: 'File',
            items: [
              { label: 'Share', icon: <ShareIcon /> },
              { label: 'Move', icon: <FolderIcon />, description: 'To another folder' },
            ],
          },
          { divider: true, label: '' },
          { label: 'Delete', icon: <DeleteIcon />, danger: true },
        ]}
      />
    ),
    parts: [
      { name: 'Container', need: 'required', use: 'Opens beside a button.', find: '.superui-menu' },
      {
        name: 'Group heading',
        need: 'optional',
        use: 'Names a group of actions.',
        find: '.superui-menu__group-header',
        side: 'start',
      },
      { name: 'Item', need: 'required', use: 'One thing people can do.', find: '.superui-menu__item', side: 'end' },
      {
        name: 'Icon',
        need: 'optional',
        use: 'Helps people find an action.',
        find: '.superui-menu__item-icon',
        side: 'start',
      },
      {
        name: 'Label',
        need: 'required',
        use: 'Says what happens.',
        find: '.superui-menu__item-text .superui-menu__item-label',
        side: 'start',
      },
      {
        name: 'Description',
        need: 'optional',
        use: 'A few more words.',
        find: '.superui-menu__item-description',
        side: 'end',
      },
      { name: 'Divider', need: 'optional', use: 'Sets groups apart.', find: '.superui-menu__divider', side: 'start' },
    ],
  },
] satisfies AnatomyData;
