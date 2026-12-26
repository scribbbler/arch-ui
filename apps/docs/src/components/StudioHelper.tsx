import React, { useEffect, useRef, useState } from 'react';
import { AiChat, AiIntro, AiStart } from '../../../../packages/components/src/AiChat';
import { AiFeedback } from '../../../../packages/components/src/AiFeedback';
import { AiMessage, type AiMessageStatus } from '../../../../packages/components/src/AiMessage';
import { AiPrompt, AiSuggestions } from '../../../../packages/components/src/AiPrompt';

const QUESTIONS = ['Which class is best for a beginner?', 'How long does a firing take?'];

const ANSWERS: Record<string, string> = {
  [QUESTIONS[0]]:
    'Try First Bowls on Saturday morning. You sit at your own wheel, and a teacher helps with each step.\n\nWear old clothes, and bring a towel. We give you the clay and an apron.',
  [QUESTIONS[1]]:
    'A bisque firing takes about 10 hours. Then the kiln cools for another 12 hours, so you can collect your pots the next day.\n\nA glaze firing is hotter and takes about 8 hours. It also needs a night to cool down.\n\nWe fire on Tuesday and Friday. Put your pots on the shelf by the kiln before noon, and write your name under each one.\n\nPots that are still damp wait for the next firing. Water in the clay can turn to steam and break them.\n\nYou get a message when your pots are ready. We keep them for four weeks.',
};

const NO_ANSWER = 'This is an example, so I only know two questions. Try one of these: ' + QUESTIONS.join(' Or: ');

interface Message {
  id: number;
  from: 'person' | 'ai';
  text: string;
  status: AiMessageStatus;
}

const ANSWERED: Message[] = [
  { id: 0, from: 'person', text: QUESTIONS[0], status: 'done' },
  { id: 1, from: 'ai', text: ANSWERS[QUESTIONS[0]], status: 'done' },
];

/** A working example for the docs. It asks no one: the answers are in this file. */
export default function StudioHelper({
  hasIntro = false,
  hasAnswer = false,
  level = 3,
}: {
  hasIntro?: boolean;
  /** Starts with the first question answered. */
  hasAnswer?: boolean;
  /** The heading level of its title. Use 2 before the first heading of a page. */
  level?: 2 | 3;
}) {
  const [messages, setMessages] = useState<Message[]>(hasAnswer ? ANSWERED : []);
  const [showsIntro, setShowsIntro] = useState(hasIntro);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const change = (id: number, next: Partial<Message>) =>
    setMessages((all) => all.map((message) => (message.id === id ? { ...message, ...next } : message)));

  const ask = (question: string) => {
    const answer = ANSWERS[question] ?? NO_ANSWER;
    const id = messages.length;
    setMessages([
      ...messages,
      { id, from: 'person', text: question, status: 'done' },
      { id: id + 1, from: 'ai', text: '', status: 'thinking' },
    ]);
    const write = (length: number) => {
      const isDone = length >= answer.length;
      const finished = ANSWERS[question] ? 'done' : 'cannotHelp';
      change(id + 1, { text: answer.slice(0, length), status: isDone ? finished : 'streaming' });
      if (!isDone) timer.current = setTimeout(() => write(length + 5), 40);
    };
    timer.current = setTimeout(() => write(0), 1200);
  };

  const stop = () => {
    clearTimeout(timer.current);
    change(messages.length - 1, { status: 'stopped' });
  };

  const isWorking = messages.some(({ status }) => status === 'thinking' || status === 'streaming');

  return (
    <div className="superui-docs-studio-helper">
      <AiChat
        label="Studio helper"
        start={
          showsIntro ? (
            <AiIntro
              level={level}
              title="Meet the studio helper"
              can={['Find a class that suits you', 'Explain glazes, clay and firing']}
              cannot={['Book or cancel for you', 'See your photos or messages']}
              onDone={() => setShowsIntro(false)}
            >
              It can make mistakes. We don’t keep your questions.
            </AiIntro>
          ) : (
            <AiStart
              level={level}
              title="Ask the studio helper"
              description="It knows our classes, wheels, glazes and kiln times."
              suggestions={QUESTIONS}
              onSelect={ask}
            />
          )
        }
        prompt={
          <AiPrompt
            label="Ask about classes or firing"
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
            actions={from === 'ai' && status === 'done' && <AiFeedback />}
          >
            {text}
          </AiMessage>
        ))}
        {hasAnswer && messages.length === ANSWERED.length && <AiSuggestions items={QUESTIONS.slice(1)} onSelect={ask} />}
      </AiChat>
    </div>
  );
}
