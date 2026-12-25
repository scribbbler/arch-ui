import type { Meta, StoryObj } from '@storybook/react';
import { AiPrompt, AiSuggestions } from '@superuikit/components';

const noop = () => undefined;

const meta = {
  title: 'AI/AiPrompt',
  component: AiPrompt,
  args: {
    label: 'Ask about classes, wheels or glazes',
    note: 'AI can make mistakes. Check what matters.',
    onSend: noop,
    onStop: noop,
  },
} satisfies Meta<typeof AiPrompt>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const WithText: Story = { args: { defaultValue: 'Which class is best for a beginner?' } };
export const Working: Story = { args: { isWorking: true } };
export const LongText: Story = {
  args: { defaultValue: 'I made six mugs last week.\nTwo have a crack near the handle.\nWhat did I do wrong?\n\nThe clay was quite wet.\nI joined the handles on the same day.\nThen they dried by the window.\nIt was sunny.\nShould I cover them?' },
};
export const Disabled: Story = { args: { disabled: true } };

const questions = ['Which class is best for a beginner?', 'How long does a firing take?', 'Is the blue glaze safe for food?'];

export const Suggestions: Story = {
  render: () => <AiSuggestions label="Try asking" items={questions} onSelect={noop} />,
};
export const SuggestionsInline: Story = {
  render: () => <AiSuggestions layout="inline" items={questions} onSelect={noop} />,
};
