/* The live examples on the page of Time picker. */
import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import {
  FormControl,
  FormErrorMessage,
  FormHelperText,
  FormLabel,
  FormSuccessMessage,
  type FormControlProps,
} from '../../../../packages/components/src/FormControl';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Timepicker } from '../../../../packages/components/src/Timepicker';
import { TimezonePicker } from '../../../../packages/components/src/TimezonePicker';
import { NamedSamples } from '../components/Samples';

/** In July, so that the offsets are those of summer time. */
const JULY = new Date(Date.UTC(2026, 6, 15));

function Field({
  label,
  hint,
  children,
  ...control
}: Omit<FormControlProps, 'children'> & { label: string; hint?: string; children: React.ReactNode }): React.ReactElement {
  return (
    <FormControl {...control}>
      <FormLabel>{label}</FormLabel>
      {children}
      {hint && <FormHelperText>{hint}</FormHelperText>}
    </FormControl>
  );
}

export const MeetingStart = () => (
  <Field label="Meeting starts">
    <Timepicker defaultValue="09:30 AM" allowTyping clearable />
  </Field>
);

export const DeliveryTime = () => (
  <Field label="Delivery" hint="Between 9 AM and 5 PM">
    <Timepicker defaultValue={null} allowTyping minTime="09:00" maxTime="17:00" />
  </Field>
);

export const MeetingEnd = () => (
  <Field label="Meeting ends" hint="It starts at 10 AM.">
    <Timepicker defaultValue={null} startTime="10:00 AM" />
  </Field>
);

export const DeviceTime = () => (
  <Field label="Pickup time">
    <Timepicker defaultValue={null} deviceControl />
  </Field>
);

export const WheelTime = () => (
  <Field label="Pick up at">
    <Timepicker appearance="wheel" step={5} minTime="08:00" maxTime="18:00" defaultValue="09:30 AM" />
  </Field>
);

export const Zone = () => (
  <Field label="Time zone">
    <TimezonePicker defaultValue="America/New_York" clearable date={JULY} />
  </Field>
);

export const AnyZone = () => (
  <Field label="Your time zone, from the whole world">
    <TimezonePicker defaultValue="Asia/Tokyo" zones="all" showShortNames date={JULY} />
  </Field>
);

/* In the table of types, the name of the row says what they are. */
export const TimeType = () => <Timepicker aria-label="Time" size="small" allowTyping defaultValue="09:30 AM" />;
export const ZoneType = () => <TimezonePicker aria-label="Time zone" size="small" defaultValue="Asia/Tokyo" date={JULY} />;

export function TimeStates(): React.ReactElement {
  return (
    <NamedSamples
      columns={2}
      items={[
        {
          name: 'Enabled, no time yet',
          sample: (
            <Field label="Lunch starts">
              <Timepicker allowTyping defaultValue={null} />
            </Field>
          ),
        },
        {
          name: 'Enabled',
          sample: (
            <Field label="Lunch ends">
              <Timepicker allowTyping defaultValue="01:30 PM" />
            </Field>
          ),
        },
        {
          name: 'Error',
          sample: (
            <Field label="Call me at" invalid>
              <Timepicker allowTyping defaultValue="07:00 AM" />
              <FormErrorMessage>Choose 09:00 AM or later</FormErrorMessage>
            </Field>
          ),
        },
        {
          name: 'Success',
          sample: (
            <Field label="Room from" positive>
              <Timepicker allowTyping complete defaultValue="02:00 PM" />
              <FormSuccessMessage>The room is free.</FormSuccessMessage>
            </Field>
          ),
        },
        {
          name: 'Read-only',
          sample: (
            <Field label="Office opens" readOnly>
              <Timepicker defaultValue="08:00 AM" />
            </Field>
          ),
        },
        {
          name: 'Disabled',
          sample: (
            <Field label="Reminder" hint="Turn on reminders first." disabled>
              <Timepicker defaultValue={null} />
            </Field>
          ),
        },
      ]}
    />
  );
}

/** A call between two places. The end can't be before the start. */
export function VideoCall({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const [start, setStart] = useState<string | null>('10:00 AM');
  const [end, setEnd] = useState<string | null>('10:30 AM');
  const [message, setMessage] = useState('');
  return (
    <Box
      isContainer
      border={isNarrow ? 'color-border-default' : undefined}
      radius="radius-component-large"
      padding={isNarrow ? 'spacing-component-large' : undefined}
    >
      <Stack>
        <Grid columns={{ base: 1, medium: 3 }} colGap="spacing-component-large">
          <Field label="Starts">
            <Timepicker
              allowTyping
              value={start}
              onChange={(time) => {
                setStart(time);
                setEnd(null);
              }}
            />
          </Field>
          <Field label="Ends">
            <Timepicker value={end} onChange={setEnd} startTime={start} />
          </Field>
          <Field label="Time zone">
            <TimezonePicker defaultValue="Europe/Paris" date={JULY} />
          </Field>
        </Grid>
        <Inline gap="spacing-component-large">
          <Button fullWidth={isNarrow} onClick={() => setMessage('Invite sent to Ada Reed.')}>
            Send invite
          </Button>
          <div role="status">
            <Paragraph size="small">
              {message}
            </Paragraph>
          </div>
        </Inline>
      </Stack>
    </Box>
  );
}
