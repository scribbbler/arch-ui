import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Sheet } from '@superuikit/components';

const meta = {
  title: 'Containers and Layout/Sheet',
  component: Sheet,
  argTypes: {
    isOpen: { control: 'boolean' },
    title: { control: 'text' },
    onClose: { action: 'onClose' },
  },
} satisfies Meta<typeof Sheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    isOpen: true,
    title: 'Sheet Title',
    children: 'This is the sheet content. You can place any elements here.',
  },
  render: function SheetStory(args) {
    const [isOpen, setIsOpen] = useState(args.isOpen);
    return (
      <>
        <button type="button" onClick={() => setIsOpen(true)}>
          Open Sheet
        </button>
        <Sheet {...args} isOpen={isOpen} onClose={() => setIsOpen(false)} />
      </>
    );
  },
};

export const SetHeights: Story = {
  ...Default,
  args: { isOpen: true, title: 'Classes near you', heights: ['small', 'medium', 'large'], closeOnSwipe: true, isBlocking: false, children: 'Drag the handle, press it, or use the arrow keys.' },
};

export const Steps: Story = {
  ...Default,
  args: { isOpen: true, title: 'Choose a day', step: 2, stepCount: 3, onBack: () => {}, footer: <button>Next</button>, children: 'Tuesday or Friday.' },
};

export const SidePanelWhenWide: Story = {
  ...Default,
  args: { isOpen: true, title: 'Raku for beginners', wideLayout: 'side', children: 'Friday at ten. Bring an apron.' },
};

export const UpToTheWholeScreen: Story = {
  ...Default,
  args: { isOpen: true, title: 'All classes', heights: ['medium', 'xlarge', 'full'], closeOnSwipe: true, children: 'Pull it up to fill the screen.' },
};

export const OwnSizes: Story = {
  ...Default,
  args: { isOpen: true, title: 'Classes near you', heights: ['small', 'medium'], heightSizes: { small: '12rem', medium: '70vh' }, children: 'The low height always shows two classes.' },
};
