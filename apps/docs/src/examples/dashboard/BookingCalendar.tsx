import React, { useState } from 'react';
import { ChevronLeftIcon } from '@superuikit/icons/ChevronLeftIcon';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { ScheduleIcon } from '@superuikit/icons/ScheduleIcon';
import { Button } from '../../../../../packages/components/src/Button';
import { Card, CardBody } from '../../../../../packages/components/src/Card';
import { Grid } from '../../../../../packages/components/src/Grid';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Label } from '../../../../../packages/components/src/Label';
import { List, ListItem, ListItemLabel } from '../../../../../packages/components/src/List';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../../packages/components/src/Stack';
import { Table, Tbody, Td, Th, Thead, Tr } from '../../../../../packages/components/src/Table';
import { addDays, countNights, formatCount, formatDay, isSameDay, TODAY } from '../travel/format';
import { RowEnd } from '../travel/RowEnd';
import { type Booking, hostStays } from './data';

const DAYS = 14;
const MONDAY = addDays(TODAY, -3);

/** What fills one row: a booking, or one free night. */
function getCells(bookings: Booking[], from: Date) {
  const cells: { day: Date; span: number; booking?: Booking }[] = [];
  let day = from;
  const until = addDays(from, DAYS);
  while (day < until) {
    const booking = bookings.find(({ start, end }) => start <= day && day < end);
    const span = booking ? Math.min(countNights(day, booking.end), countNights(day, until)) : 1;
    cells.push({ day, span, booking });
    day = addDays(day, span);
  }
  return cells;
}

interface NextDaysProps extends BookingCalendarProps {
  title: string;
  field: 'start' | 'end';
}

function NextDays({ title, bookings, field, onOpen }: NextDaysProps) {
  const list = bookings
    .filter((booking) => booking.status !== 'New' && booking[field] > TODAY)
    .sort((a, b) => a[field].getTime() - b[field].getTime())
    .slice(0, 4);
  return (
    <Card>
      <CardBody>
        <Label as="h2" size="large">
          {title}
        </Label>
      </CardBody>
      <List>
        {list.map((booking) => (
          <ListItem
            key={booking.id}
            onClick={() => onOpen(booking)}
            endEnhancer={
              <RowEnd>
                <Label size="small">{formatDay(booking[field])}</Label>
              </RowEnd>
            }
          >
            <ListItemLabel description={booking.stayName}>{booking.guest}</ListItemLabel>
          </ListItem>
        ))}
      </List>
    </Card>
  );
}

export interface BookingCalendarProps {
  bookings: Booking[];
  onOpen: (booking: Booking) => void;
}

/** Two weeks, with a row for each stay. */
export function BookingCalendar({ bookings, onOpen }: BookingCalendarProps) {
  const [from, setFrom] = useState(MONDAY);
  const days = Array.from({ length: DAYS }, (_, i) => addDays(from, i));
  const active = bookings.filter(({ status }) => status !== 'Canceled');
  const title = `${formatDay(from)} to ${formatDay(days[DAYS - 1])}`;

  return (
    <Stack gap="spacing-component-lg">
      <Card>
        <CardBody>
          <Stack gap="spacing-component-lg">
            <Inline justify="space-between" gap="spacing-component-md">
              <div role="status">
                <Label as="h2" size="large">
                  {title}
                </Label>
              </div>
              <Inline gap="spacing-component-sm">
                <Button
                  kind="secondary"
                  size="compact"
                  startEnhancer={<ChevronLeftIcon />}
                  aria-label="Two weeks earlier"
                  disabled={from < addDays(TODAY, -16)}
                  onClick={() => setFrom(addDays(from, -DAYS))}
                />
                <Button kind="secondary" size="compact" onClick={() => setFrom(MONDAY)}>
                  Today
                </Button>
                <Button
                  kind="secondary"
                  size="compact"
                  startEnhancer={<ChevronRightIcon />}
                  aria-label="Two weeks later"
                  disabled={from > addDays(TODAY, 24)}
                  onClick={() => setFrom(addDays(from, DAYS))}
                />
              </Inline>
            </Inline>
            <Table caption={`Bookings, ${title}`} className="travel-calendar" lines="grid" size="sm" isFirstColumnPinned>
              <Thead>
                <Tr>
                  <Th scope="col">Stay</Th>
                  {days.map((day) => (
                    <Th key={day.getTime()} scope="col" aria-current={isSameDay(day, TODAY) ? 'date' : undefined}>
                      {day.toLocaleDateString('en-GB', { weekday: 'short' })}
                      <br />
                      {day.getDate()}
                    </Th>
                  ))}
                </Tr>
              </Thead>
              <Tbody>
                {hostStays.map(({ id, name }) => (
                  <Tr key={id}>
                    <Th scope="row">{name}</Th>
                    {getCells(
                      active.filter(({ stay }) => stay === id),
                      from,
                    ).map(({ day, span, booking }) => (
                      <Td key={day.getTime()} colSpan={span}>
                        {booking && (
                          <Button
                            fullWidth
                            size="mini"
                            kind={booking.status === 'New' || booking.status === 'Past' ? 'secondary' : 'primary'}
                            startEnhancer={booking.status === 'New' ? <ScheduleIcon filled /> : undefined}
                            aria-label={`${booking.guest}, ${formatDay(booking.start)}, ${formatCount(booking.nights, 'night')}, ${booking.status.toLowerCase()}`}
                            onClick={() => onOpen(booking)}
                          >
                            {span > 1 ? booking.guest.split(' ')[0] : booking.guest[0]}
                          </Button>
                        )}
                      </Td>
                    ))}
                  </Tr>
                ))}
              </Tbody>
            </Table>
            <Paragraph size="small" color="color-text-subtle">
              Gray bookings are over. The ones with a clock wait for your answer.
            </Paragraph>
          </Stack>
        </CardBody>
      </Card>
      <Grid columns={{ base: 1, xlarge: 2 }} gap="spacing-component-lg">
        <NextDays title="Next check-ins" bookings={active} field="start" onOpen={onOpen} />
        <NextDays title="Next check-outs" bookings={active} field="end" onOpen={onOpen} />
      </Grid>
    </Stack>
  );
}
