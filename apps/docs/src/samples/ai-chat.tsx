/* The live examples on the page of AI chat. The one on top is src/components/HelpAssistant. */
import React, { useEffect, useState } from 'react';
import { AiChat, AiIntro, AiLauncher, AiStart } from '../../../../packages/components/src/AiChat';
import { AiMessage } from '../../../../packages/components/src/AiMessage';
import { AiPrompt } from '../../../../packages/components/src/AiPrompt';
import { Box } from '../../../../packages/components/src/Box';
import { Drawer } from '../../../../packages/components/src/Drawer';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import HelpAssistant from '../components/HelpAssistant';
import './ai-chat.css';

interface SmallChatProps {
  label: string;
  title: string;
  description?: string;
  /** Each question with its answer. */
  answers: Record<string, string>;
  hint: string;
  /** Shows what it can and can't do first. */
  hasIntro?: boolean;
}

/** A small conversation that knows a few questions. It asks no one. */
function SmallChat({ label, title, description, answers, hint, hasIntro = false }: SmallChatProps): React.ReactElement {
  const [showsIntro, setShowsIntro] = useState(hasIntro);
  const [questions, setQuestions] = useState<string[]>([]);
  const [isWorking, setIsWorking] = useState(false);
  useEffect(() => {
    if (!isWorking) return undefined;
    const timer = setTimeout(() => setIsWorking(false), 1200);
    return () => clearTimeout(timer);
  }, [isWorking]);
  const known = Object.keys(answers);
  const ask = (question: string) => {
    setQuestions([...questions, question]);
    setIsWorking(true);
  };
  return (
    <AiChat
      label={label}
      start={
        showsIntro ? (
          <AiIntro
            level={5}
            title={title}
            can={['Explain how something works', 'Find the right setting']}
            cannot={['Change settings for you', 'See your files or messages']}
            onDone={() => setShowsIntro(false)}
          >
            {description}
          </AiIntro>
        ) : (
          <AiStart level={5} title={title} description={description} suggestions={known} onSelect={ask} />
        )
      }
      prompt={<AiPrompt label={hint} onSend={ask} isWorking={isWorking} />}
    >
      {questions.flatMap((question, index) => {
        const isOnItsWay = isWorking && index === questions.length - 1;
        return [
          <AiMessage key={`${index} question`} from="person">
            {question}
          </AiMessage>,
          <AiMessage
            key={`${index} answer`}
            name={label}
            status={isOnItsWay ? 'thinking' : answers[question] ? 'done' : 'cannotHelp'}
          >
            {isOnItsWay ? '' : (answers[question] ?? `This is an example. It only knows: ${known.join(' ')}`)}
          </AiMessage>,
        ];
      })}
    </AiChat>
  );
}

export const FirstTime = () => (
  <div className="docs-small-chat">
    <SmallChat
      hasIntro
      label="Settings helper"
      title="Meet the settings helper"
      description="It can make mistakes. We don’t keep your questions."
      hint="Ask about your settings"
      answers={{ 'Where do I change my language?': 'Open Settings, then Language. The page changes right away.' }}
    />
  </div>
);

export const WaysIn = () => (
  <Stack gap="spacing-component-large" align="start">
    <AiLauncher>Ask about this report</AiLauncher>
    <AiLauncher kind="field">Ask about projects, files or your account</AiLauncher>
  </Stack>
);

export const OnAPhone = () => (
  <Box maxWidth="size-container-small">
    <HelpAssistant />
  </Box>
);

/** A report with a way in. The conversation opens beside it. */
export function ReportWithHelper(): React.ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Stack gap="spacing-component-large" align="start">
      <Stack gap="spacing-component-xsmall">
        <Label size="large">Orders, January to March</Label>
        <Paragraph>There were 1,240 orders, 8% more than a year ago. March was the best month, with 480.</Paragraph>
      </Stack>
      <AiLauncher aria-haspopup="dialog" onClick={() => setIsOpen(true)}>
        Ask about this report
      </AiLauncher>
      <Drawer isOpen={isOpen} onClose={() => setIsOpen(false)} title="Report helper" size="var(--size-container-medium)">
        <div className="docs-small-chat">
          <SmallChat
            label="Report helper"
            title="Ask about this report"
            hint="Ask about orders and months"
            answers={{
              'Which month was the best?': 'March, with 480 of the 1,240 orders.',
              'How does it compare to last year?': 'There were 8% more orders than a year ago.',
            }}
          />
        </div>
      </Drawer>
    </Stack>
  );
}
