import React from 'react';
import { AiChat } from '../../../../packages/components/src/AiChat';
import { AiMessage } from '../../../../packages/components/src/AiMessage';
import { AiPrompt } from '../../../../packages/components/src/AiPrompt';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => (
      <AiChat className="docs-anatomy__screen" label="Chat" prompt={<AiPrompt label="Your message" onSend={nothing} />}>
        <AiMessage from="person">When is the meeting?</AiMessage>
        <AiMessage name="Assistant">On Friday at 14:00.</AiMessage>
      </AiChat>
    ),
    parts: [
      {
        name: 'Conversation',
        need: 'required',
        use: 'The messages so far. New ones come in below.',
        find: '.superui-ai-chat__log',
        side: 'start',
        isGroup: true,
      },
      { name: 'Question', need: 'required', use: 'What people wrote.', find: '.superui-ai-message', side: 'end' },
      {
        name: 'Answer',
        need: 'required',
        use: 'What the AI wrote.',
        find: '.superui-ai-message:nth-of-type(2)',
        side: 'end',
      },
      { name: 'Message field', need: 'required', use: 'People write here.', find: '.superui-ai-prompt', side: 'end' },
    ],
  },
] satisfies AnatomyData;
