import React from 'react';
import { Badge } from '../../../../packages/components/src/Badge';
import { Inline } from '../../../../packages/components/src/Inline';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair } from '../components/Pairs';

export default [
  {
    do: {
      show: () => (
        <Stack gap="spacing-component-small">
          <Inline gap="spacing-component-small">
            Messages <Badge variant="info">New</Badge>
          </Inline>
          <span>Tasks</span>
          <span>Files</span>
        </Stack>
      ),
      reason: 'One badge shows where to look.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-small">
          <Inline gap="spacing-component-small">
            Messages <Badge variant="info">New</Badge>
          </Inline>
          <Inline gap="spacing-component-small">
            Tasks <Badge variant="info">New</Badge>
          </Inline>
          <Inline gap="spacing-component-small">
            Files <Badge variant="info">New</Badge>
          </Inline>
        </Stack>
      ),
      reason: 'If everything is new is.',
    },
  },
] satisfies Pair[];
