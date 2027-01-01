import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { SectionHeading } from '../../../../packages/components/src/SectionHeading';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <Box className="docs-anatomy__edged" padding="spacing-component-medium">
        <SectionHeading
          title="Team"
          description="Four people work on this."
          endEnhancer={
            <Button kind="secondary" size="small">
              Invite
            </Button>
          }
        />
      </Box>
    ),
    parts: [
      {
        name: 'Title',
        need: 'required',
        use: 'Names this part of the page.',
        find: '.superui-section-heading .superui-heading',
        side: 'start',
      },
      {
        name: 'Description',
        need: 'optional',
        use: 'One short sentence.',
        find: '.superui-section-heading .superui-paragraph',
        side: 'start',
      },
      {
        name: 'End content',
        need: 'optional',
        use: 'A button or a link for this part.',
        find: '.superui-section-heading__end',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
