import React from 'react';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { DescriptionIcon } from '@superuikit/icons/DescriptionIcon';
import { MoreHorizIcon } from '@superuikit/icons/MoreHorizIcon';
import { Avatar } from '../../../../packages/components/src/Avatar';
import { Badge } from '../../../../packages/components/src/Badge';
import { Button } from '../../../../packages/components/src/Button';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Radio } from '../../../../packages/components/src/Radio';
import { Toggle } from '../../../../packages/components/src/Toggle';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

const words = <ListItemLabel description="Description">Label</ListItemLabel>;
const icon = <DescriptionIcon />;

export default [
  {
    caption: 'Parts of a row',
    width: 'small',
    show: () => (
      <div className="docs-anatomy__edged">
        <List>
          <ListItem artwork={icon} endEnhancer="Detail">
            {words}
          </ListItem>
        </List>
      </div>
    ),
    parts: [
      {
        name: 'Leading content',
        need: 'optional',
        use: 'An icon or a picture. Use one of these.',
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
        name: 'Trailing content',
        need: 'optional',
        use: 'A detail, a control or an arrow. Use one of these.',
        find: '.superui-list-item__end-enhancer',
        side: 'end',
      },
    ],
  },
  {
    caption: 'What can go at the start and the end',
    width: 'small',
    columns: { start: 'Leading content', end: 'Trailing content' },
    isAtEdge: true,
    show: () => (
      <div className="docs-anatomy__edged">
        <List>
          <ListItem artwork={<Avatar name="Ada Reed" />} control={<Radio value="a" checked onChange={nothing} />}>
            {words}
          </ListItem>
          <ListItem artwork={icon} artworkSize="large" control={<Checkbox checked onChange={nothing} />}>
            {words}
          </ListItem>
          <ListItem artwork={icon} control={<Toggle checked onChange={nothing} />}>
            {words}
          </ListItem>
          <ListItem
            artwork={icon}
            artworkSize="small"
            endEnhancer={
              <Button
                kind="secondary"
                size="small"
                shape="circle"
                aria-label="More"
                startEnhancer={<MoreHorizIcon />}
              />
            }
          >
            {words}
          </ListItem>
          <ListItem
            endEnhancer={
              <Button kind="secondary" size="small">
                Action
              </Button>
            }
          >
            {words}
          </ListItem>
          <ListItem endEnhancer={<ChevronRightIcon />}>{words}</ListItem>
          <ListItem endEnhancer={words}>{words}</ListItem>
          <ListItem endEnhancer={<Badge>New</Badge>}>{words}</ListItem>
        </List>
      </div>
    ),
    parts: [
      {
        name: 'Avatar',
        need: 'optional',
        use: 'A person or a team.',
        find: '.superui-list-item:nth-child(1) .superui-list-item__artwork',
        side: 'start',
      },
      {
        name: 'Large icon',
        need: 'optional',
        use: 'For rows with a lot of room, where people look for the icon first.',
        find: '.superui-list-item:nth-child(2) .superui-list-item__artwork',
        side: 'start',
      },
      {
        name: 'Medium icon',
        need: 'optional',
        use: 'Use this one when you are not sure.',
        find: '.superui-list-item:nth-child(3) .superui-list-item__artwork',
        side: 'start',
      },
      {
        name: 'Small icon',
        need: 'optional',
        use: 'For small rows with little room.',
        find: '.superui-list-item:nth-child(4) .superui-list-item__artwork',
        side: 'start',
      },
      {
        name: 'Label',
        need: 'required',
        use: 'Names the row.',
        find: '.superui-list-item:nth-child(5) .superui-list-item-label',
        side: 'start',
      },
      {
        name: 'Radio',
        need: 'optional',
        use: 'People choose one row.',
        find: '.superui-list-item:nth-child(1) .superui-list-item__control',
        side: 'end',
      },
      {
        name: 'Checkbox',
        need: 'optional',
        use: 'People choose as many rows as they like.',
        find: '.superui-list-item:nth-child(2) .superui-list-item__control',
        side: 'end',
      },
      {
        name: 'Toggle',
        need: 'optional',
        use: 'Turns a setting on or off.',
        find: '.superui-list-item:nth-child(3) .superui-list-item__control',
        side: 'end',
      },
      {
        name: 'Icon button',
        need: 'optional',
        use: 'An action for this row.',
        find: '.superui-list-item:nth-child(4) .superui-list-item__end-enhancer',
        side: 'end',
      },
      {
        name: 'Button',
        need: 'optional',
        use: 'An action that needs a word.',
        find: '.superui-list-item:nth-child(5) .superui-list-item__end-enhancer',
        side: 'end',
      },
      {
        name: 'Arrow',
        need: 'optional',
        use: 'The row opens another page.',
        find: '.superui-list-item:nth-child(6) .superui-list-item__end-enhancer',
        side: 'end',
      },
      {
        name: 'Up to two lines',
        need: 'optional',
        use: 'A detail, such as a price with a date.',
        find: '.superui-list-item:nth-child(7) .superui-list-item__end-enhancer',
        side: 'end',
      },
      {
        name: 'Badge',
        need: 'optional',
        use: 'A state, such as new.',
        find: '.superui-list-item:nth-child(8) .superui-list-item__end-enhancer',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
