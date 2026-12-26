import React from 'react';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { Menu } from '../../../../packages/components/src/Menu';
import type { MeasureDrawing } from '../components/Anatomy/types';

export default {
  width: 'small',
  show: () => (
    <Menu
      aria-label="File"
      items={[
        { label: 'Share', icon: <ShareIcon /> },
        { label: 'Move', icon: <FolderIcon /> },
      ]}
    />
  ),
  measures: [
    { name: 'Corners', find: '.superui-menu', property: 'border-radius', area: 'corner', side: 'top' },
    {
      name: 'Sides',
      find: '.superui-menu .superui-menu__item',
      property: 'padding-inline-start',
      area: 'start',
      side: 'start',
    },
    {
      name: 'Lowest height',
      find: '.superui-menu .superui-menu__item',
      property: 'min-block-size',
      area: 'height',
      side: 'end',
    },
  ],
} satisfies MeasureDrawing;
