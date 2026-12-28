import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { ButtonTimed, type ButtonTimedProps } from '../../../../packages/components/src/ButtonTimed';
import { Divider } from '../../../../packages/components/src/Divider';
import { Heading } from '../../../../packages/components/src/Heading';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Toggle } from '../../../../packages/components/src/Toggle';
import { nothing } from '../components/Anatomy/types';
import type { Pair } from '../components/Pairs';

/** The clock stands still. Ten of them counting on one page would be too much. */
const timed = (label: string, seconds: number, props?: Partial<ButtonTimedProps>) => (
  <ButtonTimed initialTime={seconds} isPaused onTimeout={nothing} {...props}>
    {label}
  </ButtonTimed>
);

/** A message above its buttons. */
const message = (title: string, words: string, buttons: React.ReactNode) => () => (
  <Stack gap="spacing-component-large">
    <Stack gap="spacing-component-xsmall">
      <Heading level={3} size="xsmall">
        {title}
      </Heading>
      <Paragraph size="small">{words}</Paragraph>
    </Stack>
    <Inline>{buttons}</Inline>
  </Stack>
);

const TABLE = 'A table for two is free on the terrace. Take it now, or keep your place in the line.';

export default [
  {
    do: { show: () => timed('Next episode', 10), reason: 'If people miss it, nothing bad happens.' },
    dont: { show: () => timed('Send order', 10), reason: 'The order goes out while people are still reading it.' },
  },
  {
    do: {
      show: message('Your table is ready', TABLE, timed('Take the table', 15)),
      reason: 'Fifteen seconds are enough to read two lines.',
    },
    dont: {
      show: message('Your table is ready', TABLE, timed('Take the table', 5)),
      reason: 'Five seconds are over before the second line.',
    },
  },
  {
    isStill: true,
    do: {
      show: message('Episode 3', 'The end of the story is next.', timed('Next episode', 10)),
      reason: 'One countdown says: look here.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-medium">
          {['Address', 'Delivery', 'Payment'].map((step, index) => (
            <React.Fragment key={step}>
              {index > 0 && <Divider />}
              <Inline justify="space-between" gap="spacing-component-small">
                <Label size="small">{step}</Label>
                {timed('Next', 20, { size: 'small' })}
              </Inline>
            </React.Fragment>
          ))}
        </Stack>
      ),
      reason: 'A countdown on every step makes people nervous.',
    },
    hasBox: true,
  },
  {
    do: {
      show: () => timed('Hold my seat', 30, { moreTime: 30 }),
      reason: 'People who read slowly can add time.',
    },
    dont: { show: () => timed('Hold my seat', 30), reason: 'The time runs out, and nobody asked them.' },
  },
  {
    isStill: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-large">
          <Inline>
            <Button>Play the next song</Button>
          </Inline>
          <Toggle>Play the next song by itself</Toggle>
        </Stack>
      ),
      reason: 'The first time, people press. Later, they get a countdown if they like it.',
    },
    dont: {
      show: message('Welcome', 'This is your first song here.', timed('Play the next song', 10)),
      reason: 'A clock that runs on the first visit scares people off.',
    },
  },
] satisfies Pair[];
