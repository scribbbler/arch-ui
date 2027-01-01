import React from 'react';
import { AiMessage } from '../../../../packages/components/src/AiMessage';
import { AiPrompt, AiSuggestions, type AiPromptProps } from '../../../../packages/components/src/AiPrompt';
import { Alert } from '../../../../packages/components/src/Alert';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';

const nothing = () => {};

const showPrompt = (prompt: Partial<AiPromptProps>) =>
  function Prompt() {
    return <AiPrompt label="Ask about projects or files" onSend={nothing} {...prompt} />;
  };

const showSuggestions = (items: string[]) =>
  function Suggestions() {
    return <AiSuggestions label="Try asking" layout={items.length > 4 ? 'inline' : 'list'} items={items} onSelect={nothing} />;
  };

const showOffline = (text: string) =>
  function Offline() {
    return (
      <Stack gap="spacing-component-large">
        <Alert variant="danger" title="You are offline, so nothing was sent." />
        <AiPrompt label="Ask about projects or files" defaultValue={text} onSend={nothing} />
      </Stack>
    );
  };

const showLongAnswer = (prompt: Partial<AiPromptProps>) =>
  function LongAnswer() {
    return (
      <Stack gap="spacing-component-large">
        <AiMessage name="Help assistant" status="streaming" isAnnounced={false}>
          There are eleven ways to sort your files. The first one is by name. You can go from A to Z, or the other way
          around. The second one is by date, and
        </AiMessage>
        <AiPrompt label="Ask about projects or files" onSend={nothing} isWorking {...prompt} />
      </Stack>
    );
  };

export default [
  {
    isFull: true,
    do: {
      show: showSuggestions(['How do I share a file?', 'Who can see my projects?', 'How do I invite someone?']),
      reason: 'Whole questions show how to ask, and one press sends them.',
    },
    dont: {
      show: showSuggestions(['Sharing', 'Files', 'Account', 'Projects', 'Teams', 'Billing', 'Password', 'Language', 'Email', 'Help']),
      reason: 'Ten words take long to read, and none says what will happen.',
    },
    hasBox: true,
  },
  {
    isFull: true,
    do: {
      show: showOffline('Omar and I both changed the budget file. How do I see both versions, and put them together?'),
      reason: 'The question is back in the box, so people can send it later.',
    },
    dont: { show: showOffline(''), reason: 'The question is gone, and people have to write it again.' },
    hasBox: true,
  },
  {
    isFull: true,
    do: { show: showLongAnswer({ onStop: nothing }), reason: '“Stop” stands where “Send” was, so people can leave an answer they don’t need.' },
    dont: { show: showLongAnswer({}), reason: 'People have to wait for a page of text before they can ask again.' },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Labels: [
    {
      isFull: true,
      do: { show: showPrompt({}), reason: 'It names what people can ask about.' },
      dont: { show: showPrompt({ label: 'Type here' }), reason: 'The empty box stays a riddle.' },
    },
  ],
};
