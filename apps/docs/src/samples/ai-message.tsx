/* The live examples on the page of AI message. */
import React, { useEffect, useState } from 'react';
import { AiFeedback } from '../../../../packages/components/src/AiFeedback';
import { AiMessage, type AiMessageStatus } from '../../../../packages/components/src/AiMessage';
import { AiSource, AiSourceList } from '../../../../packages/components/src/AiSource';
import { Link } from '../../../../packages/components/src/Link';
import { Stack } from '../../../../packages/components/src/Stack';

const NAME = 'Help assistant';

export function QuestionAndAnswer(): React.ReactElement {
  return (
    <Stack gap="spacing-component-xlarge">
      <AiMessage from="person">What is still open for Monday’s meeting?</AiMessage>
      <AiMessage
        name={NAME}
        sources={<AiSourceList items={[{ title: 'Meeting plan', href: '#meeting-plan', detail: 'Shared by Omar Haddad' }]} />}
        actions={<AiFeedback />}
      >
        <p>
          The meeting starts at 2 PM. <AiSource number={1} title="Meeting plan" href="#meeting-plan" />
        </p>
        <p>Two things are still open:</p>
        <ul>
          <li>The room, which needs an answer by Thursday</li>
          <li>The slides, which Mei is still checking</li>
        </ul>
      </AiMessage>
    </Stack>
  );
}

export const OnTheWay = () => (
  <Stack gap="spacing-component-xlarge">
    <AiMessage name={NAME} status="thinking" isAnnounced={false} />
    <AiMessage name={NAME} status="streaming" isAnnounced={false}>
      The meeting starts at 2 PM, and the room
    </AiMessage>
  </Stack>
);

export const FailedMessages = () => (
  <Stack gap="spacing-component-xlarge">
    <AiMessage from="person" status="failed" onRetry={() => {}} isAnnounced={false}>
      What is still open for Monday’s meeting?
    </AiMessage>
    <AiMessage name={NAME} status="failed" onRetry={() => {}} isAnnounced={false} />
  </Stack>
);

export const UnsureAnswer = () => (
  <AiMessage
    name={NAME}
    status="unsure"
    isAnnounced={false}
    note="I'm not sure about this. Ask the shop before you order."
  >
    Charger A probably works with your phone, but I found no test for Model 7.
  </AiMessage>
);

export const CannotHelp = () => (
  <AiMessage name={NAME} status="cannotHelp" isAnnounced={false}>
    <p>
      I can’t change an order. You can do that in <Link href="#your-orders">your orders</Link>.
    </p>
  </AiMessage>
);

const ANSWER = 'You paid invoice 208 on March 4. The next one is due on April 4.';
const NEXT: Partial<Record<AiMessageStatus, AiMessageStatus>> = { thinking: 'streaming', streaming: 'done' };

/** An answer that broke off. "Try again" brings the rest. */
export function BrokenAnswer(): React.ReactElement {
  const [status, setStatus] = useState<AiMessageStatus>('failed');
  useEffect(() => {
    const next = NEXT[status];
    if (!next) return undefined;
    const timer = setTimeout(() => setStatus(next), 1200);
    return () => clearTimeout(timer);
  }, [status]);
  return (
    <Stack gap="spacing-component-xlarge">
      <AiMessage from="person">Did I pay the last invoice?</AiMessage>
      <AiMessage
        name={NAME}
        status={status}
        note="The answer broke off."
        onRetry={() => setStatus('thinking')}
        actions={status === 'done' && <AiFeedback />}
      >
        {status === 'done' ? ANSWER : status === 'thinking' ? '' : 'You paid invoice 208 on'}
      </AiMessage>
    </Stack>
  );
}
