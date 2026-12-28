import React from 'react';
import { AiIntro, AiLauncher, AiStart, type AiStartProps } from '../../../../packages/components/src/AiChat';
import { AiPrompt } from '../../../../packages/components/src/AiPrompt';
import { Box } from '../../../../packages/components/src/Box';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';

const showStart = (start: Partial<AiStartProps>, hint = 'Ask about projects or files') =>
  function Start() {
    return (
      <Stack gap="spacing-component-xlarge">
        <AiStart level={3} title="Ask the help assistant" onSelect={() => {}} {...start} />
        <AiPrompt label={hint} onSend={() => {}} />
      </Stack>
    );
  };

const HelpPage = () => (
  <Stack gap="spacing-component-medium">
    <Label size="large">Share a file</Label>
    <Paragraph>Open the file and press Share. Then choose who can see it.</Paragraph>
    <Paragraph>People you name get an email. They need an account to change the file.</Paragraph>
    <Paragraph>To stop sharing, choose People and remove a name.</Paragraph>
  </Stack>
);

const showIntro = (cannot: string[]) =>
  function Intro() {
    return <AiIntro level={3} title="Meet the shop helper" can={['Find an order', 'Explain a bill']} cannot={cannot} />;
  };

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: {
      show: showStart({ suggestions: ['How do I share a file?', 'Who can see my projects?', 'How do I invite someone?'] }),
      reason: 'Three real questions show what it knows, and people can start with one press.',
    },
    dont: { show: showStart({}), reason: 'With an empty page, people have to guess what it can do.' },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-large">
          <HelpPage />
          <Stack align="end">
            <AiLauncher>Ask about sharing</AiLauncher>
          </Stack>
        </Stack>
      ),
      reason: 'The button waits in the corner, and people can read the page.',
    },
    dont: {
      show: () => (
        <div className="docs-guidance__over">
          <HelpPage />
          <Box
            background="color-surface-overlay"
            shadow="shadow-component-large"
            radius="radius-component-large"
            padding="spacing-component-large"
          >
            <AiStart level={3} title="Can I help you?" suggestions={['How do I share a file?']} />
          </Box>
        </div>
      ),
      reason: 'It opened by itself, and covers what people came to read.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'What people can ask': [
    {
      isFull: true,
      do: { show: showStart({}, 'Ask about projects or files'), reason: 'People know what it is good at before they type.' },
      dont: { show: showStart({}, 'Ask me anything'), reason: 'It can’t know everything, so the first answer may let people down.' },
    },
  ],
  'What it can’t do': [
    {
      isFull: true,
      do: { show: showIntro(['Order something new', 'Pay for you']), reason: 'People know from the start when to go somewhere else.' },
      dont: { show: showIntro([]), reason: 'People find out after five minutes of trying.' },
    },
  ],
};
