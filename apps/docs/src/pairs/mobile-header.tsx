import React from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { DeleteIcon } from '@superuikit/icons/DeleteIcon';
import { DownloadIcon } from '@superuikit/icons/DownloadIcon';
import { EditIcon } from '@superuikit/icons/EditIcon';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { MoreVertIcon } from '@superuikit/icons/MoreVertIcon';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { nothing } from '../components/Anatomy/types';
import type { Pair, PairGroups } from '../components/Pairs';
import { field } from '../samples/modal';
import { HeaderDrawing, PhotoDrawing } from '../samples/mobile-header';

const action = (label: string, icon?: React.ReactElement) => ({ label, icon, onClick: nothing });

const share = action('Share', <ShareIcon />);
const more = action('More', <MoreVertIcon />);

const album = <Paragraph>24 photos</Paragraph>;

const names = (...all: string[]) => (
  <List>
    {all.map((name) => (
      <ListItem key={name}>
        <ListItemLabel>{name}</ListItemLabel>
      </ListItem>
    ))}
  </List>
);

const twoPages = (first: React.ReactNode, then: React.ReactNode) => (
  <Stack gap="spacing-component-large">
    {first}
    {then}
  </Stack>
);

const lamp = (
  <HeaderDrawing title="Desk lamp" onBack={nothing}>
    <Paragraph>€45</Paragraph>
  </HeaderDrawing>
);

export default [
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => (
        <HeaderDrawing title="Summer photos" onBack={nothing} actions={[share, more]}>
          {album}
        </HeaderDrawing>
      ),
      reason: 'Two icons leave room for the title. The rest is behind “More”.',
    },
    dont: {
      show: () => (
        <HeaderDrawing
          title="Summer photos"
          onBack={nothing}
          actions={[
            share,
            action('Like', <FavoriteIcon />),
            action('Edit', <EditIcon />),
            action('Download', <DownloadIcon />),
            action('Delete', <DeleteIcon />),
          ]}
        >
          {album}
        </HeaderDrawing>
      ),
      reason: 'Five icons squeeze the title away. People don’t know where they are.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => <PhotoDrawing title="Quiet hills" isFloating onBack={nothing} actions={[share]} />,
      reason: 'Each part has its own background, so it is easy to see on any photo.',
    },
    dont: {
      show: () => <PhotoDrawing className="docs-phone__bare" title="Quiet hills" onBack={nothing} actions={[share]} />,
      reason: 'The arrow and the title get lost in the photo.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => (
        <HeaderDrawing title="Summer photos" onBack={nothing}>
          {album}
        </HeaderDrawing>
      ),
      reason: 'The arrow leads back to all albums. Only the first page has none.',
    },
    dont: {
      show: () => <HeaderDrawing title="Summer photos">{album}</HeaderDrawing>,
      reason: 'There is no way back in sight, so people close the app and start again.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => (
        <HeaderDrawing title="Edit contact" onBack={nothing} actions={[action('Save')]}>
          {field('Name', 'Omar Haddad')}
        </HeaderDrawing>
      ),
      reason: '“Save” says what happens. Nobody has to guess.',
    },
    dont: {
      show: () => (
        <HeaderDrawing title="Edit contact" onBack={nothing} actions={[action('Save', <CheckIcon />)]}>
          {field('Name', 'Omar Haddad')}
        </HeaderDrawing>
      ),
      reason: 'A check mark can mean save, send or done.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () =>
        twoPages(
          lamp,
          <HeaderDrawing title="Results for “lamp”" onBack={nothing}>
            {names('Desk lamp', 'Floor lamp')}
          </HeaderDrawing>,
        ),
      reason: 'From the lamp, the arrow goes back to the search that people came from.',
    },
    dont: {
      show: () => twoPages(lamp, <HeaderDrawing title="Shop">{names('Kitchen', 'Office')}</HeaderDrawing>),
      reason: 'The arrow goes to the first page. The search is gone, and people type it again.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Titles: [
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => (
          <HeaderDrawing title="Edit photo" onBack={nothing} actions={[share, more]}>
            {album}
          </HeaderDrawing>
        ),
        reason: 'Two words fit next to two icons.',
      },
      dont: {
        show: () => (
          <HeaderDrawing title="Edit the photo from last summer" onBack={nothing} actions={[share, more]}>
            {album}
          </HeaderDrawing>
        ),
        reason: 'The end is cut off, and that is the part that says which photo.',
      },
    },
  ],
};
