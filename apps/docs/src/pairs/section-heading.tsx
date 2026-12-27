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
            <Button kind="secondary" size="small">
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
            <Inline gap="spacing-component-xsmall">
              <Button kind="secondary" size="xsmall">
                Invite
              </Button>
              <Button kind="secondary" size="xsmall">
                Export
              </Button>
              <Button kind="secondary" size="xsmall">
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
