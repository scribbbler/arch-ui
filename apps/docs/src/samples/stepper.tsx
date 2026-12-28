/* The live examples on the page of Stepper. */
import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Divider } from '../../../../packages/components/src/Divider';
import { FormControl, FormHelperText, FormLabel } from '../../../../packages/components/src/FormControl';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Stepper, type StepperProps } from '../../../../packages/components/src/Stepper';
import { NamedSamples } from '../components/Samples';

/** 90 becomes "1 h 30 min". */
const inHours = (minutes: number): string =>
  [
    minutes >= 60 && `${Math.floor(minutes / 60)} h`,
    (minutes % 60 || minutes < 60) && `${minutes % 60} min`,
  ]
    .filter(Boolean)
    .join(' ');

export const MeetingLength = () => (
  <Stepper aria-label="Meeting length" defaultValue={90} step={15} max={600} isEditable formatValue={inHours} />
);

export const SeatsField = () => (
  <FormControl>
    <FormLabel>Seats</FormLabel>
    <Stepper defaultValue={2} min={1} max={12} fullWidth />
    <FormHelperText>Up to 12</FormHelperText>
  </FormControl>
);

const state = (name: string, props: StepperProps) => ({
  name,
  sample: <Stepper aria-label={name} defaultValue={2} min={1} max={4} {...props} />,
});

export function StepperStates(): React.ReactElement {
  return (
    <NamedSamples
      columns={3}
      items={[
        state('Enabled', {}),
        state('Lowest', { defaultValue: 1 }),
        state('Highest', { defaultValue: 4 }),
        state('Error', { 'aria-invalid': true }),
        state('Read-only', { readOnly: true }),
        state('Disabled', { disabled: true }),
      ]}
    />
  );
}

const TICKETS = [
  { name: 'Adults', price: 12, start: 2 },
  { name: 'Children', price: 6, start: 1 },
];
const MOST = 8;

/** Tickets for a museum, and what they cost together. */
function useTickets() {
  const [counts, setCounts] = useState(TICKETS.map(({ start }) => start));
  const people = counts.reduce((sum, count) => sum + count, 0);
  const total = counts.reduce((sum, count, index) => sum + count * TICKETS[index].price, 0);
  const rows = TICKETS.map(({ name, price }, index) => (
    <Inline key={name} justify="space-between" gap="spacing-component-large" wrap={false}>
      <Stack gap="spacing-component-xsmall">
        <Label>{name}</Label>
        <Paragraph size="small" color="color-text-subtle">
          €{price} each
        </Paragraph>
      </Stack>
      <Stepper
        aria-label={name}
        value={counts[index]}
        /* Everyone together, so one number can only grow by what is left. */
        max={counts[index] + MOST - people}
        onChange={(next) => setCounts(counts.map((count, other) => (other === index ? next : count)))}
      />
    </Inline>
  ));
  const result = (
    <Inline justify="space-between" gap="spacing-component-large">
      <Paragraph size="small" color="color-text-subtle">
        Up to {MOST} people
      </Paragraph>
      <Label>Total: €{total}</Label>
    </Inline>
  );
  return { rows, result };
}

export function NarrowTickets(): React.ReactElement {
  const { rows, result } = useTickets();
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      <Stack gap="spacing-component-large">
        {rows}
        <Divider />
        {result}
      </Stack>
    </Box>
  );
}

export function WideTickets(): React.ReactElement {
  const { rows, result } = useTickets();
  return (
    <Box isContainer>
      <Stack gap="spacing-component-large">
        <Grid columns={{ base: 1, medium: 2 }} gap="spacing-component-xlarge">
          {rows}
        </Grid>
        <Divider />
        {result}
      </Stack>
    </Box>
  );
}
