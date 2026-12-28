import React from 'react';
import { AiFeedback } from '../../../../packages/components/src/AiFeedback';
import { AiMessage } from '../../../../packages/components/src/AiMessage';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Rating } from '../../../../packages/components/src/Rating';
import { Stack } from '../../../../packages/components/src/Stack';
import { Textarea } from '../../../../packages/components/src/Textarea';
import type { Pair, PairGroups } from '../components/Pairs';

const HOURS = 'The library is open until 8 PM on weekdays.';

/** The comment form, which a real one only opens after a press. */
const showComment = (label: string) =>
  function Comment() {
    return (
      <div className="superui-ai-feedback">
        <AiFeedback defaultValue="down" />
        <div className="superui-ai-feedback__form">
          <span className="superui-ai-feedback__label">{label}</span>
          <Textarea aria-label={label} rows={2} />
          <div className="superui-ai-feedback__buttons">
            <Button size="small">Send comment</Button>
            <Button kind="tertiary" size="small">
              No comment
            </Button>
          </div>
        </div>
      </div>
    );
  };

export default [
  {
    isFull: true,
    do: {
      show: () => (
        <AiMessage name="Library helper" actions={<AiFeedback />}>
          {HOURS}
        </AiMessage>
      ),
      reason: 'The answer is finished, so people can judge it.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <AiMessage name="Library helper" status="streaming" isAnnounced={false}>
            The library is open
          </AiMessage>
          <AiFeedback />
        </Stack>
      ),
      reason: 'The words still come in. Nobody knows yet if they help.',
    },
  },
  {
    isFull: true,
    do: { show: () => <AiFeedback />, reason: 'One question and one press. Many people do that.' },
    dont: {
      show: () => (
        <Stack gap="spacing-component-medium">
          {['Was it right?', 'Was it clear?', 'Was it fast?', 'Was it friendly?', 'Was it short enough?'].map((question) => (
            <Inline key={question} justify="space-between" gap="spacing-component-small">
              <Label size="small">{question}</Label>
              <Rating size="small" aria-label={question} />
            </Inline>
          ))}
        </Stack>
      ),
      reason: 'Five questions take longer than reading the answer, so people skip them all.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Comments: [
    {
      isFull: true,
      isStill: true,
      do: {
        show: showComment('What was wrong? Our team reads this, so leave out private things.'),
        reason: 'People know who reads it, and what not to write.',
      },
      dont: { show: showComment('Comment'), reason: 'People can’t tell who will read it, and may write something private.' },
      hasBox: true,
    },
  ],
};
