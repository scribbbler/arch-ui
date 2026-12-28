import React from 'react';
import { ChatIcon } from '@superuikit/icons/ChatIcon';
import { DeleteIcon } from '@superuikit/icons/DeleteIcon';
import { EditIcon } from '@superuikit/icons/EditIcon';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { Badge } from '../../../../packages/components/src/Badge';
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
              { label: 'Rename', icon: <EditIcon />, detail: 'F2' },
              { label: 'Notes', icon: <ChatIcon />, badge: <Badge size="small">3</Badge> },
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
      {
        name: 'Item',
        need: 'required',
        use: 'One thing people can do.',
        find: '.superui-menu__item--danger',
        side: 'end',
      },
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
      {
        name: 'Shortcut',
        need: 'optional',
        use: 'Keys that do the same.',
        find: '.superui-menu__item-detail',
        side: 'end',
      },
      {
        name: 'Badge',
        need: 'optional',
        use: 'A number or a word, such as how many are new.',
        find: '.superui-menu__item-badge',
        side: 'end',
      },
      { name: 'Divider', need: 'optional', use: 'Sets groups apart.', find: '.superui-menu__divider', side: 'start' },
    ],
  },
] satisfies AnatomyData;
