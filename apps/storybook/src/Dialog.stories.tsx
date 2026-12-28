import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { MailIcon } from '@superuikit/icons/MailIcon';
import { BadgePlaceholder } from './Placeholder';
import { Button, Dialog } from '@superuikit/components';

function DialogDemo(props: React.ComponentProps<typeof Dialog>) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button size="small" onClick={() => setIsOpen(true)}>Open the dialog</Button>
      <Dialog
        {...props}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={() => setIsOpen(false)}
      />
    </>
  );
}

const meta = {
  title: 'Containers and Layout/Dialog',
  component: Dialog,
  render: (args) => <DialogDemo {...args} />,
  argTypes: {
    title: { control: 'text' },
    confirmLabel: { control: 'text' },
    cancelLabel: { control: 'text' },
    variant: { control: 'select', options: ['default', 'danger'] },
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    isOpen: false,
    title: 'Send the report?',
    children: 'Everyone in the design team gets it by email.',
    onClose: () => {},
    onConfirm: () => {},
  },
};

export const DangerVariant: Story = {
  args: {
    isOpen: false,
    title: 'Delete this report?',
    children: 'You can’t get it back.',
    variant: 'danger',
    confirmLabel: 'Delete',
    onClose: () => {},
    onConfirm: () => {},
  },
};

const base = { isOpen: false, onClose: () => {}, onConfirm: () => {} };

export const OneButton: Story = {
  args: { ...base, title: 'Your order is ready', children: 'Collect it from the front desk this week.', showCancel: false, confirmLabel: 'Got it', size: 'small' },
};

export const ThreeButtons: Story = {
  args: { ...base, title: 'Save your report?', children: 'You changed the title.', alternativeLabel: 'Don’t save', onAlternative: () => {}, confirmLabel: 'Save' },
};

export const InACorner: Story = {
  args: { ...base, title: 'How was your delivery?', placement: 'bottom-end', isBlocking: false, size: 'small', cancelLabel: 'Not now', confirmLabel: 'Rate it' },
};

export const AtTheBottom: Story = {
  args: { ...base, title: 'Keep this layout?', placement: 'bottom', isBlocking: false, size: 'xsmall', cancelLabel: 'Undo', confirmLabel: 'Keep it' },
};

export const WithIcon: Story = {
  args: { ...base, title: 'Check your email', children: 'We sent you a link to sign in.', icon: <MailIcon />, showCancel: false, confirmLabel: 'Got it', size: 'small' },
};

export const WithIllustration: Story = {
  args: { ...base, title: 'Check your email', children: 'We sent you a link to sign in.', illustration: <BadgePlaceholder />, showCancel: false, confirmLabel: 'Got it', size: 'small' },
};
