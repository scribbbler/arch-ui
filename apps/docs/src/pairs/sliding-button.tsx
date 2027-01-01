import React from 'react';
import { ArrowSelectorToolIcon } from '@superuikit/icons/ArrowSelectorToolIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Divider } from '../../../../packages/components/src/Divider';
import { Heading } from '../../../../packages/components/src/Heading';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { SlideButton, type SlideButtonProps } from '../../../../packages/components/src/SlideButton';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import { Screen } from '../samples/button-dock';

/** `ready` brings the handle back after each slide. */
const show = (label: string, props?: Partial<SlideButtonProps>) => () => (
  <SlideButton status="ready" {...props}>
    {label}
  </SlideButton>
);

const bike = (
  <Stack gap="spacing-component-small">
    <Heading level={4} size="xsmall">
      Bike 214
    </Heading>
    <Paragraph size="small">In front of the library</Paragraph>
  </Stack>
);

export default [
  {
    do: { show: show('Slide to open the gate'), reason: 'An open gate matters, so it’s worth one careful move.' },
    dont: { show: show('Slide to save'), reason: 'People save all day, and sliding soon gets tiring.' },
  },
  {
    isStill: true,
    isFull: true,
    do: {
      show: () => (
        <Inline justify="center">
          <Box width="size-container-xsmall">
            <Screen bar={<Box padding="spacing-component-medium">{show('Slide to ride')()}</Box>}>{bike}</Screen>
          </Box>
        </Inline>
      ),
      reason: 'On a phone, a thumb slides without thinking.',
    },
    dont: {
      show: () => (
        <Screen hasAnyHeight>
          <Stack gap="spacing-component-large">
            <Inline justify="space-between" gap="spacing-component-small">
              <Label size="small">City bikes</Label>
              <Paragraph size="small">Map · Prices · Help · Log in</Paragraph>
            </Inline>
            <Divider />
            {bike}
            {show('Slide to ride')()}
            <Inline justify="center">
              <ArrowSelectorToolIcon size={24} filled />
            </Inline>
          </Stack>
        </Screen>
      ),
      reason: 'With a mouse on a computer, dragging feels odd. Use a dialog.',
    },
  },
  {
    isStill: true,
    do: { show: show('Slide to unlock the bike'), reason: 'A strong color shows where to start.' },
    dont: {
      show: show('Slide to unlock the bike', { disabled: true }),
      reason: 'Pale gray looks as if it didn’t work.',
    },
    hasBox: true,
  },
  {
    do: {
      show: () => (
        <Stack gap="spacing-component-medium">
          {show('Slide to start the wash')()}
          <Button kind="secondary">Open the door</Button>
        </Stack>
      ),
      reason: 'One big step, and a normal button for the rest.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-medium">
          {show('Slide to start the wash')()}
          {show('Slide to open the door')()}
        </Stack>
      ),
      reason: 'With two of them, people wonder which one counts.',
    },
    hasBox: true,
  },
] satisfies Pair[];

export const content: PairGroups = {
  Labels: [
    {
      do: { show: show('Slide to pay €20'), reason: 'It says what to do, and what happens then.' },
      dont: { show: show('Swipe to pay'), reason: 'People swipe to see the next picture.' },
    },
  ],
};
