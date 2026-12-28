/* The live examples on the page of AI feedback. */
import React from 'react';
import { AiFeedback } from '../../../../packages/components/src/AiFeedback';
import { AiMessage } from '../../../../packages/components/src/AiMessage';
import { Stack } from '../../../../packages/components/src/Stack';
import { NamedSamples } from '../components/Samples';

export const FeedbackStates = () => (
  <NamedSamples
    columns={3}
    items={[
      { name: 'Enabled', sample: <AiFeedback /> },
      { name: 'Selected', sample: <AiFeedback defaultValue="down" /> },
      { name: 'Disabled', sample: <AiFeedback disabled /> },
    ]}
  />
);

/** An answer that people can rate, and say more about. */
export const RatedAnswer = () => (
  <Stack gap="spacing-component-xlarge">
    <AiMessage from="person">When is the front desk open?</AiMessage>
    <AiMessage
      name="Office helper"
      actions={
        <AiFeedback
          onComment={() => {}}
          labels={{
            commentUp: 'What helped? The office team reads this. (optional)',
            commentDown: 'What was wrong? The office team reads this. (optional)',
          }}
        />
      }
    >
      From 8 AM to 6 PM on weekdays. On Friday it closes at 4 PM.
    </AiMessage>
  </Stack>
);
