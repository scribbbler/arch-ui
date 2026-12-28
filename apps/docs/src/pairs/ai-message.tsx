import React from 'react';
import { AiMessage, type AiMessageProps } from '../../../../packages/components/src/AiMessage';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';

const show = (...messages: AiMessageProps[]) =>
  function Messages() {
    return (
      <Stack gap="spacing-component-large">
        {messages.map((message, index) => (
          <AiMessage key={index} name="Help assistant" isAnnounced={false} {...message} />
        ))}
      </Stack>
    );
  };

const FILES = ['The report has 12 pages.', 'Omar changed it on Tuesday.', 'It may be the last version.'];
const CHECK = 'Check this with Omar.';

export default [
  {
    isFull: true,
    do: {
      show: show({ name: 'Nora', children: 'Your file has three empty pages.' }),
      reason: 'People see at once that no person wrote this.',
    },
    dont: {
      show: show({ name: 'Nora', labels: { ai: '✦' }, children: 'Your file has three empty pages.' }),
      reason: 'With only a small star, people think that Nora is a person.',
    },
  },
  {
    isFull: true,
    do: {
      show: show(
        ...FILES.map((children, index): AiMessageProps => (index === 2 ? { children, status: 'unsure', note: CHECK } : { children })),
      ),
      reason: 'One answer has a warning, so people read it.',
    },
    dont: {
      show: show(...FILES.map((children): AiMessageProps => ({ children, status: 'unsure', note: CHECK }))),
      reason: 'Every answer has a warning, so people stop reading them.',
    },
    hasBox: true,
  },
] satisfies Pair[];

export const content: PairGroups = {
  Answers: [
    {
      isFull: true,
      do: {
        show: show({ children: 'You can change the address in your orders.' }),
        reason: 'The answer comes first, in plain words.',
      },
      dont: {
        show: show({ children: 'Great question! I’d love to help you with that. Changing an address is super easy.' }),
        reason: 'People read two sentences, and still don’t know where to go.',
      },
    },
  ],
  'Error messages': [
    {
      isFull: true,
      do: {
        show: show({ status: 'failed', note: 'The answer broke off. Your question is still here.', onRetry: () => {} }),
        reason: 'It says what happened, and people can try again right there.',
      },
      dont: {
        show: show({ status: 'failed', note: 'Error 500' }),
        reason: 'A number says nothing, and there is no way on.',
      },
      hasBox: true,
    },
  ],
};
