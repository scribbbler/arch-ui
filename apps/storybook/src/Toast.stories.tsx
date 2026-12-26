import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button, Toast, ToastProvider, useToast } from '@superuikit/components';

/* --- Standalone Toast stories --- */

const meta = {
  title: 'Messaging/Toast',
  component: Toast,
  args: {
    title: 'Notification',
    onClose: () => {},
    duration: 0,
  },
} satisfies Meta<typeof Toast>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { variant: 'default', title: 'Update available', description: 'A new version is ready.' },
};

export const Success: Story = {
  args: { variant: 'success', title: 'Saved', description: 'Your changes have been saved.' },
};

export const Warning: Story = {
  args: { variant: 'warning', title: 'Slow connection', description: 'Retrying automatically.' },
};

export const Danger: Story = {
  args: { variant: 'danger', title: 'Upload failed', description: 'File size exceeds the limit.' },
};

export const NoIcon: Story = {
  args: { variant: 'success', title: 'Saved', description: 'This toast has its icon hidden.', icon: null },
};

export const TitleOnly: Story = {
  args: { variant: 'success', title: 'Copied to clipboard' },
};

/* --- ToastProvider + useToast pattern --- */

function ToastTriggerDemo() {
  const { toast } = useToast();
  return (
    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
      <Button kind="secondary" size="compact" onClick={() => toast({ title: 'Default toast', variant: 'default' })}>
        Default
      </Button>
      <Button kind="secondary" size="compact" onClick={() => toast({ title: 'Success', description: 'Operation completed.', variant: 'success' })}>
        Success
      </Button>
      <Button kind="secondary" size="compact" onClick={() => toast({ title: 'Warning', description: 'Check your input.', variant: 'warning' })}>
        Warning
      </Button>
      <Button kind="secondary" size="compact" onClick={() => toast({ title: 'Error', description: 'Something went wrong.', variant: 'danger' })}>
        Danger
      </Button>
      <Button kind="secondary" size="compact" onClick={() => toast({ title: 'Persistent', description: 'This will not auto-dismiss.', duration: 0 })}>
        Persistent
      </Button>
    </div>
  );
}

export const WithProvider: Story = {
  render: () => (
    <ToastProvider position="top-right">
      <ToastTriggerDemo />
    </ToastProvider>
  ),
  args: {} as any,
  parameters: {
    docs: {
      description: {
        story: 'Wrap your app in ToastProvider and use the useToast() hook to trigger toasts imperatively. Click the buttons to see toasts appear.',
      },
    },
  },
};

export const Accessibility: Story = {
  args: {
    variant: 'danger',
    title: 'Keyboard & screen reader notes',
    description: 'Danger toasts use role="alert" with aria-live="assertive". Others use role="status" with aria-live="polite". aria-atomic="true" ensures full announcement. The dismiss button is focusable via Tab.',
    duration: 0,
  },
};

function SavingDemo() {
  const { toast } = useToast();
  const save = () => {
    const saving = toast({ title: 'Saving', isLoading: true });
    setTimeout(() => saving.update({ title: 'Saved', variant: 'success', isLoading: false }), 1500);
  };
  return <Button kind="secondary" size="compact" onClick={save}>Save</Button>;
}

export const SavingToSaved: Story = {
  args: { title: 'Saving', onClose: () => {} },
  render: () => <ToastProvider><SavingDemo /></ToastProvider>,
};
