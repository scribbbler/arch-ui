import React from 'react';
import { ArrowDownwardIcon } from '@superuikit/icons/ArrowDownwardIcon';
import { AiMessage } from '../../../../packages/components/src/AiMessage';
import { AiSuggestions } from '../../../../packages/components/src/AiPrompt';
import { Button } from '../../../../packages/components/src/Button';
import { Card, CardBody } from '../../../../packages/components/src/Card';
import { Carousel } from '../../../../packages/components/src/Carousel';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair } from '../components/Pairs';
import '../samples/ai-scrolling.css';

const nothing = () => undefined;

const STEPS = [
  'Use a strong box. Leave two fingers of space on each side, and fill it with paper.',
  'Write down what is inside and what it costs. Other countries ask for that.',
  'Put the address on the largest side, and yours on the back.',
  'Bring it to us before 4 PM. It then leaves on the same day.',
];

const answer = (steps: string[]) => (
  <AiMessage name="Post assistant" isAnnounced={false}>
    {steps.join('\n\n')}
  </AiMessage>
);

const question = (words: string) => (
  <AiMessage from="person" isAnnounced={false}>
    {words}
  </AiMessage>
);

interface WindowProps {
  children: React.ReactNode;
  /** Shows the end of the conversation. Its start is cut off. */
  isAtEnd?: boolean;
  hasJump?: boolean;
}

/** A small window on a conversation. */
const Window = ({ children, isAtEnd = false, hasJump = false }: WindowProps) => (
  <div className={`docs-ai-scrolling-window${isAtEnd ? ' docs-ai-scrolling-window--end' : ''}`}>
    <Stack gap="spacing-component-large">{children}</Stack>
    {hasJump && (
      <div className="docs-ai-scrolling-window__jump">
        <Button kind="secondary" size="small" shape="pill" startEnhancer={<ArrowDownwardIcon />}>
          Jump to latest
        </Button>
      </div>
    )}
  </div>
);

const parcel = (
  <>
    {question('How do I send a parcel to Canada?')}
    {answer(STEPS)}
  </>
);

/** People scrolled up to read an older answer. The newest one is below the edge. */
const showOlder = (hasJump: boolean) => () => (
  <Window hasJump={hasJump}>
    {question('How long does it take?')}
    {answer(['A letter to Canada takes about ten days, and a parcel takes two weeks.', 'With tracking, you see where it is.'])}
  </Window>
);

export default [
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => <Window hasJump>{parcel}</Window>,
      reason: 'The question stops at the top. People read from the first line, and more text comes below.',
    },
    dont: {
      show: () => <Window isAtEnd>{parcel}</Window>,
      reason: 'The newest line is always in view. The first steps are gone before anyone reads them.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: showOlder(true),
      reason: 'The page stays still, and the button says that there is more below.',
    },
    dont: { show: showOlder(false), reason: 'The newest answer is further down, and nothing says so. People keep waiting for it.' },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-large">
          {answer(STEPS.slice(2))}
          <AiSuggestions layout="inline" items={['How long does it take?', 'Can I track it?']} onSelect={nothing} />
        </Stack>
      ),
      reason: 'The answer goes down the page, like any text. The next questions wait at the end.',
    },
    dont: {
      show: () => (
        <Carousel label="How to send a parcel" itemSize="medium">
          {STEPS.slice(2).map((step) => (
            <Card key={step}>
              <CardBody>
                <Paragraph>{step}</Paragraph>
              </CardBody>
            </Card>
          ))}
        </Carousel>
      ),
      reason: 'The answer is cut into cards. People have to swipe to read one text.',
    },
    hasBox: true,
  },
] satisfies Pair[];
