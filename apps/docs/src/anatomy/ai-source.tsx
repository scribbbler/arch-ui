import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { AiSource, AiSourceList } from '../../../../packages/components/src/AiSource';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    caption: 'In the text',
    show: () => (
      <Box className="docs-anatomy__edged" padding="spacing-component-medium">
        <AiSource number={1} title="Team calendar" href="#" />
      </Box>
    ),
    parts: [
      {
        name: 'Number',
        need: 'optional',
        use: 'Points to the source with the same number in the list.',
        find: '.superui-ai-source__number',
        side: 'bottom',
      },
      {
        name: 'Title',
        need: 'required',
        use: 'Names the source, and opens it.',
        find: '.superui-ai-source__title',
        side: 'top',
      },
    ],
  },
  {
    caption: 'In the list',
    width: 'small',
    show: () => (
      <AiSourceList
        items={[
          {
            title: 'Team calendar',
            href: '#',
            detail: 'Updated today',
            excerpt: 'Friday, 2 PM',
          },
        ]}
      />
    ),
    parts: [
      {
        name: 'Heading',
        need: 'required',
        use: 'Names the list.',
        find: '.superui-ai-source-list__label',
        side: 'start',
      },
      {
        name: 'Title',
        need: 'required',
        use: 'Names the source, and opens it.',
        find: '.superui-ai-source-list__title',
        side: 'end',
      },
      {
        name: 'Detail',
        need: 'optional',
        use: 'Says where in the source.',
        find: '.superui-ai-source-list__detail',
        side: 'start',
      },
      {
        name: 'Passage button',
        need: 'optional',
        use: 'Shows the words that the answer used.',
        find: '.superui-ai-source-list__toggle',
        side: 'bottom',
      },
    ],
  },
] satisfies AnatomyData;
