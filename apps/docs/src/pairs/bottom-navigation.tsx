import React from 'react';
import { CalendarMonthIcon } from '@superuikit/icons/CalendarMonthIcon';
import { CallIcon } from '@superuikit/icons/CallIcon';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { DescriptionIcon } from '@superuikit/icons/DescriptionIcon';
import { EditIcon } from '@superuikit/icons/EditIcon';
import { FolderIcon } from '@superuikit/icons/FolderIcon';
import { HomeIcon } from '@superuikit/icons/HomeIcon';
import { MailIcon } from '@superuikit/icons/MailIcon';
import { PersonIcon } from '@superuikit/icons/PersonIcon';
import { SettingsIcon } from '@superuikit/icons/SettingsIcon';
import { TuneIcon } from '@superuikit/icons/TuneIcon';
import { BottomNavigation, type BottomNavItem } from '../../../../packages/components/src/BottomNavigation';
import { Box } from '../../../../packages/components/src/Box';
import { Label } from '../../../../packages/components/src/Label';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import '../samples/bottom-navigation.css';

const ICONS = {
  Home: HomeIcon,
  Calendar: CalendarMonthIcon,
  Messages: MailIcon,
  Profile: PersonIcon,
  Calls: CallIcon,
  Files: FolderIcon,
  Tasks: CheckIcon,
  Notes: DescriptionIcon,
  Write: EditIcon,
  Unread: MailIcon,
  Read: CheckIcon,
};
type Place = keyof typeof ICONS;

const makePlaces = (labels: Place[], badges: Partial<Record<Place, BottomNavItem['badge']>> = {}): BottomNavItem[] =>
  labels.map((label) => {
    const Icon = ICONS[label];
    return { key: label, label, icon: <Icon />, activeIcon: <Icon filled />, badge: badges[label] };
  });

/** The name is for screen readers. Every bar on the page has another one. */
const showBar = (name: string, labels: Place[]) =>
  function Bar() {
    return <BottomNavigation aria-label={name} items={makePlaces(labels)} activeKey="Home" />;
  };

interface Screen {
  /** Above the screen, when a side has two. */
  caption?: string;
  /** For screen readers, and nothing without a bar. */
  name?: string;
  place?: Place;
  badges?: Parameters<typeof makePlaces>[1];
  children: React.ReactNode;
}

/** A small screen with the bar at its end. */
const Screen = ({ caption, name, place = 'Messages', badges, children }: Screen) => (
  <Stack gap="spacing-component-small">
    {caption && <Label size="small">{caption}</Label>}
    <Box className="docs-phone-screen" border="color-border-default" radius="radius-component-large">
      <Box paddingX="spacing-component-large" paddingY="spacing-component-small">
        {children}
      </Box>
      {name && (
        <BottomNavigation aria-label={name} items={makePlaces(['Home', 'Calendar', 'Messages', 'Profile'], badges)} activeKey={place} />
      )}
    </Box>
  </Stack>
);

const Messages = ({ names }: { names: string[] }) => (
  <List>
    {names.map((from) => (
      <ListItem key={from} sublist>
        {from}
      </ListItem>
    ))}
  </List>
);

const LETTER = (
  <ListItemLabel sublist description="Can we move lunch to Friday?">
    Omar Haddad
  </ListItemLabel>
);

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Purpose: [
    {
      isFull: true,
      do: { show: showBar('Four places', ['Home', 'Calendar', 'Messages', 'Profile']), reason: 'Four places have room, and a thumb hits the right one.' },
      dont: {
        show: showBar('Seven places', ['Home', 'Calls', 'Files', 'Tasks', 'Notes', 'Write', 'Read']),
        reason: 'With seven, people read them all, and still press the one beside it.',
      },
    },
    {
      isFull: true,
      do: { show: showBar('Only places', ['Home', 'Calendar', 'Messages', 'Files']), reason: 'All four are places that people can go to, and come back from.' },
      dont: {
        show: showBar('Places and an action', ['Home', 'Calendar', 'Messages', 'Write']),
        reason: '“Write” starts something new. It belongs in a button on the page.',
      },
    },
    {
      isFull: true,
      do: { show: showBar('Equal places', ['Home', 'Messages', 'Calls']), reason: 'Messages and calls are two separate places, each with its own pages.' },
      dont: {
        show: showBar('Parts of a place', ['Home', 'Unread', 'Read']),
        reason: 'Both are part of the messages. Use tabs on that page.',
      },
    },
  ],
  Placement: [
    {
      isFull: true,
      do: {
        show: () => (
          <Stack gap="spacing-component-large">
            <Screen caption="The list" name="Bar below a list">
              <Messages names={['Ada Reed', 'Omar Haddad']} />
            </Screen>
            <Screen caption="One message" name="Bar below a message">
              {LETTER}
            </Screen>
          </Stack>
        ),
        reason: 'The bar is on every page, so the other places are always one press away.',
      },
      dont: {
        show: () => (
          <Stack gap="spacing-component-large">
            <Screen caption="The list" name="Bar">
              <Messages names={['Ada Reed', 'Omar Haddad']} />
            </Screen>
            <Screen caption="One message">{LETTER}</Screen>
          </Stack>
        ),
        reason: 'The bar is gone on some pages, and people have to go back first. Only a dialog may cover it.',
      },
      hasBox: true,
    },
    {
      isFull: true,
      do: {
        show: () => (
          <Stack gap="spacing-component-large">
            <Screen caption="Before the calendar" name="Bar before">
              {LETTER}
            </Screen>
            <Screen caption="Back from the calendar" name="Bar after">
              {LETTER}
            </Screen>
          </Stack>
        ),
        reason: 'The same message is still open, and people go on where they stopped.',
      },
      dont: {
        show: () => (
          <Stack gap="spacing-component-large">
            <Screen caption="Before the calendar" name="Bar">
              {LETTER}
            </Screen>
            <Screen caption="Back from the calendar" name="Bar">
              <Messages names={['Ada Reed', 'Mei Tanaka']} />
            </Screen>
          </Stack>
        ),
        reason: 'Messages starts at the top again, and people have to find Omar once more.',
      },
      hasBox: true,
    },
  ],
  Icons: [
    {
      isFull: true,
      do: {
        show: () => (
          <BottomNavigation
            aria-label="Icons with words"
            activeKey="files"
            items={[
              { key: 'files', label: 'Files', icon: <FolderIcon />, activeIcon: <FolderIcon filled /> },
              { key: 'filters', label: 'Filters', icon: <TuneIcon /> },
              { key: 'settings', label: 'Settings', icon: <SettingsIcon /> },
            ]}
          />
        ),
        reason: 'With a word under each icon, nobody has to guess.',
      },
      dont: {
        show: () => (
          <BottomNavigation
            aria-label="Icons alone"
            activeKey="files"
            items={[
              { key: 'files', label: '', icon: <FolderIcon />, activeIcon: <FolderIcon filled /> },
              { key: 'filters', label: '', icon: <TuneIcon /> },
              { key: 'settings', label: '', icon: <SettingsIcon /> },
            ]}
          />
        ),
        reason: 'With icons alone, the last two could both be the settings.',
      },
    },
  ],
  Feedback: [
    {
      isFull: true,
      do: {
        show: () => (
          <Screen name="Bar with a number" badges={{ Messages: 2 }}>
            <Messages names={['Ada Reed (new)', 'Omar Haddad (new)']} />
          </Screen>
        ),
        reason: 'The number stands for two new messages, and people find both.',
      },
      dont: {
        show: () => (
          <Screen name="Bar with a dot" place="Profile" badges={{ Profile: true }}>
            <Paragraph>Your profile. Nothing has changed.</Paragraph>
          </Screen>
        ),
        reason: 'There is a dot and nothing new. Next time, people don’t look.',
      },
      hasBox: true,
    },
  ],
};
