import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button, VisuallyHidden } from '@superuikit/components';
import { AddIcon } from '@superuikit/icons/AddIcon';

const meta = {
  title: 'Accessibility/VisuallyHidden',
  component: VisuallyHidden,
} satisfies Meta<typeof VisuallyHidden>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: 'This text is only visible to screen readers',
  },
  decorators: [
    (Story) => (
      <div>
        <p>There is hidden text between these two paragraphs (inspect the DOM to see it).</p>
        <Story />
        <p>End of visible content.</p>
      </div>
    ),
  ],
};

export const IconWithLabel: Story = {
  render: () => (
    <Button kind="secondary" shape="square">
      <AddIcon />
      <VisuallyHidden>Add item</VisuallyHidden>
    </Button>
  ),
};
