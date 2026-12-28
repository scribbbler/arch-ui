import type { Meta, StoryObj } from '@storybook/react';
import { AiPrompt, AiSuggestions } from '@superuikit/components';

const noop = () => undefined;

const meta = {
  title: 'AI/AiPrompt',
  component: AiPrompt,
  args: {
    label: 'Ask about orders, invoices or your account',
    note: 'AI can make mistakes. Check what matters.',
    onSend: noop,
    onStop: noop,
  },
} satisfies Meta<typeof AiPrompt>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const WithText: Story = { args: { defaultValue: 'Where is my order?' } };
export const Working: Story = { args: { isWorking: true } };
export const LongText: Story = {
  args: { defaultValue: 'I ordered six chairs last week.\nTwo have a scratch near the back.\nWhat should I do?\n\nThe box was not damaged.\nI opened it on the same day.\nI still have the box.\nI can send photos.\nShould I return them?' },
};
export const Disabled: Story = { args: { disabled: true } };

const questions = ['Where is my order?', 'How long does delivery take?', 'Can I still change my address?'];

export const Suggestions: Story = {
  render: () => <AiSuggestions label="Try asking" items={questions} onSelect={noop} />,
};
export const SuggestionsInline: Story = {
  render: () => <AiSuggestions layout="inline" items={questions} onSelect={noop} />,
};
