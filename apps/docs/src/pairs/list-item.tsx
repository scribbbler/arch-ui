import React from 'react';
import { ArrowForwardIcon } from '@superuikit/icons/ArrowForwardIcon';
import { CallIcon } from '@superuikit/icons/CallIcon';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { CoffeeIcon } from '@superuikit/icons/CoffeeIcon';
import { CreditCardIcon } from '@superuikit/icons/CreditCardIcon';
import { DarkModeIcon } from '@superuikit/icons/DarkModeIcon';
import { DeleteIcon } from '@superuikit/icons/DeleteIcon';
import { DescriptionIcon } from '@superuikit/icons/DescriptionIcon';
import { DownloadIcon } from '@superuikit/icons/DownloadIcon';
import { FavoriteIcon } from '@superuikit/icons/FavoriteIcon';
import { LanguageIcon } from '@superuikit/icons/LanguageIcon';
import { LightModeIcon } from '@superuikit/icons/LightModeIcon';
import { LockIcon } from '@superuikit/icons/LockIcon';
import { MoreHorizIcon } from '@superuikit/icons/MoreHorizIcon';
import { MusicNoteIcon } from '@superuikit/icons/MusicNoteIcon';
import { NotificationsIcon } from '@superuikit/icons/NotificationsIcon';
import { PersonIcon } from '@superuikit/icons/PersonIcon';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { ShareIcon } from '@superuikit/icons/ShareIcon';
import { TvIcon } from '@superuikit/icons/TvIcon';
import { VolumeUpIcon } from '@superuikit/icons/VolumeUpIcon';
import { WarningIcon } from '@superuikit/icons/WarningIcon';
import { WifiIcon } from '@superuikit/icons/WifiIcon';
import { Avatar } from '../../../../packages/components/src/Avatar';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { List, ListItem, ListItemLabel, type ListItemProps } from '../../../../packages/components/src/List';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tag } from '../../../../packages/components/src/Tag';
import { Tile } from '../../../../packages/components/src/Tile';
import { Toggle } from '../../../../packages/components/src/Toggle';
import { nothing } from '../components/Anatomy/types';
import { BadgeIllustration } from '../components/BadgeIllustration';
import type { Pair, PairGroups } from '../components/Pairs';

interface Row extends Omit<ListItemProps, 'children'> {
  name: string;
  detail?: string;
}

const OPENS = { href: '#best-practices' };

const show = (rows: Row[]) =>
  function Rows() {
    return (
      <List>
        {rows.map(({ name, detail, ...row }) => (
          <ListItem key={name} {...row}>
            <ListItemLabel description={detail}>{name}</ListItemLabel>
          </ListItem>
        ))}
      </List>
    );
  };

/** Buttons with only an icon, for the end of a row. */
const makeButtons = (icons: Record<string, React.ReactElement>, about: string) => (
  <>
    {Object.entries(icons).map(([name, icon]) => (
      <Button key={name} kind="secondary" size="small" shape="circle" aria-label={`${name}: ${about}`} onClick={nothing}>
        {icon}
      </Button>
    ))}
  </>
);

const DESKS = [
  { name: 'By the window', detail: 'Bright all day' },
  { name: 'In the corner', detail: 'The quietest one' },
];

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Purpose: [
    {
      isFull: true,
      do: {
        show: show([
          { name: 'Invoice 1043', detail: '€60.00', ...OPENS, endEnhancer: <ChevronRightIcon /> },
          { name: 'Invoice 1042', detail: '€18.50', ...OPENS, endEnhancer: <ChevronRightIcon /> },
        ]),
        reason: 'The whole row opens the invoice, so people can press anywhere.',
      },
      dont: {
        show: show(
          ['Invoice 1043', 'Invoice 1042'].map((name, index) => ({
            name,
            detail: index ? '€18.50' : '€60.00',
            endEnhancer: (
              <Button size="small" kind="secondary">
                Open
              </Button>
            ),
          })),
        ),
        reason: 'Only the small button works. It repeats what the row could do by itself.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => (
          <Stack gap="spacing-component-small">
            {DESKS.map(({ name, detail }, index) => (
              <Tile key={name} label={name} description={detail} defaultSelected={index === 0} />
            ))}
          </Stack>
        ),
        reason: 'An edge and round corners say: pick one of these.',
      },
      dont: { show: show(DESKS.map((desk) => ({ ...desk, onClick: nothing }))), reason: 'Plain rows look like pages to open, and nobody sees what is chosen.' },
    },
  ],
  Hierarchy: [
    {
      isFull: true,
      do: {
        show: show([
          { name: 'Budget 2027', detail: 'Draft, changed today', artwork: <DescriptionIcon /> },
          { name: 'Budget 2026', detail: 'Final, changed in March', artwork: <DescriptionIcon /> },
        ]),
        reason: 'The name stays in one piece. The second line has room for the rest.',
      },
      dont: {
        show: () => (
          <List>
            {['Draft', 'Final'].map((state, index) => (
              <ListItem key={state} artwork={<DescriptionIcon />}>
                <ListItemLabel description={index ? 'Changed in March' : 'Changed today'}>
                  <Inline gap="spacing-component-xsmall" align="center">
                    Budget
                    <Tag size="small">{state}</Tag>
                    {index ? 2026 : 2027}
                  </Inline>
                </ListItemLabel>
              </ListItem>
            ))}
          </List>
        ),
        reason: 'A tag breaks the name in two, and people read it twice.',
      },
    },
  ],
  Buttons: [
    {
      isFull: true,
      do: {
        show: show([
          { name: 'Omar Haddad', detail: 'Sales', ...OPENS, artwork: <PersonIcon />, endEnhancer: makeButtons({ Call: <CallIcon /> }, 'Omar Haddad') },
        ]),
        reason: 'The gray circle can be pressed by itself. The row opens his page.',
      },
      dont: {
        show: show([{ name: 'Omar Haddad', detail: 'Sales', ...OPENS, artwork: <PersonIcon />, endEnhancer: <CallIcon /> }]),
        reason: 'With a plain icon, it looks as if the whole row calls Omar.',
      },
    },
    {
      isFull: true,
      do: {
        show: show([
          {
            name: 'Morning song',
            ...OPENS,
            endEnhancer: makeButtons({ Like: <FavoriteIcon />, More: <MoreHorizIcon /> }, 'Morning song'),
          },
        ]),
        reason: 'The row, a heart and a menu are three things to press. The menu has the rest.',
      },
      dont: {
        show: show([
          {
            name: 'Morning song',
            ...OPENS,
            endEnhancer: makeButtons(
              { Like: <FavoriteIcon />, Share: <ShareIcon />, Download: <DownloadIcon />, Delete: <DeleteIcon /> },
              'Morning song',
            ),
          },
        ]),
        reason: 'Five things to press in one row. The buttons get more room than the song.',
      },
    },
    {
      isFull: true,
      do: {
        show: show([
          { name: 'Evening song', artwork: <MusicNoteIcon />, endEnhancer: makeButtons({ Like: <FavoriteIcon />, More: <MoreHorizIcon /> }, 'Evening song') },
        ]),
        reason: 'There is space around each button, so a thumb hits the right one.',
      },
      dont: {
        show: () => (
          <List>
            <ListItem
              artwork={<MusicNoteIcon />}
              endEnhancer={
                <Inline wrap={false}>
                  <FavoriteIcon size={16} />
                  <DeleteIcon size={16} />
                </Inline>
              }
            >
              <ListItemLabel>Evening song</ListItemLabel>
            </ListItem>
          </List>
        ),
        reason: 'The icons are small and touch each other. People like a song, and delete it instead.',
      },
    },
  ],
  Icons: [
    {
      isFull: true,
      do: {
        show: show([
          { name: 'Notifications', ...OPENS, artwork: <NotificationsIcon /> },
          { name: 'Language', ...OPENS, artwork: <LanguageIcon /> },
          { name: 'Privacy', ...OPENS, artwork: <LockIcon /> },
        ]),
        reason: 'A plain icon belongs to its row.',
      },
      dont: {
        show: show(
          Object.entries({ Notifications: <NotificationsIcon />, Language: <LanguageIcon />, Privacy: <LockIcon /> }).map(([name, icon]) => ({
            name,
            ...OPENS,
            artwork: (
              <Button kind="secondary" size="small" shape="circle" aria-label={name}>
                {icon}
              </Button>
            ),
          })),
        ),
        reason: 'With a gray circle, each icon looks like a button of its own.',
      },
    },
    {
      isFull: true,
      do: {
        show: show([
          { name: 'Language', detail: 'English', ...OPENS, artwork: <LanguageIcon />, endEnhancer: <ChevronRightIcon /> },
          { name: 'Dark theme', artwork: <DarkModeIcon />, control: <Toggle defaultChecked /> },
        ]),
        reason: 'The arrow says that a page opens. The switch works right here.',
      },
      dont: {
        show: show([
          { name: 'Language', detail: 'English', ...OPENS, artwork: <LanguageIcon />, endEnhancer: <ChevronRightIcon /> },
          { name: 'Dark theme', artwork: <DarkModeIcon />, control: <Toggle defaultChecked />, endEnhancer: <ChevronRightIcon /> },
        ]),
        reason: 'An arrow beside a switch makes people wait for a page that never comes.',
      },
    },
    {
      isFull: true,
      do: {
        show: show([{ name: 'Payment methods', detail: 'Two cards', ...OPENS, artwork: <CreditCardIcon />, endEnhancer: <ChevronRightIcon /> }]),
        reason: 'People know this small arrow head. It means: there is more behind this row.',
      },
      dont: {
        show: show([{ name: 'Payment methods', detail: 'Two cards', ...OPENS, artwork: <CreditCardIcon />, endEnhancer: <ArrowForwardIcon /> }]),
        reason: 'A long arrow looks like “send” or “next step”.',
      },
    },
    {
      isFull: true,
      do: {
        show: show([
          { name: 'Card ending in 4242', detail: 'Runs out this month', ...OPENS, artwork: <CreditCardIcon />, endEnhancer: <WarningIcon /> },
        ]),
        reason: 'The sign catches the eye, and the words say what is wrong.',
      },
      dont: {
        show: show([{ name: 'Card ending in 4242', ...OPENS, artwork: <CreditCardIcon />, endEnhancer: <WarningIcon /> }]),
        reason: 'A sign without words leaves people guessing.',
      },
    },
    {
      isFull: true,
      do: {
        show: show([
          { name: 'Large room', detail: 'Seats 12', ...OPENS },
          { name: 'Small room', detail: 'Seats 4', ...OPENS },
        ]),
        reason: 'One detail in words is enough to choose.',
      },
      dont: {
        show: show(
          ['Large room', 'Small room'].map((name) => ({
            name,
            ...OPENS,
            endEnhancer: (
              <>
                <TvIcon size={20} />
                <CoffeeIcon size={20} />
                <LightModeIcon size={20} />
                <VolumeUpIcon size={20} />
                <WifiIcon size={20} />
              </>
            ),
          })),
        ),
        reason: 'Nobody knows what five icons mean, and both rooms look the same.',
      },
    },
  ],
  Size: [
    {
      isFull: true,
      do: {
        show: show(['Ada Reed', 'Omar Haddad', 'Mei Tanaka'].map((name) => ({ name, shape: 'round' as const, artwork: <Avatar name={name} size="small" /> }))),
        reason: 'All pictures have one size, so the names start on the same line.',
      },
      dont: {
        show: show([
          { name: 'Ada Reed', shape: 'round', artwork: <Avatar name="Ada Reed" size="large" /> },
          { name: 'Omar Haddad', artwork: <PersonIcon /> },
          { name: 'Mei Tanaka' },
        ]),
        reason: 'A large picture, a small icon, then nothing. The names jump.',
      },
    },
    {
      isFull: true,
      do: {
        show: show([
          { name: 'Shared calendar', detail: 'For the whole team', artwork: <BadgeIllustration name="calendar" /> },
          { name: 'Reminders', detail: 'An hour before you start', artwork: <BadgeIllustration name="bell" /> },
          { name: 'Quick search', detail: 'In all your projects', artwork: <BadgeIllustration name="search" /> },
        ]),
        reason: 'Every row has a badge, so all three look equally important.',
      },
      dont: {
        show: show([
          { name: 'Shared calendar', detail: 'For the whole team', artwork: <BadgeIllustration name="calendar" /> },
          { name: 'Reminders', detail: 'An hour before you start', artwork: <NotificationsIcon /> },
          { name: 'Quick search', detail: 'In all your projects', artwork: <SearchIcon /> },
        ]),
        reason: 'One badge and two small icons. The first row shouts, and the words don’t line up.',
      },
    },
  ],
};

export const content: PairGroups = {
  Names: [
    {
      isFull: true,
      do: {
        show: show([
          { name: 'Large room', detail: 'Seats 12', ...OPENS },
          { name: 'Small room', detail: 'Seats 4', ...OPENS },
        ]),
        reason: 'Each name says what opens, even without the words around it.',
      },
      dont: {
        show: () => (
          <List>
            {['Seats 12', 'Seats 4'].map((detail) => (
              <ListItem key={detail} {...OPENS}>
                <ListItemLabel description={detail}>More</ListItemLabel>
              </ListItem>
            ))}
          </List>
        ),
        reason: '“More” could open anything, and here it does so twice.',
      },
    },
  ],
};
