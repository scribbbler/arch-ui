import React from 'react';
import { ChatIcon } from '@superuikit/icons/ChatIcon';
import { AspectRatioBox } from '../../../../../packages/components/src/AspectRatioBox';
import { Button } from '../../../../../packages/components/src/Button';
import { Drawer } from '../../../../../packages/components/src/Drawer';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Label } from '../../../../../packages/components/src/Label';
import { List, ListItem, ListItemLabel } from '../../../../../packages/components/src/List';
import { Stack } from '../../../../../packages/components/src/Stack';
import { formatCount, formatDay, formatPrice } from '../travel/format';
import { StayPicture } from '../travel/StayPicture';
import { getStay, type Stay } from '../travel/stays';
import type { Booking } from './data';
import { StatusTag } from './StatusTag';

export interface BookingDrawerProps {
  booking?: Booking;
  onClose: () => void;
  onAnswer: (booking: Booking, status: 'Confirmed' | 'Canceled') => void;
}

/** One booking, beside the page. The table and the calendar both open it. */
export function BookingDrawer({ booking, onClose, onAnswer }: BookingDrawerProps) {
  if (!booking) return null;
  const answer = (status: 'Confirmed' | 'Canceled') => {
    onAnswer(booking, status);
    onClose();
  };
  const rows = [
    { name: 'Dates', value: `${formatDay(booking.start)} to ${formatDay(booking.end)}, ${formatCount(booking.nights, 'night')}` },
    { name: 'Guests', value: formatCount(booking.guests, 'guest') },
    { name: 'Train', value: `Arrives at ${booking.train}` },
    { name: 'Price', value: formatPrice(booking.total) },
    { name: 'Booking', value: booking.id },
  ];
  return (
    <Drawer
      isOpen
      onClose={onClose}
      title={booking.guest}
      initialFocus="panel"
      footer={
        booking.status === 'New' ? (
          <Inline gap="spacing-component-small">
            <Button onClick={() => answer('Confirmed')}>Accept</Button>
            <Button kind="secondary" onClick={() => answer('Canceled')}>
              Decline
            </Button>
          </Inline>
        ) : booking.status === 'Confirmed' ? (
          <Inline gap="spacing-component-small">
            <Button as="a" href="#/messages" startEnhancer={<ChatIcon />} onClick={onClose}>
              Messages
            </Button>
            <Button kind="dangerSecondary" onClick={() => answer('Canceled')}>
              Cancel booking
            </Button>
          </Inline>
        ) : undefined
      }
    >
      <Stack gap="spacing-component-large">
        <AspectRatioBox aspectRatio={2}>
          <StayPicture stay={getStay(booking.stay) as Stay} />
        </AspectRatioBox>
        <Inline justify="space-between">
          <Label size="large">{booking.stayName}</Label>
          <StatusTag status={booking.status} />
        </Inline>
        <List>
          {rows.map(({ name, value }) => (
            <ListItem key={name}>
              <ListItemLabel description={value}>{name}</ListItemLabel>
            </ListItem>
          ))}
        </List>
      </Stack>
    </Drawer>
  );
}
