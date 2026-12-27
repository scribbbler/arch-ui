import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { AiFeedback, AiLabel, AiMessage, AiSource, AiSourceList, Link, Stack } from '@superuikit/components';

const meta = {
  title: 'AI/AiMessage',
  component: AiMessage,
  args: { name: 'Help assistant', isAnnounced: false },
} satisfies Meta<typeof AiMessage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Question: Story = { args: { from: 'person', name: undefined, children: 'Which plan is best for a small team?' } };
export const Sending: Story = { args: { ...Question.args, status: 'sending' } };
export const NotSent: Story = { args: { ...Question.args, status: 'failed', onRetry: () => undefined } };
export const Thinking: Story = { args: { status: 'thinking' } };
export const Streaming: Story = { args: { status: 'streaming', children: 'The Team plan is a good choice. It has shared folders, and it' } };

export const Done: Story = {
  args: {
    children: (
      <>
        <p>
          The Team plan is a good choice. It has shared folders, and it works for up to 10 people.{' '}
          <AiSource number={1} title="Guide to plans" href="#plans" />
        </p>
        <p>You can pay in two ways:</p>
        <ul>
          <li>Every month, which you can stop at any time</li>
          <li>Every year, which costs less</li>
        </ul>
      </>
    ),
    sources: (
      <AiSourceList
        items={[
          {
            title: 'Guide to plans',
            href: '#plans',
            detail: 'Help center, page 8',
            excerpt: 'The Team plan is made for 2 to 10 people.',
          },
        ]}
      />
    ),
    actions: <AiFeedback />,
  },
};

export const Stopped: Story = { args: { status: 'stopped', children: 'The Team plan is a good choice. It', onRetry: () => undefined } };
export const Failed: Story = { args: { status: 'failed', onRetry: () => undefined } };
export const Unsure: Story = {
  args: {
    status: 'unsure',
    children: 'The invoice was probably paid on Friday, but I found no receipt for it.',
    note: 'I am not sure about this. Check your bank before you pay again.',
  },
};
export const CannotHelp: Story = {
  args: {
    status: 'cannotHelp',
    children: (
      <p>
        I can’t cancel an order. You can do that in <Link href="#orders">your orders</Link>, or contact support.
      </p>
    ),
  },
};

export const RichContent: Story = {
  args: {
    children: (
      <>
        <h3>How to move your files</h3>
        <p>
          Start the move with <code>files move</code>. It has three steps:
        </p>
        <table>
          <thead>
            <tr><th>Step</th><th>Files</th><th>Time</th></tr>
          </thead>
          <tbody>
            <tr><td>Check</td><td>120</td><td>2 minutes</td></tr>
            <tr><td>Copy</td><td>600</td><td>5 minutes</td></tr>
            <tr><td>Finish</td><td>1000</td><td>3 minutes</td></tr>
          </tbody>
        </table>
        <pre tabIndex={0}>
          <code>{'files check --from old --to new\nfiles copy --from old --to new\nfiles finish --from old --to new --keep-dates --keep-owners --send-report ada@example.com'}</code>
        </pre>
        <blockquote>Never close the page while it copies.</blockquote>
        <ol>
          <li>Pick the folders.</li>
          <li>Choose a new place.</li>
          <li>Press start.</li>
        </ol>
      </>
    ),
  },
};

export const RightToLeft: Story = {
  render: (args) => (
    <Stack gap="spacing-component-large">
      <AiMessage {...args} from="person" name={undefined}>أي خطة أفضل لفريق صغير؟</AiMessage>
      <AiMessage {...args}>
        <p>خطة الفريق خيار جيد. تشمل شيئين:</p>
        <ul>
          <li>مجلدات مشتركة</li>
          <li>Shared calendar</li>
        </ul>
        <p>In English it is called the Team plan.</p>
      </AiMessage>
    </Stack>
  ),
};

export const LongWord: Story = {
  args: { children: `The report is at https://example.com/${'orders-and-more-'.repeat(12)}today.` },
};

export const Label: Story = {
  render: () => (
    <p>
      <AiLabel /> Suggested title: Sales in March
    </p>
  ),
};
