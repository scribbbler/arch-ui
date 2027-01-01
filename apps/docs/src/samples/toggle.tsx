/* The live examples on the page of Toggle. */
import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Divider } from '../../../../packages/components/src/Divider';
import { Grid } from '../../../../packages/components/src/Grid';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Toggle, type ToggleProps } from '../../../../packages/components/src/Toggle';
import { NamedSamples } from '../components/Samples';

const state = (name: string, props?: ToggleProps) => ({ name, sample: <Toggle {...props}>Dark mode</Toggle> });

export function ToggleStates(): React.ReactElement {
  return (
    <NamedSamples
      columns={2}
      items={[
        state('Off'),
        state('On', { defaultChecked: true }),
        state('Disabled, off', { disabled: true }),
        state('Disabled, on', { disabled: true, defaultChecked: true }),
      ]}
    />
  );
}

const SOUNDS = ['New messages', 'Calls', 'Calendar'];

/** Each switch works at once, and the line below says what people hear now. */
function useSounds() {
  const [on, setOn] = useState(['Calls']);
  const setting = (name: string) => (
    <Toggle
      labelPlacement="start"
      fullWidth
      checked={on.includes(name)}
      onChange={(event) => setOn(event.target.checked ? [...on, name] : on.filter((other) => other !== name))}
    >
      {name}
    </Toggle>
  );
  const result = (
    <div role="status">
      <Paragraph size="small" color="color-text-subtle">
        {on.length ? `A sound for ${on.length} of ${SOUNDS.length}.` : 'All sounds are off.'}
    </Paragraph>
    </div>
  );
  return { setting, result };
}

export function NarrowSettings(): React.ReactElement {
  const { setting, result } = useSounds();
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      <Stack gap="spacing-component-medium">
        <Label>Sounds</Label>
        {SOUNDS.map((name) => (
          <React.Fragment key={name}>
            {setting(name)}
            <Divider />
          </React.Fragment>
        ))}
        {result}
      </Stack>
    </Box>
  );
}

export function WideSettings(): React.ReactElement {
  const { setting, result } = useSounds();
  return (
    <Box isContainer>
      <Grid columns={{ base: 1, medium: 2 }} gap="spacing-component-xlarge">
        <Stack gap="spacing-component-xsmall">
          <Label>Sounds</Label>
          {result}
        </Stack>
        <Stack gap="spacing-component-medium">
          {SOUNDS.map((name) => (
            <React.Fragment key={name}>{setting(name)}</React.Fragment>
          ))}
        </Stack>
      </Grid>
    </Box>
  );
}
