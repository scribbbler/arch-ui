import React from 'react';
import { DescriptionIcon } from '@superuikit/icons/DescriptionIcon';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import type { Pair } from '../components/Pairs';

export default [
  {
    do: {
      show: () => (
        <List>
          <ListItem artwork={<DescriptionIcon />}>
            <ListItemLabel description="Today">Report</ListItemLabel>
          </ListItem>
          <ListItem artwork={<DescriptionIcon />}>
            <ListItemLabel description="Yesterday">Invoice</ListItemLabel>
          </ListItem>
        </List>
      ),
      reason: 'Every row has the same parts in the same place.',
    },
    dont: {
      show: () => (
        <List>
          <ListItem artwork={<DescriptionIcon />}>
            <ListItemLabel description="Today">Report</ListItemLabel>
          </ListItem>
          <ListItem>
            <ListItemLabel>Yesterday: Invoice</ListItemLabel>
          </ListItem>
        </List>
      ),
      reason: 'People have to search each row again.',
    },
  },
] satisfies Pair[];
