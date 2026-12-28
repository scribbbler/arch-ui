import React from 'react';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { Menu, type MenuDensity } from '../../../../packages/components/src/Menu';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import type { SizeDrawing } from '../components/Anatomy/types';

export default {
  sizes: [
    { name: 'Default', value: 'default', isPlain: true },
    { name: 'Compact', value: 'compact' },
  ],
  hasNames: true,
  isWide: true,
  sample: ({ name, value }) => (
    <Menu
      aria-label={name}
      density={value as MenuDensity}
      items={[
        { label: 'Share', icon: <ShareIcon /> },
        { label: 'Move', icon: <FolderIcon /> },
      ]}
    />
  ),
  show: (size) => (
    <Paragraph as="div">
      <Menu
        aria-label="File"
        density={size as MenuDensity}
        items={[
          { label: 'Share', icon: <ShareIcon /> },
          { label: 'Move', icon: <FolderIcon /> },
        ]}
      />
    </Paragraph>
  ),
  width: 'xsmall',
  scale: 'large',
  measures: [
    {
      name: 'Lowest height',
      find: '.superui-menu.superui-menu--{size} .superui-menu__item',
      property: 'min-block-size',
      area: 'height',
      side: 'start',
    },
    {
      name: 'Side padding',
      find: '.superui-menu.superui-menu--{size} .superui-menu__item:last-child',
      property: 'padding-inline-start',
      area: 'start',
      side: 'bottom',
    },
    {
      name: 'Space next to an icon',
      find: '.superui-menu.superui-menu--{size} .superui-menu__item:last-child',
      property: 'gap',
      area: 'gap',
      side: 'bottom',
    },
    {
      name: 'Text size',
      find: '.superui-menu.superui-menu--{size} .superui-menu__item .superui-menu__item-label',
      property: 'font-size',
      tokens: {
        default: 'typography-scale-paragraph-medium-font-size',
        compact: 'typography-scale-paragraph-small-font-size',
      },
      area: 'text',
      side: 'top',
    },
    {
      name: 'Line height',
      find: '.superui-menu.superui-menu--{size} .superui-menu__item .superui-menu__item-label',
      property: 'line-height',
      tokens: {
        default: 'typography-scale-paragraph-medium-line-height',
        compact: 'typography-scale-paragraph-small-line-height',
      },
      under: 'Text size',
    },
    {
      name: 'Corners',
      find: '.superui-menu.superui-menu--{size}',
      property: 'border-radius',
      area: 'corner',
      side: 'end',
    },
  ],
} satisfies SizeDrawing;
