/* The live examples on the page of List item. */
import React, { useState } from 'react';
import { CalendarMonthIcon } from '@superuikit/icons/CalendarMonthIcon';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { DescriptionIcon } from '@superuikit/icons/DescriptionIcon';
import { EditIcon } from '@superuikit/icons/EditIcon';
import { LanguageIcon } from '@superuikit/icons/LanguageIcon';
import { MeetingRoomIcon } from '@superuikit/icons/MeetingRoomIcon';
import { NotificationsIcon } from '@superuikit/icons/NotificationsIcon';
import { PersonAddIcon } from '@superuikit/icons/PersonAddIcon';
import { ScheduleIcon } from '@superuikit/icons/ScheduleIcon';
import { Badge } from '../../../../packages/components/src/Badge';
import { Button } from '../../../../packages/components/src/Button';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { Label } from '../../../../packages/components/src/Label';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Stack } from '../../../../packages/components/src/Stack';
import { Toggle } from '../../../../packages/components/src/Toggle';
import { BadgeIllustration } from '../components/BadgeIllustration';

/** A row to read, a row that opens a page, and a row with a choice. */
export function Mixed(): React.ReactElement {
  const [isOn, setIsOn] = useState(true);
  return (
    <List>
      <ListItem artwork={<CalendarMonthIcon />}>
        <ListItemLabel description="Friday, 10 AM">Team meeting</ListItemLabel>
      </ListItem>
      <ListItem href="#anatomy" artwork={<DescriptionIcon />} endEnhancer={<ChevronRightIcon />}>
        <ListItemLabel description="Agenda, slides, notes">What to read first</ListItemLabel>
      </ListItem>
      <ListItem artwork={<ScheduleIcon />} control={<Toggle checked={isOn} onChange={(event) => setIsOn(event.target.checked)} />}>
        <ListItemLabel description="An hour before">Remind me</ListItemLabel>
      </ListItem>
    </List>
  );
}

const EXTRAS = [
  { name: 'Insurance', detail: 'Covers loss and damage' },
  { name: 'Gift wrap', detail: 'With a card' },
];

export function Choices(): React.ReactElement {
  const [chosen, setChosen] = useState(['Insurance']);
  return (
    <List>
      {EXTRAS.map(({ name, detail }) => (
        <ListItem
          key={name}
          controlPlacement="start"
          control={
            <Checkbox
              checked={chosen.includes(name)}
              onChange={(event) => setChosen(event.target.checked ? [...chosen, name] : chosen.filter((other) => other !== name))}
            />
          }
        >
          <ListItemLabel description={detail}>{name}</ListItemLabel>
        </ListItem>
      ))}
    </List>
  );
}

const StateRow = (props: { disabled?: boolean; isLoading?: boolean }) => (
  <List>
    <ListItem href="#states" artwork={<DescriptionIcon />} {...props}>
      <ListItemLabel description="Changed today">Budget</ListItemLabel>
    </ListItem>
  </List>
);

export const ItemStates = [
  { name: 'Enabled', sample: <StateRow /> },
  { name: 'Disabled', sample: <StateRow disabled /> },
  { name: 'Loading', sample: <StateRow isLoading /> },
];

export const SoldOut = () => (
  <List>
    <ListItem href="#states" disabled artwork={<ScheduleIcon />}>
      <ListItemLabel description="Sold out, next one in May">Concert in the park</ListItemLabel>
    </ListItem>
  </List>
);

/** Settings on a phone: two rows that open a page, and one with a switch. */
export function SettingsPage(): React.ReactElement {
  const [isOn, setIsOn] = useState(true);
  return (
    <List>
      <ListItem href="#narrow" artwork={<LanguageIcon />} endEnhancer={<ChevronRightIcon />}>
        <ListItemLabel description="English">Language</ListItemLabel>
      </ListItem>
      <ListItem href="#narrow" artwork={<CalendarMonthIcon />} endEnhancer={<ChevronRightIcon />}>
        <ListItemLabel description="Monday">Start of the week</ListItemLabel>
      </ListItem>
      <ListItem artwork={<NotificationsIcon />} control={<Toggle checked={isOn} onChange={(event) => setIsOn(event.target.checked)} />}>
        <ListItemLabel description={isOn ? 'On' : 'Off'}>Notifications</ListItemLabel>
      </ListItem>
    </List>
  );
}

const ROOMS = [
  { name: 'Large room', detail: 'Seats 12, free on Friday' },
  { name: 'Small room', detail: 'Seats 4, free today' },
  { name: 'Quiet room', detail: 'Seats 1, free today' },
];

/** Rows that open a page, with a button that does something here. */
export function Rooms(): React.ReactElement {
  const [reserved, setReserved] = useState<string[]>([]);
  return (
    <List>
      {ROOMS.map(({ name, detail }) => {
        const isReserved = reserved.includes(name);
        return (
          <ListItem
            key={name}
            href="#wide"
            artwork={<MeetingRoomIcon />}
            endEnhancer={
              <Button
                size="small"
                kind="secondary"
                aria-label={isReserved ? `Give back: ${name}` : `Reserve: ${name}`}
                onClick={() => setReserved(isReserved ? reserved.filter((other) => other !== name) : [...reserved, name])}
              >
                {isReserved ? 'Give back' : 'Reserve'}
              </Button>
            }
          >
            <ListItemLabel description={isReserved ? 'Reserved for you' : detail}>{name}</ListItemLabel>
          </ListItem>
        );
      })}
    </List>
  );
}

const showMeeting = (artwork: React.ReactElement, artworkSize?: 'small' | 'medium' | 'large'): React.ReactElement => (
  <List>
    <ListItem artwork={artwork} artworkSize={artworkSize}>
      <ListItemLabel description="Friday, 10 AM">Team meeting</ListItemLabel>
    </ListItem>
  </List>
);

/** An icon in its three sizes, and a badge illustration. */
export const PictureSizes = [
  { name: 'Small icon, 16', sample: showMeeting(<CalendarMonthIcon />, 'small') },
  { name: 'Medium icon, 24', sample: showMeeting(<CalendarMonthIcon />, 'medium') },
  { name: 'Large icon, 36', sample: showMeeting(<CalendarMonthIcon />, 'large') },
  { name: 'Badge, 48', sample: showMeeting(<BadgeIllustration name="calendar" />) },
];

/** Rows that open a page. Each has a badge, and something else at its end. */
export function PlanWithBadges(): React.ReactElement {
  return (
    <Stack gap="spacing-component-small">
      <Label size="large">Your plan</Label>
      <List aria-label="Your plan">
        <ListItem href="#badge" artwork={<BadgeIllustration name="calendar" />} endEnhancer={<ChevronRightIcon />}>
          <ListItemLabel description="Same dates for all">Shared calendar</ListItemLabel>
        </ListItem>
        <ListItem
          href="#badge"
          artwork={<BadgeIllustration name="money" />}
          endEnhancer={
            <>
              <ListItemLabel description="Monthly">€24</ListItemLabel>
              <ChevronRightIcon />
            </>
          }
        >
          <ListItemLabel description="By card">Payment</ListItemLabel>
        </ListItem>
        <ListItem href="#badge" artwork={<BadgeIllustration name="checklist" />} endEnhancer={<Badge variant="info" dot aria-label="New" />}>
          <ListItemLabel description="Ready to sign">Contract</ListItemLabel>
        </ListItem>
        <ListItem artwork={<BadgeIllustration name="store" />}>
          <ListItemLabel description="12 North Street, Leeds">Shop</ListItemLabel>
        </ListItem>
      </List>
    </Stack>
  );
}

/** Rows with something to do right there. */
export function TeamWithBadges(): React.ReactElement {
  return (
    <Stack gap="spacing-component-small">
      <Label size="large">Your team</Label>
      <List aria-label="Your team">
        <ListItem
          artwork={<BadgeIllustration name="chat" />}
          endEnhancer={
            <>
              <Button size="small" kind="secondary" shape="circle" aria-label="Edit the team">
                <EditIcon size={20} />
              </Button>
              <Button size="small" kind="secondary" shape="circle" aria-label="Add a person">
                <PersonAddIcon size={20} />
              </Button>
            </>
          }
        >
          <ListItemLabel description="Four people">Design</ListItemLabel>
        </ListItem>
        <ListItem artwork={<BadgeIllustration name="bell" />} endEnhancer={<ListItemLabel description="9 AM">May 4</ListItemLabel>}>
          <ListItemLabel description="Every Monday">Reminder</ListItemLabel>
        </ListItem>
        <ListItem
          artwork={<BadgeIllustration name="phone" />}
          endEnhancer={
            <Button size="small" kind="secondary">
              Send link
            </Button>
          }
        >
          <ListItemLabel description="On your phone">Get the app</ListItemLabel>
        </ListItem>
      </List>
    </Stack>
  );
}
