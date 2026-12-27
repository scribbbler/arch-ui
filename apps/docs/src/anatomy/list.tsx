import React from 'react';
import { DescriptionIcon } from '@superuikit/icons/DescriptionIcon';
import { MoreHorizIcon } from '@superuikit/icons/MoreHorizIcon';
import { Button } from '../../../../packages/components/src/Button';
import { List, ListHeading, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Stack } from '../../../../packages/components/src/Stack';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'small',
    scale: 'medium',
    show: () => (
      <Stack gap="spacing-component-small">
        <ListHeading
          heading="Recent files"
          subHeading="From this week"
          endEnhancer={
            <Button size="xsmall" kind="tertiary" shape="square" startEnhancer={<MoreHorizIcon />} aria-label="More" />
          }
        />
        <List>
          <ListItem artwork={<DescriptionIcon />}>
            <ListItemLabel>Report</ListItemLabel>
          </ListItem>
          <ListItem artwork={<DescriptionIcon />}>
            <ListItemLabel>Invoice</ListItemLabel>
          </ListItem>
        </List>
      </Stack>
    ),
    parts: [
      {
        name: 'Heading',
        need: 'optional',
        use: 'Names the list.',
        find: '.superui-list-heading__heading',
        side: 'top',
      },
      {
        name: 'Supporting text',
        need: 'optional',
        use: 'A few more words under the heading.',
        find: '.superui-list-heading__subheading',
        side: 'start',
      },
      {
        name: 'Heading action',
        need: 'optional',
        use: 'A button or a link for the whole list.',
        find: '.superui-list-heading .superui-button',
        side: 'end',
      },
      { name: 'List', need: 'required', use: 'Holds the rows.', find: '.superui-list', side: 'start', isGroup: true },
      { name: 'Row', need: 'required', use: 'One thing in the list.', find: '.superui-list-item', side: 'end' },
    ],
  },
] satisfies AnatomyData;
