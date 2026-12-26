import React, { useRef } from 'react';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { Avatar } from '../../../../../packages/components/src/Avatar';
import { Button } from '../../../../../packages/components/src/Button';
import { Card, CardBody } from '../../../../../packages/components/src/Card';
import { BarChart } from '../../../../../packages/components/src/Charts';
import { Display } from '../../../../../packages/components/src/Display';
import { EmptyState } from '../../../../../packages/components/src/EmptyState';
import { Grid, GridItem } from '../../../../../packages/components/src/Grid';
import { Icon } from '../../../../../packages/components/src/Icon';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Label } from '../../../../../packages/components/src/Label';
import { List, ListItem, ListItemLabel } from '../../../../../packages/components/src/List';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../../packages/components/src/Stack';
import { Tag } from '../../../../../packages/components/src/Tag';
import { formatCount, formatDay, formatPrice, isSameDay, TODAY } from '../travel/format';
import { RowEnd } from '../travel/RowEnd';
import { type Booking, getIncome, getOccupancy } from './data';

function Figure({ name, value, note }: { name: string; value: string; note: string }) {
  return (
    <Card>
      <CardBody>
        <Stack gap="spacing-component-xs">
          <Label as="h2" size="small" color="color-text-subtle">
            {name}
          </Label>
          <Display size="xsmall">{value}</Display>
          <Paragraph size="small" color="color-text-subtle">
            {note}
          </Paragraph>
        </Stack>
      </CardBody>
    </Card>
  );
}

/** The title of a card with a list. It has the size that a chart gives its own title. */
const CardTitle = React.forwardRef<HTMLElement, { title: string; note: string; children?: React.ReactNode }>(({ title, note, children }, ref) => (
  <CardBody>
    <Inline justify="space-between" wrap={false}>
      <Stack gap="spacing-component-xs">
        <Label as="h2" size="large">
          <span ref={ref} tabIndex={-1}>
            {title}
          </span>
        </Label>
        <Paragraph size="small" color="color-text-subtle">
          {note}
        </Paragraph>
      </Stack>
      {children}
    </Inline>
  </CardBody>
));
CardTitle.displayName = 'CardTitle';

export interface OverviewProps {
  bookings: Booking[];
  /** The ids of today's guests who are in. */
  arrived: string[];
  onArrive: (booking: Booking) => void;
  onAnswer: (booking: Booking, status: 'Confirmed' | 'Canceled') => void;
}

export function Overview({ bookings, arrived, onArrive, onAnswer }: OverviewProps) {
  const requestsRef = useRef<HTMLElement>(null);
  const active = bookings.filter(({ status }) => status !== 'Canceled');
  const arrivals = active.filter(({ start }) => isSameDay(start, TODAY)).sort((a, b) => a.train.localeCompare(b.train));
  const leaving = active.filter(({ end }) => isSameDay(end, TODAY));
  const requests = bookings.filter(({ status }) => status === 'New').sort((a, b) => a.start.getTime() - b.start.getTime());
  const income = getIncome(bookings);
  const occupancy = getOccupancy(bookings);
  const inCount = arrivals.filter(({ id }) => arrived.includes(id)).length;
  const emptiest = occupancy.rows[occupancy.rows.length - 1];

  return (
    <Stack gap="spacing-component-lg">
      <Grid columns={{ base: 2, xxlarge: 4 }} gap="spacing-component-lg">
        <Figure name="Income in May so far" value={formatPrice(income.may)} note={`${formatPrice(income.ahead)} more is booked`} />
        <Figure name="Nights booked in May" value={`${occupancy.share}%`} note={`${occupancy.nights} of ${occupancy.all} nights`} />
        <Figure name="Arrivals today" value={String(arrivals.length)} note={`${formatCount(leaving.length, 'check-out')} this morning`} />
        <Figure name="Booking requests" value={String(requests.length)} note={requests.length ? 'Answer within 24 hours' : 'All answered'} />
      </Grid>

      <Grid columns={{ base: 1, xxlarge: 12 }} gap="spacing-component-lg" align="start">
        <GridItem span={{ base: 1, xxlarge: 7 }}>
          <Stack gap="spacing-component-lg">
            <Card>
              <CardTitle title="Arrivals today" note={arrivals.length ? `${inCount} of ${arrivals.length} checked in` : 'Nobody arrives today'} />
              {arrivals.length ? (
                <List>
                  {arrivals.map((booking) => {
                    const isIn = arrived.includes(booking.id);
                    return (
                      <ListItem
                        key={booking.id}
                        artwork={<Avatar name={booking.guest} size="small" />}
                        endEnhancer={
                          <RowEnd>
                            <Inline gap="spacing-component-sm" wrap={false}>
                              {isIn && (
                                <Tag
                                  variant="success"
                                  icon={
                                    <Icon size="sm">
                                      <CheckCircleIcon filled />
                                    </Icon>
                                  }
                                >
                                  Checked in
                                </Tag>
                              )}
                              <Button
                                key="mark"
                                kind={isIn ? 'tertiary' : 'secondary'}
                                size="compact"
                                aria-label={isIn ? `Undo for ${booking.guest}` : `Mark arrived: ${booking.guest}`}
                                onClick={() => onArrive(booking)}
                              >
                                {isIn ? 'Undo' : 'Mark arrived'}
                              </Button>
                            </Inline>
                          </RowEnd>
                        }
                      >
                        <ListItemLabel description={`${booking.stayName}, train at ${booking.train}`}>{booking.guest}</ListItemLabel>
                      </ListItem>
                    );
                  })}
                </List>
              ) : (
                <EmptyState kind="allDone" size="small" level={3} title="No arrivals today" />
              )}
            </Card>

            <Card>
              <CardTitle
                ref={requestsRef}
                title="Booking requests"
                note={requests.length ? `${formatCount(requests.length, 'guest')} waiting for an answer` : 'You answered everybody'}
              >
                <Button as="a" href="#/bookings" kind="tertiary" size="compact">
                  See all bookings
                </Button>
              </CardTitle>
              {requests.length ? (
                <List>
                  {requests.map((booking) => {
                    const answer = (status: 'Confirmed' | 'Canceled') => {
                      onAnswer(booking, status);
                      /* The row goes away, so focus needs a new place. */
                      requestsRef.current?.focus();
                    };
                    return (
                      <ListItem
                        key={booking.id}
                        artwork={<Avatar name={booking.guest} size="small" />}
                        endEnhancer={
                          <RowEnd>
                            <Inline gap="spacing-component-sm" wrap={false}>
                              <Button kind="tertiary" size="compact" aria-label={`Decline ${booking.guest}`} onClick={() => answer('Canceled')}>
                                Decline
                              </Button>
                              <Button size="compact" aria-label={`Accept ${booking.guest}`} onClick={() => answer('Confirmed')}>
                                Accept
                              </Button>
                            </Inline>
                          </RowEnd>
                        }
                      >
                        <ListItemLabel
                          description={`${booking.stayName}, ${formatDay(booking.start)} to ${formatDay(booking.end)}, ${formatPrice(booking.total)}`}
                        >
                          {booking.guest}
                        </ListItemLabel>
                      </ListItem>
                    );
                  })}
                </List>
              ) : (
                <EmptyState kind="allDone" size="small" level={3} title="No requests" description="New ones show up here." />
              )}
            </Card>
          </Stack>
        </GridItem>

        <GridItem span={{ base: 1, xxlarge: 5 }}>
          <Stack gap="spacing-component-lg">
            <Card>
              <CardBody>
                <BarChart
                  title="Income"
                  headingLevel={2}
                  size="small"
                  summary="April was the best month so far. May has 18 days to go."
                  data={income.months}
                  x="month"
                  xName="Month"
                  y={{ key: 'income', name: 'Income' }}
                  showValues
                  format={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }}
                />
              </CardBody>
            </Card>
            <Card>
              <CardBody>
                <BarChart
                  title="Occupancy in May"
                  headingLevel={2}
                  summary={`${emptiest.stay} has the most free nights.`}
                  data={occupancy.rows}
                  x="stay"
                  xName="Stay"
                  y={{ key: 'share', name: 'Nights booked' }}
                  direction="sideways"
                  format={(value: number) => `${value}%`}
                />
              </CardBody>
            </Card>
          </Stack>
        </GridItem>
      </Grid>
    </Stack>
  );
}
