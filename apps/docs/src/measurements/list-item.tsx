import React from 'react';
import { DescriptionIcon } from '@superuikit/icons/DescriptionIcon';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import type { MeasureDrawing } from '../components/Anatomy/types';

export default {
  width: 'medium',
  show: () => (
    <List>
      <ListItem artwork={<DescriptionIcon />}>
        <ListItemLabel description="Ada Reed">Report</ListItemLabel>
      </ListItem>
    </List>
  ),
  measures: [
    { name: 'Lowest height', find: '.superui-list-item', property: 'min-block-size', area: 'height', side: 'start' },
    {
      name: 'Side padding',
      find: '.superui-list-item .superui-list-item__content',
      property: 'padding-inline-end',
      area: 'end',
      side: 'end',
    },
    {
      name: 'Above and below',
      find: '.superui-list-item .superui-list-item-label',
      property: 'padding-block-start',
      area: 'top',
      side: 'top',
    },
  ],
} satisfies MeasureDrawing;
