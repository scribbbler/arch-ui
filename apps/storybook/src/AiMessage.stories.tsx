import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { AiFeedback, AiLabel, AiMessage, AiSource, AiSourceList, Link, Stack } from '@superuikit/components';

const meta = {
  title: 'AI/AiMessage',
  component: AiMessage,
  args: { name: 'Studio helper', isAnnounced: false },
} satisfies Meta<typeof AiMessage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Question: Story = { args: { from: 'person', name: undefined, children: 'Which clay is best for mugs?' } };
export const Sending: Story = { args: { ...Question.args, status: 'sending' } };
export const NotSent: Story = { args: { ...Question.args, status: 'failed', onRetry: () => undefined } };
export const Thinking: Story = { args: { status: 'thinking' } };
export const Streaming: Story = { args: { status: 'streaming', children: 'Stoneware is a good choice for mugs. It is strong, and it' } };

export const Done: Story = {
  args: {
    children: (
      <>
        <p>
          Stoneware is a good choice for mugs. It is strong, and it holds heat well.{' '}
          <AiSource number={1} title="Clay guide" href="#clay" />
        </p>
        <p>We keep two kinds on the shelf by the door:</p>
        <ul>
          <li>Buff stoneware, which turns warm and sandy</li>
          <li>White stoneware, which shows bright glazes best</li>
        </ul>
      </>
    ),
    sources: (
      <AiSourceList
        items={[
          {
            title: 'Clay guide',
            href: '#clay',
            detail: 'Studio handbook, page 8',
            excerpt: 'Use stoneware for anything that holds a hot drink.',
          },
        ]}
      />
    ),
    actions: <AiFeedback />,
  },
};

export const Stopped: Story = { args: { status: 'stopped', children: 'Stoneware is a good choice for mugs. It', onRetry: () => undefined } };
export const Failed: Story = { args: { status: 'failed', onRetry: () => undefined } };
export const Unsure: Story = {
  args: {
    status: 'unsure',
    children: 'The blue glaze is probably safe for food, but I found no test for it.',
    note: 'I am not sure about this. Ask at the desk before you eat from it.',
  },
};
export const CannotHelp: Story = {
  args: {
    status: 'cannotHelp',
    children: (
      <p>
        I can’t change a booking. You can do that in <Link href="#bookings">your bookings</Link>, or call the desk.
      </p>
    ),
  },
};

export const RichContent: Story = {
  args: {
    children: (
      <>
        <h3>A slow bisque firing</h3>
        <p>
          Set the kiln to <code>program 4</code>. It has three steps:
        </p>
        <table>
          <thead>
            <tr><th>Step</th><th>Heat</th><th>Time</th></tr>
          </thead>
          <tbody>
            <tr><td>Dry</td><td>120 °C</td><td>2 hours</td></tr>
            <tr><td>Climb</td><td>600 °C</td><td>5 hours</td></tr>
            <tr><td>Finish</td><td>1000 °C</td><td>3 hours</td></tr>
          </tbody>
        </table>
        <pre tabIndex={0}>
          <code>{'ramp 60/h to 120, hold 120 min\nramp 100/h to 600\nramp 150/h to 1000, hold 10 min, then switch off and leave the lid closed until it is cool'}</code>
        </pre>
        <blockquote>Never open the lid above 100 °C.</blockquote>
        <ol>
          <li>Load the shelves.</li>
          <li>Close the lid.</li>
          <li>Press start.</li>
        </ol>
      </>
    ),
  },
};

export const RightToLeft: Story = {
  render: (args) => (
    <Stack gap="spacing-component-lg">
      <AiMessage {...args} from="person" name={undefined}>أي طين أفضل للأكواب؟</AiMessage>
      <AiMessage {...args}>
        <p>الطين الحجري خيار جيد. نحتفظ بنوعين منه:</p>
        <ul>
          <li>طين دافئ اللون</li>
          <li>White stoneware</li>
        </ul>
        <p>In English it is called stoneware.</p>
      </AiMessage>
    </Stack>
  ),
};

export const LongWord: Story = {
  args: { children: `The kiln log is at https://studio.example/${'firings-and-more-'.repeat(12)}today.` },
};

export const Label: Story = {
  render: () => (
    <p>
      <AiLabel /> Suggested title: Wheel throwing for beginners
    </p>
  ),
};
