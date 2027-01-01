/* The live examples on the page of Tabs. */
import React from 'react';
import { CalendarMonthIcon } from '@superuikit/icons/CalendarMonthIcon';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { PersonIcon } from '@superuikit/icons/PersonIcon';
import { Badge } from '../../../../packages/components/src/Badge';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Tabs, type TabsProps } from '../../../../packages/components/src/Tabs';

const PROJECT = [
  { value: 'tasks', label: 'Tasks', content: 'Twelve tasks this week.' },
  { value: 'people', label: 'People', content: 'Four people work on this project.' },
  { value: 'files', label: 'Files', content: 'Two files are new.' },
];

/** Three sections of one project. */
export function Project(props: Partial<TabsProps>): React.ReactElement {
  return <Tabs aria-label="Project" tabs={PROJECT} {...props} />;
}

const DETAILS = [{ description: '12 this week' }, { description: '4 people', badge: <Badge content="New" /> }, { description: '2 are new' }];

export const Rich = () => <Project aria-label="Project with details" tabs={PROJECT.map((tab, index) => ({ ...tab, ...DETAILS[index] }))} />;

const ICONS = [CalendarMonthIcon, PersonIcon, FolderIcon];

export const Icons = () => (
  <Project
    aria-label="Project with icons"
    tabs={PROJECT.map((tab, index) => {
      const Icon = ICONS[index];
      return { ...tab, artwork: <Icon />, activeArtwork: <Icon filled /> };
    })}
  />
);

/** One tab is open, one can be opened, and one can't. */
export const TabStates = () => (
  <div className="docs-sample">
    <Tabs
      aria-label="States"
      tabs={[
        { value: 'selected', label: 'Selected', content: 'This one is open.' },
        { value: 'enabled', label: 'Enabled', content: 'Now this one is open.' },
        { value: 'disabled', label: 'Disabled', disabled: true, content: '' },
      ]}
    />
  </div>
);

const ORDERS = [
  { name: 'Order 2051', detail: 'Two desks, sent on May 4' },
  { name: 'Order 1987', detail: 'One lamp, arrived on March 12' },
];

/** Everything about one customer, in three sections. */
export const CustomerPage = ({ name }: { name: string }) => (
  <Tabs
    aria-label={name}
    tabs={[
      {
        value: 'orders',
        label: 'Orders',
        content: (
          <List>
            {ORDERS.map((order) => (
              <ListItem key={order.name}>
                <ListItemLabel description={order.detail}>{order.name}</ListItemLabel>
              </ListItem>
            ))}
          </List>
        ),
      },
      { value: 'notes', label: 'Notes', content: <Paragraph>Ada calls back on Monday about the desks.</Paragraph> },
      { value: 'contact', label: 'Contact', content: <Paragraph>Omar Haddad, omar@example.com</Paragraph> },
    ]}
  />
);
