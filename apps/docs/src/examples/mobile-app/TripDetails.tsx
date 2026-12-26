import React, { useState } from 'react';
import { ContentCopyIcon } from '@superuikit/icons/ContentCopyIcon';
import { useSnackbar } from '../../../../../packages/components/src/Snackbar';
import { Accordion } from '../../../../../packages/components/src/Accordion';
import { Alert } from '../../../../../packages/components/src/Alert';
import { AspectRatioBox } from '../../../../../packages/components/src/AspectRatioBox';
import { Button } from '../../../../../packages/components/src/Button';
import { Card, CardBody } from '../../../../../packages/components/src/Card';
import { Divider } from '../../../../../packages/components/src/Divider';
import { Heading } from '../../../../../packages/components/src/Heading';
import { Inline } from '../../../../../packages/components/src/Inline';
import { Label } from '../../../../../packages/components/src/Label';
import { List, ListItem, ListItemLabel } from '../../../../../packages/components/src/List';
import { Paragraph } from '../../../../../packages/components/src/Paragraph';
import { SectionHeading } from '../../../../../packages/components/src/SectionHeading';
import { Sheet } from '../../../../../packages/components/src/Sheet';
import { Stack } from '../../../../../packages/components/src/Stack';
import { formatCount, formatDay, formatPrice } from '../travel/format';
import { RowEnd } from '../travel/RowEnd';
import { StayPicture } from '../travel/StayPicture';
import { CHECK_IN_TIME, CHECK_OUT_TIME, paid, refund, trip } from './trip';

export interface TripDetailsProps {
  isCheckedIn: boolean;
  onCancel: () => void;
}

const { stay, start, end, wifi } = trip;

const rows = [
  { name: 'Check-in', value: `${formatDay(start)}, from ${CHECK_IN_TIME}` },
  { name: 'Check-out', value: `${formatDay(end)}, before ${CHECK_OUT_TIME}` },
  { name: 'Guests', value: formatCount(trip.guests, 'guest') },
];
const secrets = [
  { name: 'Booking code', value: trip.code },
  { name: `Wifi password for ${wifi.name}`, value: wifi.password },
];
const rules = [
  { title: 'House rules', content: 'No smoking inside. Quiet after 22:00. Dogs are welcome, but not on the beds.' },
  { title: 'Before you leave', content: 'Let the stove burn out, close the big doors, and take your trash to the bins at the station.' },
];

export function TripDetails({ isCheckedIn, onCancel }: TripDetailsProps) {
  const [isAsking, setIsAsking] = useState(false);
  const { snackbar } = useSnackbar();

  const copy = async (name: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      snackbar({ message: `${name} copied`, variant: 'success' });
    } catch {
      snackbar({ message: 'Your browser doesn’t let us copy. Select the text instead.', variant: 'error' });
    }
  };

  return (
    <Stack gap="spacing-component-xl">
      <Card>
        <AspectRatioBox aspectRatio={2}>
          <StayPicture stay={stay} room="living-room" />
        </AspectRatioBox>
        <CardBody>
          <Stack gap="spacing-component-xs">
            <Heading level={2} size="small">
              {stay.name}
            </Heading>
            <Paragraph size="small" color="color-text-subtle">
              {stay.beds}
            </Paragraph>
          </Stack>
        </CardBody>
      </Card>

      <Card>
        <List>
          {rows.map(({ name, value }) => (
            <ListItem key={name}>
              <ListItemLabel description={value}>{name}</ListItemLabel>
            </ListItem>
          ))}
          {secrets.map(({ name, value }) => (
            <ListItem
              key={name}
              endEnhancer={
                <RowEnd>
                  <Button
                    kind="tertiary"
                    size="compact"
                    shape="square"
                    aria-label={`Copy: ${name}`}
                    startEnhancer={<ContentCopyIcon />}
                    onClick={() => copy(name.split(' for ')[0], value)}
                  />
                </RowEnd>
              }
            >
              <ListItemLabel description={value}>{name}</ListItemLabel>
            </ListItem>
          ))}
        </List>
      </Card>

      <Stack as="section" aria-labelledby="paid" gap="spacing-component-md">
        <SectionHeading titleId="paid" title="Payment" size="small" description="Paid on 2 May" />
        <Stack gap="spacing-component-sm">
          {paid.map(({ name, amount }) => (
            <Inline key={name} justify="space-between">
              <Paragraph as="span">{name}</Paragraph>
              <Paragraph as="span">{formatPrice(amount)}</Paragraph>
            </Inline>
          ))}
          <Divider />
          <Inline justify="space-between">
            <Label>Total</Label>
            <Label>{formatPrice(paid.reduce((sum, { amount }) => sum + amount, 0))}</Label>
          </Inline>
        </Stack>
      </Stack>

      <Accordion items={rules} headingLevel={2} />

      {!isCheckedIn && (
        <Button kind="dangerSecondary" fullWidth onClick={() => setIsAsking(true)}>
          Cancel booking
        </Button>
      )}

      <Sheet
        isOpen={isAsking}
        onClose={() => setIsAsking(false)}
        title="Cancel this booking?"
        footer={
          <Stack gap="spacing-component-sm">
            <Button kind="dangerPrimary" fullWidth onClick={onCancel}>
              Cancel booking
            </Button>
            <Button kind="secondary" fullWidth onClick={() => setIsAsking(false)}>
              Keep it
            </Button>
          </Stack>
        }
      >
        <Alert
          variant="warning"
          title={`You get ${formatPrice(refund)} back`}
          description={`It is the day of your trip, so you pay the first night: ${formatPrice(stay.price)}. The rest is on your card within 5 days.`}
        />
      </Sheet>
    </Stack>
  );
}
