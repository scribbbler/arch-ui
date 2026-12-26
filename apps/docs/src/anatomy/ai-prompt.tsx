import React from 'react';
import { AiPrompt } from '../../../../packages/components/src/AiPrompt';
import { nothing, type AnatomyData } from '../components/Anatomy/types';

export default [
  {
    width: 'medium',
    show: () => <AiPrompt label="Your question" onSend={nothing} note="AI can be wrong." />,
    parts: [
      { name: 'Label', need: 'required', use: 'Says what to write.', find: '.superui-ai-prompt__label', side: 'start' },
      {
        name: 'Container',
        need: 'required',
        use: 'Holds the text and the button.',
        find: '.superui-ai-prompt__box',
        side: 'top',
      },
      {
        name: 'Text',
        need: 'required',
        use: 'Grows with the message.',
        find: '.superui-ai-prompt__input',
        side: 'bottom',
      },
      {
        name: 'Send button',
        need: 'required',
        use: 'Sends the message. It becomes a stop button.',
        find: '.superui-ai-prompt__send',
        side: 'end',
      },
      { name: 'Note', need: 'optional', use: 'A short warning.', find: '.superui-ai-prompt__note', side: 'start' },
    ],
  },
] satisfies AnatomyData;
