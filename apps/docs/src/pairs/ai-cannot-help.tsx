import React from 'react';
import { AiMessage, type AiMessageProps } from '../../../../packages/components/src/AiMessage';
import { Button } from '../../../../packages/components/src/Button';
import { Link } from '../../../../packages/components/src/Link';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';

const nothing = () => undefined;

/** A question from a person first, then an answer, and so on. */
const show = (...messages: AiMessageProps[]) =>
  function Conversation() {
    return (
      <Stack gap="spacing-component-large">
        {messages.map((message, index) => (
          <AiMessage
            key={index}
            {...(index % 2 === 0 ? { from: 'person' as const } : { name: 'Gym assistant', status: 'cannotHelp' as const })}
            isAnnounced={false}
            {...message}
          />
        ))}
      </Stack>
    );
  };

const PAUSE = 'Pause my membership in July';
const COURSE = 'I can’t book a course. The front desk can, until 9 PM.';

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: { show: show({ children: 'Book yoga for me' }, { children: COURSE }), reason: 'A calm answer. Nothing is broken, so nothing is red.' },
    dont: {
      show: show({ children: 'Book yoga for me' }, { status: 'failed', children: undefined, note: COURSE, onRetry: nothing }),
      reason: 'It looks broken. People press “Try again”, and get the same answer.',
    },
  },
  {
    isFull: true,
    do: {
      show: show(
        { children: 'My card doesn’t open the door' },
        { children: 'I found nothing about this. Which door is it?' },
        { children: 'The back door' },
        {
          children: 'I can’t solve this one. Someone from our team can.',
          actions: (
            <Button kind="secondary" size="small">
              Write to our team
            </Button>
          ),
        },
      ),
      reason: 'After the second try, a person takes over.',
    },
    dont: {
      show: show(
        { children: 'My card doesn’t open the door' },
        { children: 'I found nothing about this.' },
        { children: 'The back door' },
        { children: 'I found nothing about this.' },
      ),
      reason: 'The same words again. People stand in front of a closed door.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'Content guidelines': [
    {
      isFull: true,
      do: {
        show: show(
          { children: PAUSE },
          {
            children: (
              <p>
                I can’t pause a membership. You can do it in <Link href="#content-guidelines">your account</Link>.
              </p>
            ),
          },
        ),
        reason: 'It says what it can’t do, and where people can.',
      },
      dont: {
        show: show({ children: PAUSE }, { children: 'I can’t help with that.' }),
        reason: 'A closed door. Can nobody do it, or only not here?',
      },
    },
    {
      isFull: true,
      do: {
        show: show({ children: 'Will it rain tonight?' }, { children: 'I only know about our gym. Ask me about courses or opening hours.' }),
        reason: 'Two short sentences, and something that does work.',
      },
      dont: {
        show: show(
          { children: 'Will it rain tonight?' },
          {
            children:
              'I am designed to answer questions about our services. Questions about other topics are not allowed. Please read our terms of use. Thank you for your understanding.',
          },
        ),
        reason: 'Four sentences about rules, for a small question.',
      },
    },
  ],
};
