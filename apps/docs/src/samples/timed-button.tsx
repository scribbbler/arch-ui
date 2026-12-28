/* The live examples on the page of Timed button. */
import React, { useState } from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { ButtonTimed, type ButtonTimedProps } from '../../../../packages/components/src/ButtonTimed';
import { Grid } from '../../../../packages/components/src/Grid';
import { Heading } from '../../../../packages/components/src/Heading';
import { Inline } from '../../../../packages/components/src/Inline';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { nothing } from '../components/Anatomy/types';
import { NamedSamples } from '../components/Samples';

/** Counts down once, and starts over when people ask for it. */
export function HoldSeat(): React.ReactElement {
  const [isDone, setIsDone] = useState(false);
  if (isDone)
    return (
      <Button kind="secondary" onClick={() => setIsDone(false)}>
        Start again
      </Button>
    );
  return (
    <ButtonTimed initialTime={30} moreTime={30} onTimeout={() => setIsDone(true)} onClick={() => setIsDone(true)}>
      Confirm my seat
    </ButtonTimed>
  );
}

export function PauseUndo(): React.ReactElement {
  const [isPaused, setIsPaused] = useState(true);
  return (
    <Inline gap="spacing-component-large">
      <ButtonTimed kind="secondary" initialTime={60} isPaused={isPaused} onTimeout={() => setIsPaused(true)}>
        Undo
      </ButtonTimed>
      <Button kind="tertiary" isSelected={isPaused} onClick={() => setIsPaused(!isPaused)}>
        Pause
      </Button>
    </Inline>
  );
}

const state = (name: string, props: Partial<ButtonTimedProps>) => ({
  name,
  sample: (
    <ButtonTimed initialTime={20} isPaused onTimeout={nothing} {...props}>
      Undo
    </ButtonTimed>
  ),
});

export function TimedStates(): React.ReactElement {
  return <NamedSamples columns={2} items={[state('Paused', {}), state('Disabled', { disabled: true })]} />;
}

type Answer = 'open' | 'yours' | 'free';

const WORDS: Record<Answer, string> = {
  open: 'We hold row C, seat 14 for you.',
  yours: 'Row C, seat 14 is yours.',
  free: 'The time is up, and the seat is free again.',
};

/** A seat that people take, or that is free again. The clock waits until they start it. */
function useSeat(name: string) {
  const [answer, setAnswer] = useState<Answer>('open');
  const [isPaused, setIsPaused] = useState(true);
  const words = (
    <Stack gap="spacing-component-small">
      <Heading level={4} size="xsmall">
        {name}
      </Heading>
      <div role="status">
        <Paragraph>{WORDS[answer]}</Paragraph>
      </div>
    </Stack>
  );
  const buttons =
    answer === 'open' ? (
      <Stack gap="spacing-component-medium">
        <Inline>
          <ButtonTimed
            initialTime={45}
            moreTime={30}
            isPaused={isPaused}
            onTimeout={() => setAnswer('free')}
            onClick={() => setAnswer('yours')}
          >
            Take this seat
          </ButtonTimed>
        </Inline>
        <Inline>
          <Button kind="tertiary" size="small" onClick={() => setIsPaused(!isPaused)}>
            {isPaused ? 'Start the clock' : 'Stop the clock'}
          </Button>
        </Inline>
      </Stack>
    ) : (
      <Inline>
        <Button
          kind="secondary"
          onClick={() => {
            setAnswer('open');
            setIsPaused(true);
          }}
        >
          Choose again
        </Button>
      </Inline>
    );
  return { words, buttons };
}

export function NarrowSeats(): React.ReactElement {
  const { words, buttons } = useSeat('Theater tonight');
  return (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      <Stack gap="spacing-component-xlarge">
        {words}
        {buttons}
      </Stack>
    </Box>
  );
}

export function WideSeats(): React.ReactElement {
  const { words, buttons } = useSeat('Theater tomorrow');
  return (
    <Box isContainer>
      <Grid columns={{ base: 1, medium: 2 }} gap="spacing-component-xlarge">
        {words}
        {buttons}
      </Grid>
    </Box>
  );
}
