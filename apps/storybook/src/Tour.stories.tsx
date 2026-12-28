import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button, Inline, Tour, type TourProps } from '@superuikit/components';

const steps: TourProps['steps'] = [
  { title: 'Welcome', content: 'A quick look around. You can leave at any time.' },
  { title: 'Find an order', content: 'Search by name, date or status.', target: '#tour-find' },
  { title: 'Your invoices', content: 'Pay or download an invoice here.', target: '#tour-invoices' },
];

const Example = (args: TourProps) => {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <Inline gap="spacing-component-large">
      <Button onClick={() => setIsOpen(true)}>Show me around</Button>
      <Button id="tour-find" kind="secondary">Find an order</Button>
      <Button id="tour-invoices" kind="secondary">Invoices</Button>
      <Tour {...args} isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </Inline>
  );
};

const meta = {
  title: 'Messaging/Tour',
  component: Tour,
  args: { steps },
  render: (args) => <Example {...args} />,
} satisfies Meta<typeof Tour>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstStep: Story = {};
export const MiddleStep: Story = { args: { defaultStep: 1 } };
export const LastStep: Story = { args: { defaultStep: 2 } };
export const Tip: Story = {
  args: { steps: [{ title: 'New: invoices', content: 'See all your invoices in one place.', target: '#tour-invoices' }] },
};
export const DontShowAgain: Story = { args: { defaultStep: 1, showDontShowAgain: true } };
export const MissingTarget: Story = {
  args: { steps: [{ title: 'Not here', content: 'Shows in the middle of the window.', target: '#nowhere' }] },
};
export const BlocksThePage: Story = { args: { defaultStep: 1, isBlocking: true } };
