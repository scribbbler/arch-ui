import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button, Modal, ModalHeader, ModalBody, ModalFooter } from '@superuikit/components';

function ModalDemo(props: React.ComponentProps<typeof Modal>) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button size="compact" onClick={() => setIsOpen(true)}>Open the modal</Button>
      <Modal {...props} isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <ModalHeader onClose={() => setIsOpen(false)}>Edit your profile</ModalHeader>
        <ModalBody>
          Your team sees your name and photo next to everything you share.
        </ModalBody>
        <ModalFooter>
          <Button kind="secondary" onClick={() => setIsOpen(false)}>Cancel</Button>
          <Button onClick={() => setIsOpen(false)}>Save</Button>
        </ModalFooter>
      </Modal>
    </>
  );
}

const meta = {
  title: 'Containers and Layout/Modal',
  component: Modal,
  render: (args) => <ModalDemo {...args} />,
} satisfies Meta<typeof Modal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const SmallSize: Story = {
  args: { size: 'sm' },
};

export const MediumSize: Story = {
  args: { size: 'md' },
};

export const LargeSize: Story = {
  args: { size: 'lg' },
};

export const ExtraLargeSize: Story = {
  args: { size: 'xl' },
};

export const FullSize: Story = {
  args: { size: 'full' },
};

export const NoCloseOnOverlayClick: Story = {
  args: { closeOnOverlayClick: false },
};

export const NoCloseOnEscape: Story = {
  args: { closeOnEscape: false },
};

export const NoCloseOnOverlayOrEscape: Story = {
  args: { closeOnOverlayClick: false, closeOnEscape: false },
};
