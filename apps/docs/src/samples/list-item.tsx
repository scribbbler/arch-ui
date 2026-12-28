/* The live examples on the page of List item. */
import React, { useState } from 'react';
import { CalendarMonthIcon } from '@superuikit/icons/CalendarMonthIcon';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { DescriptionIcon } from '@superuikit/icons/DescriptionIcon';
import { LanguageIcon } from '@superuikit/icons/LanguageIcon';
import { MeetingRoomIcon } from '@superuikit/icons/MeetingRoomIcon';
import { NotificationsIcon } from '@superuikit/icons/NotificationsIcon';
import { ScheduleIcon } from '@superuikit/icons/ScheduleIcon';
import { Button } from '../../../../packages/components/src/Button';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { List, ListItem, ListItemLabel } from '../../../../packages/components/src/List';
import { Toggle } from '../../../../packages/components/src/Toggle';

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
