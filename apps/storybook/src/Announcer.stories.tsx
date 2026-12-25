import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button, Dialog, Stack, useAnnouncer } from '@superuikit/components';

const meta = {
  title: 'Messaging/Announcer',
  parameters: {
    docs: {
      description: {
        component:
          'Says a short update to people who use a screen reader. It shows nothing on screen, so turn on a screen reader to hear these.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const Buttons = () => {
  const announce = useAnnouncer();
  return (
    <Stack gap="spacing-component-md">
      <Button kind="secondary" onClick={() => announce('2 photos added')}>Say an update</Button>
      <Button
        kind="secondary"
        onClick={() => announce('Connection lost. Your recipe is not saved.', { isUrgent: true })}
      >
        Say something urgent
      </Button>
      <Button
        kind="secondary"
        onClick={() => ['Mug moved to place 1', 'Bowl moved to place 2'].forEach((text) => announce(text))}
      >
        Say two updates at once
      </Button>
    </Stack>
  );
};

export const Default: Story = { render: () => <Buttons /> };

const DialogExample = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open dialog</Button>
      <Dialog
        isOpen={isOpen}
        title="Photos of your bowl"
        confirmLabel="Done"
        onClose={() => setIsOpen(false)}
        onConfirm={() => setIsOpen(false)}
      >
        <Buttons />
      </Dialog>
    </>
  );
};

export const InDialog: Story = { render: () => <DialogExample /> };
