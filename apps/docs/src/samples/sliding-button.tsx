/* The live examples on the page of Sliding button. */
import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Grid } from '../../../../packages/components/src/Grid';
import { Heading } from '../../../../packages/components/src/Heading';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { SlideButton, type SlideButtonProps } from '../../../../packages/components/src/SlideButton';
import { Stack } from '../../../../packages/components/src/Stack';
import { NamedSamples } from '../components/Samples';

/** Waits a moment, as if something was sent. */
const wait = (works: boolean) =>
  new Promise<void>((resolve, reject) => {
    setTimeout(() => (works ? resolve() : reject(new Error('offline'))), 1200);
  });

/** A button that works, or fails, and can start over. */
export function TryIt({ works = true, ...rest }: SlideButtonProps & { works?: boolean }): React.ReactElement {
  const [turn, setTurn] = useState(0);
  return (
    <Stack gap="spacing-component-medium">
      <SlideButton key={turn} {...rest} onConfirm={() => wait(works)} />
      <Inline>
        <Button kind="tertiary" size="small" onClick={() => setTurn(turn + 1)}>
          Start over
        </Button>
      </Inline>
    </Stack>
  );
}

const state = (name: string, props: Partial<SlideButtonProps>) => ({
  name,
  sample: <SlideButton {...props}>Slide to unlock</SlideButton>,
});

export function SlideStates(): React.ReactElement {
  return (
    <NamedSamples
      columns={2}
      items={[
        state('Ready', { status: 'ready' }),
        state('Loading', { status: 'loading' }),
        state('Done', { status: 'done' }),
        state('Failed', { status: 'failed' }),
        state('Disabled', { disabled: true }),
      ]}
    />
  );
}

/** What people pay for, and the button that pays. */
function useParking() {
  const [turn, setTurn] = useState(0);
  const [isPaid, setIsPaid] = useState(false);
  const place = (
    <Stack gap="spacing-component-small">
      <Heading level={4} size="xsmall">
        Parking at the station
      </Heading>
      <Inline justify="space-between" gap="spacing-component-small">
        <Label size="small">Two hours</Label>
        <Paragraph size="small">€4.60</Paragraph>
      </Inline>
    </Stack>
  );
  const pay = (
    <Stack gap="spacing-component-medium">
      <SlideButton key={turn} onConfirm={() => wait(true).then(() => setIsPaid(true))}>
        Slide to pay €4.60
      </SlideButton>
      <div role="status">
        <Paragraph size="small" color="color-text-subtle">
          {isPaid ? 'You can park until 4:30 PM.' : 'Your time starts when you pay.'}
      </Paragraph>
      </div>
      {isPaid && (
        <Inline>
          <Button
            kind="secondary"
            size="small"
            onClick={() => {
              setIsPaid(false);
              setTurn(turn + 1);
            }}
          >
            Park another car
          </Button>
        </Inline>
      )}
    </Stack>
  );
  return { place, pay };
}

export function NarrowParking(): React.ReactElement {
  const { place, pay } = useParking();
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      <Stack gap="spacing-component-xlarge">
        {place}
        {pay}
      </Stack>
    </Box>
  );
}

export function WideParking(): React.ReactElement {
  const { place, pay } = useParking();
  return (
    <Box isContainer>
      <Grid columns={{ base: 1, medium: 2 }} gap="spacing-component-xlarge">
        {place}
        {pay}
      </Grid>
    </Box>
  );
}
