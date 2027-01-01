/* The live examples on the page of Menu. */
import React, { useState } from 'react';
import { ContentCopyIcon } from '@superuikit/icons/ContentCopyIcon';
import { DeleteIcon } from '@superuikit/icons/DeleteIcon';
import { EditIcon } from '@superuikit/icons/EditIcon';
import { MoreHorizIcon } from '@superuikit/icons/MoreHorizIcon';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { Avatar } from '../../../../packages/components/src/Avatar';
import { Badge } from '../../../../packages/components/src/Badge';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import type { MenuItem } from '../../../../packages/components/src/Menu';
import { MenuButton } from '../../../../packages/components/src/MenuButton';
import { Paragraph } from '../../../../packages/components/src/Paragraph';

const line: MenuItem = { label: '', divider: true };

const eventItems: MenuItem[] = [
  { label: 'Edit event', icon: <EditIcon /> },
  { label: 'Copy event', icon: <ContentCopyIcon />, description: 'Same day, next week' },
  { label: 'Share', icon: <ShareIcon />, items: [{ label: 'Copy link' }, { label: 'Send by email' }] },
  line,
  { label: 'Cancel event', icon: <DeleteIcon />, danger: true },
];

export const EventMenus = () => (
  <>
    <MenuButton items={eventItems}>Actions</MenuButton>
    <MenuButton aria-label="More for Team meeting" showArrow={false} shape="circle" items={eventItems}>
      <MoreHorizIcon />
    </MenuButton>
  </>
);

export const WithExtras = () => (
  <MenuButton
    items={[
      { label: 'Waiting list', badge: <Badge size="small">3</Badge> },
      { label: 'Print', detail: 'Ctrl P' },
      { label: 'Move to June', disabled: true, description: 'June opens in May' },
    ]}
  >
    Team meeting
  </MenuButton>
);

export function ViewMenu(): React.ReactElement {
  const [photos, setPhotos] = useState(true);
  const [sort, setSort] = useState('Date');
  return (
    <MenuButton
      items={[
        { type: 'checkbox', label: 'Show photos', checked: photos, onSelect: () => setPhotos(!photos) },
        line,
        {
          type: 'group',
          label: 'Sort by',
          items: ['Date', 'Name', 'Size'].map((label) => ({ type: 'radio', label, checked: label === sort, onSelect: () => setSort(label) })),
        },
      ]}
    >
      View
    </MenuButton>
  );
}

export function SettingsMenu(): React.ReactElement {
  const [isOn, setIsOn] = useState(true);
  return (
    <MenuButton
      items={[
        { type: 'checkbox', mark: 'switch', label: 'Event reminders', checked: isOn, onSelect: () => setIsOn(!isOn) },
        { label: 'All settings', href: '#settings' },
      ]}
    >
      Settings
    </MenuButton>
  );
}

export const AccountMenu = () => (
  <MenuButton
    items={[
      { label: 'Mia Okafor', description: 'mia@example.com', picture: <Avatar name="Mia Okafor" size="medium" />, href: '#mia' },
      line,
      { label: 'Your orders', href: '#orders' },
      { label: 'Help', href: '#help', target: '_blank' },
      line,
      { label: 'Sign out' },
    ]}
  >
    Account
  </MenuButton>
);

const group = (label: string, ...names: string[]): MenuItem => ({ type: 'group', label, items: names.map((name) => ({ label: name })) });

export const ProjectMenu = () => (
  <MenuButton
    searchable
    items={[
      group('Design', 'Website', 'Logo', 'Packaging'),
      group('Research', 'Interviews', 'Survey', 'Price study', 'Test results'),
      group('Sales', 'Spring offer', 'New customers', 'Trade fair'),
    ]}
  >
    Go to a project
  </MenuButton>
);

export function SortedMenu(): React.ReactElement {
  const [pages, setPages] = useState<MenuItem[]>(['Projects', 'Calendar', 'Files', 'Reports'].map((label) => ({ label })));
  return (
    <MenuButton density="compact" items={pages} onReorder={setPages}>
      Your pages
    </MenuButton>
  );
}

const FILES = ['Yearly report', 'Office plan', 'Team photo'];

/** Each file has a menu. Copying and deleting change the list. */
export function FileList(): React.ReactElement {
  const [files, setFiles] = useState(FILES);
  const [isCopied, setIsCopied] = useState('');
  if (!files.length) return <Paragraph>No files left.</Paragraph>;
  return (
    <List>
      {files.map((name) => (
        <ListItem
          key={name}
          endEnhancer={
            <MenuButton
              aria-label={`More for ${name}`}
              kind="tertiary"
              shape="circle"
              showArrow={false}
              align="end"
              items={[
                { label: 'Copy link', onSelect: () => setIsCopied(name) },
                { label: 'Move to top', disabled: files[0] === name, onSelect: () => setFiles([name, ...files.filter((each) => each !== name)]) },
                line,
                { label: 'Delete file', danger: true, onSelect: () => setFiles(files.filter((each) => each !== name)) },
              ]}
            >
              <MoreHorizIcon />
            </MenuButton>
          }
        >
          <ListItemLabel description={isCopied === name ? 'Link copied' : 'Changed today'}>{name}</ListItemLabel>
        </ListItem>
      ))}
    </List>
  );
}
