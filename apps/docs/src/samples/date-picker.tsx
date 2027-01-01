/* The live examples on the page of Date picker. The dates are fixed, so the page looks the same every day. */
import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import {
  DateRangePicker,
  Datepicker,
  type DatepickerProps,
  type DateRangePickerProps,
} from '../../../../packages/components/src/Datepicker';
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
import { Input } from '../../../../packages/components/src/Input';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { NamedSamples } from '../components/Samples';

/** A day in March 2026. */
const march = (day: number, hour = 0) => new Date(2026, 2, day, hour);

interface FieldProps extends Omit<FormControlProps, 'children'> {
  label: string;
  hint?: string;
}

function Field({ label, hint, children, ...control }: FieldProps & { children: React.ReactNode }): React.ReactElement {
  return (
    <FormControl {...control}>
      <FormLabel>{label}</FormLabel>
      {children}
      {hint && <FormHelperText>{hint}</FormHelperText>}
    </FormControl>
  );
}

/** One date, in its field. */
export const OneDate = ({ label, hint, ...picker }: FieldProps & DatepickerProps) => (
  <Field label={label} hint={hint}>
    <Datepicker {...picker} />
  </Field>
);

/** A start and an end, in their field. */
export const TwoDates = ({ label, hint, ...picker }: FieldProps & DateRangePickerProps) => (
  <Field label={label} hint={hint}>
    <DateRangePicker {...picker} />
  </Field>
);

export const DueDate = () => <OneDate label="Due date" allowTyping clearable defaultValue={march(12)} />;
export const Vacation = () => (
  <TwoDates label="Vacation" clearable defaultValue={{ start: march(24), end: new Date(2026, 3, 8) }} />
);
export const Delivery = () => <OneDate label="Delivery" allowTyping showTime defaultValue={march(12, 14)} />;
export const MeetingRoom = () => (
  <TwoDates label="Meeting room" showTime defaultValue={{ start: march(24, 10), end: march(24, 13) }} />
);
export const PickUp = () => (
  <OneDate label="Pick up on" appearance="wheel" showTime timeStep={15} defaultValue={march(14, 14)} />
);
export const OrdersBetween = () => (
  <TwoDates label="Orders between" isOneField needsApply cellSize="small" defaultValue={{ start: march(2), end: march(8) }} />
);
export const LockedStart = () => (
  <TwoDates label="Car vacation" lockedDate="start" defaultValue={{ start: march(2), end: march(20) }} />
);
export const InFrench = () => <OneDate label="Date du rendez-vous" allowTyping locale="fr" defaultValue={march(12)} />;

/* In the table of types, the name of the row says what they are. */
export const DateType = () => <Datepicker aria-label="One date" size="small" allowTyping defaultValue={march(12)} />;
export const RangeType = () => (
  <DateRangePicker aria-label="Range" size="small" isOneField defaultValue={{ start: march(24), end: new Date(2026, 3, 8) }} />
);
export const TimeType = () => (
  <Datepicker aria-label="Date and time" size="small" allowTyping showTime defaultValue={march(12, 14)} />
);

export function DateStates(): React.ReactElement {
  return (
    <NamedSamples
      columns={2}
      items={[
        { name: 'Enabled, no date yet', sample: <OneDate label="First day" allowTyping defaultValue={null} /> },
        { name: 'Enabled', sample: <OneDate label="Last day" allowTyping defaultValue={march(27)} /> },
        {
          name: 'Error',
          sample: (
            <Field label="Send on" invalid>
              <Datepicker allowTyping defaultValue={march(2)} />
              <FormErrorMessage>Choose March 12, 2026 or later</FormErrorMessage>
            </Field>
          ),
        },
        {
          name: 'Success',
          sample: (
            <Field label="Move in on" positive>
              <Datepicker allowTyping complete defaultValue={march(16)} />
              <FormSuccessMessage>The apartment is free from this day.</FormSuccessMessage>
            </Field>
          ),
        },
        {
          name: 'Read-only',
          sample: (
            <Field label="Member since" readOnly>
              <Datepicker defaultValue={new Date(2021, 8, 6)} />
            </Field>
          ),
        },
        {
          name: 'Disabled',
          sample: (
            <Field label="Return on" hint="Choose the first day of your trip." disabled>
              <Datepicker defaultValue={null} />
            </Field>
          ),
        },
      ]}
    />
  );
}

/** An invoice with two dates. The due date can't be before the date of the invoice. */
export function Invoice({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const [sentOn, setSentOn] = useState<Date | null>(march(12));
  const [dueOn, setDueOn] = useState<Date | null>(new Date(2026, 3, 11));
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
          <Field label="Customer">
            <Input defaultValue="Omar Haddad" />
          </Field>
          <Field label="Invoice date">
            <Datepicker allowTyping value={sentOn} onChange={setSentOn} />
          </Field>
          <Field label="Due date" hint="After the invoice date">
            <Datepicker allowTyping value={dueOn} onChange={setDueOn} minDate={sentOn ?? undefined} />
          </Field>
        </Grid>
        <Inline gap="spacing-component-large">
          <Button fullWidth={isNarrow} onClick={() => setMessage('Invoice sent to Omar Haddad.')}>
            Send invoice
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
