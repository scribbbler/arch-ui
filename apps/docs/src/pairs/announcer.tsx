import React from 'react';
import { VolumeUpIcon } from '@superuikit/icons/VolumeUpIcon';
import { Alert } from '../../../../packages/components/src/Alert';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair } from '../components/Pairs';

/** What a screen reader says, as words that everyone can read here. */
const Heard = () => (
  <Inline gap="spacing-component-small">
    <VolumeUpIcon aria-label="Heard:" />
    <span>The file wasn’t saved</span>
  </Inline>
);

const Save = () => (
  <div>
    <Button>Save</Button>
  </div>
);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-large">
          <Alert variant="danger" title="The file wasn’t saved" description="Check your connection, then try again." />
          <Save />
          <Heard />
        </Stack>
      ),
      reason: 'Everyone gets the news. Some people see it, and some hear it.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-large">
          <Save />
          <Heard />
        </Stack>
      ),
      reason: 'It’s only said. Most people see nothing, and close the page.',
    },
  },
] satisfies Pair[];
