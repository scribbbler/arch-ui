/* The live examples on the page of Duration picker. */
import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { DurationPicker, formatDuration, type DurationPickerProps } from '../../../../packages/components/src/DurationPicker';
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

function Length({
  label,
  hint,
  error,
  success,
  control,
  ...picker
}: DurationPickerProps & {
  label: string;
  hint?: string;
  error?: string;
  success?: string;
  control?: FormControlProps;
}): React.ReactElement {
  return (
    <FormControl {...control} invalid={Boolean(error)} positive={Boolean(success)}>
      <FormLabel>{label}</FormLabel>
      <DurationPicker {...picker} />
      {hint && <FormHelperText>{hint}</FormHelperText>}
      <FormErrorMessage>{error}</FormErrorMessage>
      <FormSuccessMessage>{success}</FormSuccessMessage>
    </FormControl>
  );
}

export const Meeting = () => (
  <Length label="How long is your meeting?" hint="30 minutes to 8 hours" defaultValue={90} min={30} max={480} step={15} />
);

export const Trip = () => <Length label="Length of the trip" units={['days', 'hours']} defaultValue={3000} />;

export const InFrench = () => <Length label="Durée de la réunion" locale="fr" defaultValue={90} />;

export function LengthStates(): React.ReactElement {
  return (
    <NamedSamples
      columns={2}
      items={[
        { name: 'Enabled, no length yet', sample: <Length label="Travel time" /> },
        { name: 'Enabled', sample: <Length label="Setup time" defaultValue={45} /> },
        { name: 'Error', sample: <Length label="Workshop" defaultValue={600} error="Choose 8 hr or less" /> },
        { name: 'Success', sample: <Length label="Interview" defaultValue={60} complete success="The room is free that long." /> },
        { name: 'Read-only', sample: <Length label="Working day" defaultValue={480} control={{ readOnly: true }} /> },
        {
          name: 'Disabled',
          sample: <Length label="Reminder before" hint="Turn on reminders first." control={{ disabled: true }} />,
        },
      ]}
    />
  );
}

/** A task that someone writes down for an invoice. */
export function LogTime({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const [minutes, setMinutes] = useState<number | null>(105);
  const [message, setMessage] = useState('');
  return (
    <Box
      isContainer
      border={isNarrow ? 'color-border-default' : undefined}
      radius="radius-component-large"
      padding={isNarrow ? 'spacing-component-large' : undefined}
    >
      <Stack>
        <Grid columns={{ base: 1, medium: 2 }} colGap="spacing-component-large">
          <FormControl>
            <FormLabel>Task</FormLabel>
            <Input defaultValue="Interview with Omar Haddad" />
          </FormControl>
          <Length label="How long did it take?" value={minutes} onChange={setMinutes} min={5} step={5} />
        </Grid>
        <Inline gap="spacing-component-large">
          <Button
            fullWidth={isNarrow}
            onClick={() => setMessage(minutes === null ? 'Fill in how long it took.' : `${formatDuration(minutes)} added to March.`)}
          >
            Add time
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
