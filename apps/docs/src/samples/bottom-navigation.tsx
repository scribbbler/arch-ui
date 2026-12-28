/* The live examples on the page of Bottom navigation. */
import React, { useState } from 'react';
import { CalendarMonthIcon } from '@superuikit/icons/CalendarMonthIcon';
import { HomeIcon } from '@superuikit/icons/HomeIcon';
import { MailIcon } from '@superuikit/icons/MailIcon';
import { PersonIcon } from '@superuikit/icons/PersonIcon';
import { SettingsIcon } from '@superuikit/icons/SettingsIcon';
import { BottomNavigation, type BottomNavItem } from '../../../../packages/components/src/BottomNavigation';
import { Box } from '../../../../packages/components/src/Box';
import { Label } from '../../../../packages/components/src/Label';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import './bottom-navigation.css';

const PLACES: BottomNavItem[] = [
  { key: 'home', label: 'Home', icon: <HomeIcon />, activeIcon: <HomeIcon filled /> },
  { key: 'dates', label: 'Calendar', icon: <CalendarMonthIcon />, activeIcon: <CalendarMonthIcon filled /> },
  { key: 'mail', label: 'Messages', icon: <MailIcon />, activeIcon: <MailIcon filled />, badge: 3 },
  { key: 'you', label: 'You', icon: <PersonIcon />, activeIcon: <PersonIcon filled />, badge: true },
  { key: 'settings', label: 'Settings', icon: <SettingsIcon />, activeIcon: <SettingsIcon filled /> },
];

/** The first places of an app. With `maxItems`, the others are behind More. */
export function Bar({ name, items, maxItems }: { name: string; items: number; maxItems?: number }): React.ReactElement {
  const [key, setKey] = useState('home');
  return <BottomNavigation aria-label={name} items={PLACES.slice(0, items)} maxItems={maxItems} activeKey={key} onChange={setKey} />;
}

const MESSAGES = [
  { from: 'Ada Reed', text: 'The slides are ready' },
  { from: 'Omar Haddad', text: 'Lunch on Friday?' },
];

/** A small app with three places. Reading the messages takes the badge away. */
export function AppScreen(): React.ReactElement {
  const [key, setKey] = useState('home');
  const [isRead, setIsRead] = useState(false);
  const places = PLACES.slice(0, 3).map((place) => (place.key === 'mail' ? { ...place, badge: isRead ? undefined : 2 } : place));
  return (
    <Box className="docs-phone-screen" border="color-border-default" radius="radius-component-large">
      <Box padding="spacing-component-large" minHeight="size-container-xsmall">
        <Stack gap="spacing-component-medium">
          <Label size="large">{places.find((place) => place.key === key)?.label}</Label>
          {key === 'home' && <Paragraph>Good morning. You have no meetings today.</Paragraph>}
          {key === 'dates' && <Paragraph>The next meeting is on Thursday at 9:30 AM.</Paragraph>}
          {key === 'mail' && (
            <List>
              {MESSAGES.map(({ from, text }) => (
                <ListItem key={from}>
                  <ListItemLabel description={text}>{from}</ListItemLabel>
                </ListItem>
              ))}
            </List>
          )}
        </Stack>
      </Box>
      <BottomNavigation
        aria-label="Team app"
        items={places}
        activeKey={key}
        onChange={(next) => {
          setKey(next);
          if (next === 'mail') setIsRead(true);
        }}
      />
    </Box>
  );
}
