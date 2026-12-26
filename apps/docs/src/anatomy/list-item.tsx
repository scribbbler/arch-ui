import React from 'react';
import { DescriptionIcon } from '@superuikit/icons/DescriptionIcon';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    scale: 'medium',
    show: () => (
      <List>
        <ListItem artwork={<DescriptionIcon />} endEnhancer="2 MB">
          <ListItemLabel description="Ada Reed">Report</ListItemLabel>
        </ListItem>
      </List>
    ),
    parts: [
      {
        name: 'Artwork',
        need: 'optional',
        use: 'An icon or a picture.',
        find: '.superui-list-item__artwork',
        side: 'start',
      },
      {
        name: 'Label',
        need: 'required',
        use: 'Names the row.',
        find: '.superui-list-item-label__content',
        side: 'top',
      },
      {
        name: 'Description',
        need: 'optional',
        use: 'A few more words.',
        find: '.superui-list-item-label__description',
        side: 'bottom',
      },
      {
        name: 'End content',
        need: 'optional',
        use: 'A detail, a button or an arrow.',
        find: '.superui-list-item__end-enhancer',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
