import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { SectionHeading } from '../../../../packages/components/src/SectionHeading';
import type { Pair } from '../components/Pairs';

export default [
  {
    do: {
      show: () => (
        <SectionHeading
          title="Team"
          endEnhancer={
            <Button kind="secondary" size="compact">
              Invite
            </Button>
          }
        />
      ),
      reason: 'One button is easy to find.',
    },
    dont: {
      show: () => (
        <SectionHeading
          title="Team"
          endEnhancer={
            <Inline gap="spacing-component-xs">
              <Button kind="secondary" size="mini">
                Invite
              </Button>
              <Button kind="secondary" size="mini">
                Export
              </Button>
              <Button kind="secondary" size="mini">
                Edit
              </Button>
            </Inline>
          }
        />
      ),
      reason: 'Three buttons fight with the title.',
    },
  },
] satisfies Pair[];
