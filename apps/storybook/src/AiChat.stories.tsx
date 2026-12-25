import React, { useEffect, useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  AiChat,
  AiFeedback,
  AiIntro,
  AiLauncher,
  AiMessage,
  AiPrompt,
  AiStart,
  Stack,
  type AiMessageStatus,
} from '@superuikit/components';

const questions = ['Which class is best for a beginner?', 'How long does a firing take?', 'Is the blue glaze safe for food?'];

const answer = `A bisque firing takes about 10 hours. Then the kiln cools for another 12 hours, so you can collect your pots the next day.

A glaze firing is hotter and takes about 8 hours. It also needs a night to cool down.

We fire on Tuesday and Friday. Put your pots on the shelf by the kiln before noon, and write your name under each one. Pots that are still damp wait for the next firing, because water in the clay can turn to steam and break them.

You get a message when your pots are ready. We keep them for four weeks.`;

interface Message {
  id: number;
  from: 'person' | 'ai';
  text: string;
  status: AiMessageStatus;
}

/** Stands in for your own server. It brings the answer in small pieces. */
function useStudioHelper(first: Message[] = []) {
  const [messages, setMessages] = useState(first);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const change = (id: number, next: Partial<Message>) =>
    setMessages((all) => all.map((message) => (message.id === id ? { ...message, ...next } : message)));

  const write = (id: number, length = 0) => {
    change(id, { text: answer.slice(0, length), status: length < answer.length ? 'streaming' : 'done' });
    if (length < answer.length) timer.current = setTimeout(() => write(id, length + 6), 30);
  };

  const ask = (text: string) => {
    const id = messages.length;
    setMessages([...messages, { id, from: 'person', text, status: 'done' }, { id: id + 1, from: 'ai', text: '', status: 'thinking' }]);
    timer.current = setTimeout(() => write(id + 1), 900);
  };

  const stop = () => {
    clearTimeout(timer.current);
    change(messages.length - 1, { status: 'stopped' });
  };

  const isWorking = messages.some(({ status }) => status === 'thinking' || status === 'streaming');
  return { messages, ask, stop, isWorking };
}

function StudioHelper({ first, hasIntro = false }: { first?: Message[]; hasIntro?: boolean }) {
  const { messages, ask, stop, isWorking } = useStudioHelper(first);
  const [showsIntro, setShowsIntro] = useState(hasIntro);
  return (
    <div style={{ blockSize: 'calc(100dvh - 2rem)' }}>
      <AiChat
        label="Studio helper"
        start={
          showsIntro ? (
            <AiIntro
              title="Meet the studio helper"
              can={['Find a class that suits you', 'Explain glazes, clay and firing', 'Tell you what is on the kiln calendar']}
              cannot={['Book or cancel for you', 'See your photos or messages']}
              onDone={() => setShowsIntro(false)}
            >
              It can make mistakes. We read some conversations to make it better, without names.
            </AiIntro>
          ) : (
            <AiStart
              title="Ask the studio helper"
              description="It knows our classes, wheels, glazes and kiln times."
              suggestions={questions}
              onSelect={ask}
            />
          )
        }
        prompt={
          <AiPrompt
            label="Ask about classes, wheels or glazes"
            note="AI can make mistakes. Check what matters."
            onSend={ask}
            isWorking={isWorking}
            onStop={stop}
          />
        }
      >
        {messages.map(({ id, from, text, status }) => (
          <AiMessage
            key={id}
            from={from}
            name={from === 'ai' ? 'Studio helper' : undefined}
            status={status}
            actions={from === 'ai' && status === 'done' && <AiFeedback onComment={() => undefined} />}
          >
            {text}
          </AiMessage>
        ))}
      </AiChat>
    </div>
  );
}

const meta = {
  title: 'AI/AiChat',
  component: AiChat,
  args: { label: 'Studio helper' },
} satisfies Meta<typeof AiChat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Start: Story = { render: () => <StudioHelper /> };
export const FirstTime: Story = { render: () => <StudioHelper hasIntro /> };

const conversation: Message[] = [
  { id: 0, from: 'person', text: 'How long does a firing take?', status: 'done' },
  { id: 1, from: 'ai', text: answer, status: 'done' },
];
export const Conversation: Story = { render: () => <StudioHelper first={conversation} /> };

const many = Array.from({ length: 200 }, (_, id): Message => ({ ...conversation[id % 2], id }));
export const ManyMessages: Story = { render: () => <StudioHelper first={many} /> };

export const WaysIn: Story = {
  render: () => (
    <Stack gap="spacing-component-lg">
      <div>
        <AiLauncher>Ask about this class</AiLauncher>
      </div>
      <AiLauncher kind="field">Ask about classes, wheels or glazes</AiLauncher>
    </Stack>
  ),
};
