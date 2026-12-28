import React from 'react';
import { AiFeedback } from '../../../../packages/components/src/AiFeedback';
import { AiMessage } from '../../../../packages/components/src/AiMessage';
import { AiSourceList } from '../../../../packages/components/src/AiSource';
import type { AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <AiMessage
        name="Assistant"
        status="unsure"
        note="AI can make mistakes."
        sources={<AiSourceList items={[{ title: 'Team calendar', href: '#' }]} />}
        actions={<AiFeedback />}
      >
        The meeting is on Friday at 2 PM.
      </AiMessage>
    ),
    parts: [
      {
        name: 'Name',
        need: 'required',
        use: 'Says who wrote this. The label “AI” stands before it.',
        find: '.superui-ai-message__name',
        side: 'start',
      },
      {
        name: 'Content',
        need: 'required',
        use: 'The answer itself.',
        find: '.superui-ai-message__content',
        side: 'end',
      },
      {
        name: 'Note',
        need: 'optional',
        use: 'A short warning.',
        find: '.superui-ai-message__note',
        side: 'end',
      },
      {
        name: 'Sources',
        need: 'optional',
        use: 'Where the answer comes from.',
        find: '.superui-ai-source-list',
        side: 'start',
        isGroup: true,
      },
      {
        name: 'Actions',
        need: 'optional',
        use: 'Buttons for this answer.',
        find: '.superui-ai-feedback__row',
        side: 'end',
      },
    ],
  },
] satisfies AnatomyData;
