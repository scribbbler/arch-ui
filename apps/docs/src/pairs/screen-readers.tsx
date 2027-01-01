import React from 'react';
import { ArrowBackIcon } from '@superuikit/icons/ArrowBackIcon';
import { DeleteIcon } from '@superuikit/icons/DeleteIcon';
import { NotificationsIcon } from '@superuikit/icons/NotificationsIcon';
import { PauseIcon } from '@superuikit/icons/PauseIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { Label } from '../../../../packages/components/src/Label';
import { Link } from '../../../../packages/components/src/Link';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tag } from '../../../../packages/components/src/Tag';
import type { Pair, PairGroups } from '../components/Pairs';
import { Field } from '../samples/form-field';
import { Heard } from '../samples/screen-readers';

const nothing = () => undefined;

/* ─── Names ──────────────────────────────────────────────────────────────────── */

const ACCOUNT = [
  ['Name', 'Omar Haddad'],
  ['Address', '12 North Street'],
];

const showAccount = (getLink: (name: string) => string) => () => (
  <Stack gap="spacing-component-large">
    <List>
      {ACCOUNT.map(([name, value]) => (
        <ListItem key={name} endEnhancer={<Link href="#accessible-names">{getLink(name)}</Link>}>
          <ListItemLabel description={value}>{name}</ListItemLabel>
        </ListItem>
      ))}
    </List>
    <Heard>{ACCOUNT.map(([name]) => `${getLink(name)}, link`)}</Heard>
  </Stack>
);

const showIcon = (icon: React.ReactElement, name: string) => () => (
  <Stack gap="spacing-component-large">
    <Inline justify="center">
      <Button kind="secondary" shape="square" aria-label={name}>
        {icon}
      </Button>
    </Inline>
    <Heard>{`${name}, button`}</Heard>
  </Stack>
);

const showSave = (heard: string) => () => (
  <Stack gap="spacing-component-large">
    <Inline justify="center">
      <Button>Save</Button>
    </Inline>
    <Heard>{heard}</Heard>
  </Stack>
);

const showPhotos = (...filters: string[]) => () => (
  <Stack gap="spacing-component-medium">
    <Label size="large">Photos</Label>
    <Inline gap="spacing-component-small">
      {filters.map((filter) => (
        <Tag key={filter} size="medium" clickable onClick={nothing}>
          {filter}
        </Tag>
      ))}
    </Inline>
    <Heard>{filters.map((filter) => `${filter}, button`)}</Heard>
  </Stack>
);

const showSearch = (...heard: string[]) => () => (
  <Stack gap="spacing-component-large">
    <Field label="Where to?">
      <Input defaultValue="Oslo" />
    </Field>
    <Heard>{heard}</Heard>
  </Stack>
);

/* ─── Moving around ──────────────────────────────────────────────────────────── */

const Stop = ({ children }: { children: React.ReactNode }) => <div className="docs-screen-readers-stop">{children}</div>;

const train = [<Label key="when">9 AM</Label>, <Paragraph key="where">Oslo</Paragraph>, <Label key="price">€32</Label>];

const OneStop = () => (
  <Stack gap="spacing-component-large">
    <Stop>
      <Inline justify="space-between">{train}</Inline>
    </Stop>
    <Heard>9 AM, Oslo, €32, link</Heard>
  </Stack>
);

const ThreeStops = () => (
  <Stack gap="spacing-component-large">
    <Inline justify="space-between">
      {train.map((part) => (
        <Stop key={part.key}>{part}</Stop>
      ))}
    </Inline>
    <Heard>{['9 AM, link', 'Oslo, link', '€32, link']}</Heard>
  </Stack>
);

const message = (
  <Stack gap="spacing-component-xsmall">
    <Label>Mei Tanaka</Label>
    <Paragraph size="small">See you on Friday</Paragraph>
  </Stack>
);

const WithButton = () => (
  <List>
    <ListItem
      endEnhancer={
        <Button kind="tertiary" size="small" shape="square" aria-label="Delete the message from Mei Tanaka">
          <DeleteIcon size={20} />
        </Button>
      }
    >
      <ListItemLabel description="See you on Friday">Mei Tanaka</ListItemLabel>
    </ListItem>
  </List>
);

const WithSwipe = () => (
  <Stack gap="spacing-component-small">
    <div className="docs-screen-readers-swipe">
      <div className="docs-screen-readers-swipe__row">{message}</div>
      <div className="docs-screen-readers-swipe__end">
        <DeleteIcon size={20} />
      </div>
    </div>
    <Inline gap="spacing-component-small" justify="center">
      <ArrowBackIcon size={20} />
      <Label size="small">Swipe to delete</Label>
    </Inline>
  </Stack>
);

const PHOTOS = Array.from({ length: 8 }, (_, index) => index + 21);

const showAlbum = (here: number) => () => (
  <Stack gap="spacing-component-large">
    <Label>People close photo 26</Label>
    <div className="docs-screen-readers-album">
      {PHOTOS.map((photo) => (
        <div key={photo} className={`docs-screen-readers-photo${photo === here ? ' docs-screen-readers-photo--here' : ''}`}>
          {photo}
        </div>
      ))}
    </div>
  </Stack>
);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: { show: () => <OneStop />, reason: 'The whole row is one link, so people hear one train at a time.' },
    dont: { show: () => <ThreeStops />, reason: 'Three stops for one train. With ten trains, that makes thirty.' },
  },
  {
    isFull: true,
    do: { show: () => <WithButton />, reason: 'Everyone can press a button.' },
    dont: { show: () => <WithSwipe />, reason: 'With a screen reader on, a swipe only goes to another thing. Nothing gets deleted.' },
  },
  {
    isFull: true,
    do: { show: showAlbum(26), reason: 'People are back where they were, and go on from there. Our dialogs do this for you.' },
    dont: { show: showAlbum(21), reason: 'Back to the first photo. People have to find their place again.' },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'Accessible names': [
    {
      isFull: true,
      do: { show: showAccount((name) => `Change ${name.toLowerCase()}`), reason: 'Each link says what it changes, also in a list of only links.' },
      dont: { show: showAccount(() => 'Change'), reason: 'Two links, one name. Which one is for the address?' },
    },
    {
      isFull: true,
      do: { show: showIcon(<NotificationsIcon size={20} />, 'Notifications'), reason: 'One word. That it is a button is said anyway.' },
      dont: { show: showIcon(<NotificationsIcon size={20} />, 'Notifications button icon'), reason: 'People hear “button” twice, and “icon” helps nobody.' },
    },
    {
      isFull: true,
      do: { show: showIcon(<PauseIcon size={20} filled />, 'Pause'), reason: 'The music plays, and the button says what it does now.' },
      dont: {
        show: () => (
          <Stack gap="spacing-component-large">
            <Inline justify="center">
              <Button kind="secondary" shape="square" aria-label="Play">
                <PauseIcon size={20} filled />
              </Button>
            </Inline>
            <Heard>Play, button</Heard>
          </Stack>
        ),
        reason: 'The icon changed, and the name didn’t. The voice offers what people did already.',
      },
    },
    {
      isFull: true,
      do: { show: showPhotos('People', 'Places', 'Food'), reason: 'The title says that these are photos. One word is left to hear.' },
      dont: {
        show: showPhotos('Photos of people', 'Photos of places', 'Photos of food'),
        reason: 'Every name starts the same, so people wait for the word that matters.',
      },
    },
    {
      isFull: true,
      do: { show: showSave('Save, button'), reason: 'Everyone knows how to press a button.' },
      dont: { show: showSave('Save, button. Press this button to save your changes.'), reason: 'The hint says it all again, each time people come by.' },
    },
  ],
  'Fewer announcements': [
    {
      isFull: true,
      do: { show: showSearch('3 trains to Oslo'), reason: 'It waits until people stop typing, then says the result once.' },
      dont: {
        show: showSearch('240 trains', '31 trains', '8 trains', '3 trains to Oslo'),
        reason: 'A number after each letter. People can’t hear what they type.',
      },
    },
  ],
};
