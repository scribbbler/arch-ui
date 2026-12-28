import React, { useEffect, useRef, useState } from 'react';
import { AiChat, AiIntro, AiStart } from '../../../../packages/components/src/AiChat';
import { AiFeedback } from '../../../../packages/components/src/AiFeedback';
import { AiMessage, type AiMessageStatus } from '../../../../packages/components/src/AiMessage';
import { AiPrompt } from '../../../../packages/components/src/AiPrompt';

const QUESTIONS = ['How do I invite someone?', 'How do I share a file?'];

const ANSWERS: Record<string, string> = {
  [QUESTIONS[0]]:
    'Open the project, choose People, and press Invite. Write their email address, and choose what they can do.\n\nThey get an email with a link. The link works for seven days.',
  [QUESTIONS[1]]:
    'Open the file and press Share. Then choose who can see it: only the people you name, or everyone with the link.\n\nPeople you name get an email. They need an account to open the file, and you can choose if they can edit it or only read it.\n\nA link works for anyone who has it, without an account. You can add a password, or a day when it stops working.\n\nTo stop sharing, open the file again and choose People. Remove one person, or turn the link off for everyone. Copies that people already downloaded stay with them.\n\nYou can see who opened the file under Activity.',
};

const NO_ANSWER = 'This is an example, so I only know two questions. Try one of these: ' + QUESTIONS.join(' Or: ');

interface Message {
  id: number;
  from: 'person' | 'ai';
  text: string;
  status: AiMessageStatus;
}

/** A working example for the docs. It asks no one: the answers are in this file. */
export default function HelpAssistant({
  hasIntro = false,
  level = 3,
}: {
  hasIntro?: boolean;
  /** The heading level of its title. Use 2 before the first heading of a page. */
  level?: 2 | 3;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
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
    <div className="superui-docs-help-assistant">
      <AiChat
        label="Help assistant"
        start={
          showsIntro ? (
            <AiIntro
              level={level}
              title="Meet the help assistant"
              can={['Explain how something works', 'Find the right setting']}
              cannot={['Change settings for you', 'See your files or messages']}
              onDone={() => setShowsIntro(false)}
            >
              It can make mistakes. We don’t keep your questions.
            </AiIntro>
          ) : (
            <AiStart
              level={level}
              title="Ask the help assistant"
              description="It knows our help pages about projects, files and accounts."
              suggestions={QUESTIONS}
              onSelect={ask}
            />
          )
        }
        prompt={
          <AiPrompt
            label="Ask about projects or files"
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
            actions={from === 'ai' && status === 'done' && <AiFeedback />}
          >
            {text}
          </AiMessage>
        ))}
      </AiChat>
    </div>
  );
}
