/* The live examples on the page of AI prompt. */
import React, { useState } from 'react';
import { AiPrompt, AiSuggestions } from '../../../../packages/components/src/AiPrompt';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';

const LABEL = 'Ask about projects, files or your account';
const nothing = () => {};

export const OnePrompt = () => <AiPrompt label={LABEL} note="AI can make mistakes. Check what matters." onSend={nothing} />;

export const SuggestionList = () => (
  <AiSuggestions
    label="Try asking"
    items={['How do I share a file?', 'Who can see my projects?', 'How do I change my password?']}
    onSelect={nothing}
  />
);

export const SuggestionRow = () => (
  <AiSuggestions layout="inline" items={['Can I set an end date?', 'How do I stop sharing?']} onSelect={nothing} />
);

export const PromptWithStop = () => (
  <AiPrompt label={LABEL} defaultValue="And for a whole folder?" onSend={nothing} onStop={nothing} isWorking />
);

const QUESTIONS = ['How many days off do I have?', 'When is the next holiday?', 'How do I call in sick?'];

/** People press a question, or write their own. It shows what was sent. */
export function StaffQuestions(): React.ReactElement {
  const [sent, setSent] = useState('');
  return (
    <Stack gap="spacing-component-large">
      <Label size="large">Questions about your work</Label>
      <AiSuggestions items={QUESTIONS} onSelect={setSent} />
      <AiPrompt label="Ask about days off, pay or your team" note="AI can make mistakes. Check what matters." onSend={setSent} />
      <div role="status">{sent && <Paragraph size="small">Sent: {sent}</Paragraph>}</div>
    </Stack>
  );
}
