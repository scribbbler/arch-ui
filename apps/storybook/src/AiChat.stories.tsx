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

const questions = ['Where is my order?', 'How long does delivery take?', 'Can I still change my address?'];

const answer = `Standard delivery takes about 3 days. We pack your order on the first day, so it arrives two days after that.

Express delivery costs more and takes 1 day. You can choose it when you pay.

We send orders from Monday to Friday. Place your order before noon, and check that your address is right. Orders that come in later wait for the next day, because the van leaves at one and we need time to pack them.

You get a message when your order is on its way. You can return it for four weeks.`;

interface Message {
  id: number;
  from: 'person' | 'ai';
  text: string;
  status: AiMessageStatus;
}

/** Stands in for your own server. It brings the answer in small pieces. */
function useAssistant(first: Message[] = []) {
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

function Assistant({ first, hasIntro = false }: { first?: Message[]; hasIntro?: boolean }) {
  const { messages, ask, stop, isWorking } = useAssistant(first);
  const [showsIntro, setShowsIntro] = useState(hasIntro);
  return (
    <div style={{ blockSize: 'calc(100dvh - 2rem)' }}>
      <AiChat
        label="Help assistant"
        start={
          showsIntro ? (
            <AiIntro
              title="Meet the help assistant"
              can={['Find an order or an invoice', 'Explain delivery, returns and payment', 'Tell you when your order arrives']}
              cannot={['Order or cancel for you', 'See your photos or messages']}
              onDone={() => setShowsIntro(false)}
            >
              It can make mistakes. We read some conversations to make it better, without names.
            </AiIntro>
          ) : (
            <AiStart
              title="Ask the help assistant"
              description="It knows our products, prices, delivery and returns."
              suggestions={questions}
              onSelect={ask}
            />
          )
        }
        prompt={
          <AiPrompt
            label="Ask about orders, invoices or your account"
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
            name={from === 'ai' ? 'Help assistant' : undefined}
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
  args: { label: 'Help assistant' },
} satisfies Meta<typeof AiChat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Start: Story = { render: () => <Assistant /> };
export const FirstTime: Story = { render: () => <Assistant hasIntro /> };

const conversation: Message[] = [
  { id: 0, from: 'person', text: 'How long does delivery take?', status: 'done' },
  { id: 1, from: 'ai', text: answer, status: 'done' },
];
export const Conversation: Story = { render: () => <Assistant first={conversation} /> };

const many = Array.from({ length: 200 }, (_, id): Message => ({ ...conversation[id % 2], id }));
export const ManyMessages: Story = { render: () => <Assistant first={many} /> };

export const WaysIn: Story = {
  render: () => (
    <Stack gap="spacing-component-large">
      <div>
        <AiLauncher>Ask about this order</AiLauncher>
      </div>
      <AiLauncher kind="field">Ask about orders, invoices or your account</AiLauncher>
    </Stack>
  ),
};
