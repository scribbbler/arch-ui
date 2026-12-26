import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button, Inline, Tour, type TourProps } from '@superuikit/components';

const steps: TourProps['steps'] = [
  { title: 'Welcome to Kiln Street', content: 'A quick look around. You can leave at any time.' },
  { title: 'Find a class', content: 'Search by day, teacher or technique.', target: '#tour-find' },
  { title: 'Your bookings', content: 'Change or cancel a class here.', target: '#tour-bookings' },
];

const Example = (args: TourProps) => {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <Inline gap="spacing-component-lg">
      <Button onClick={() => setIsOpen(true)}>Show me around</Button>
      <Button id="tour-find" kind="secondary">Find a class</Button>
      <Button id="tour-bookings" kind="secondary">Bookings</Button>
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
  args: { steps: [{ title: 'New: bookings', content: 'See all your classes in one place.', target: '#tour-bookings' }] },
};
export const DontShowAgain: Story = { args: { defaultStep: 1, showDontShowAgain: true } };
export const MissingTarget: Story = {
  args: { steps: [{ title: 'Not here', content: 'Shows in the middle of the window.', target: '#nowhere' }] },
};
export const BlocksThePage: Story = { args: { defaultStep: 1, isBlocking: true } };
