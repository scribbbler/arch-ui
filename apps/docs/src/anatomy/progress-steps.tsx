import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { ProgressSteps } from '../../../../packages/components/src/ProgressSteps';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'large',
    scale: 'medium',
    show: () => (
      <Box className="docs-anatomy__edged" padding="spacing-component-medium">
        <ProgressSteps
          aria-label="Order"
          currentStep={1}
          steps={[
            { label: 'Address', description: 'Done' },
            { label: 'Payment', isOptional: true },
            { label: 'Review' },
          ]}
        />
      </Box>
    ),
    parts: [
      {
        name: 'Done step',
        need: 'required',
        use: 'A check shows that it is done.',
        find: '.superui-progress-steps__circle',
        side: 'top',
      },
      {
        name: 'Current step',
        need: 'required',
        use: 'Its number stands out.',
        find: '.superui-progress-steps__step--current .superui-progress-steps__circle',
        side: 'top',
      },
      {
        name: 'Label',
        need: 'required',
        use: 'Names the step.',
        find: '.superui-progress-steps__step:last-child .superui-progress-steps__label',
        side: 'bottom',
      },
      {
        name: 'Description',
        need: 'optional',
        use: 'A few more words.',
        find: '.superui-progress-steps__description',
        side: 'bottom',
      },
      {
        name: 'Optional note',
        need: 'optional',
        use: 'Says that people can skip the step.',
        find: '.superui-progress-steps__optional',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
