import type { Meta, StoryObj } from '@storybook/react';
import { AiFeedback } from '@superuikit/components';

const meta = {
  title: 'AI/AiFeedback',
  component: AiFeedback,
  args: { onComment: () => undefined },
} satisfies Meta<typeof AiFeedback>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NotRated: Story = {};
export const Up: Story = { args: { defaultValue: 'up' } };
export const Down: Story = { args: { defaultValue: 'down' } };
export const Disabled: Story = { args: { disabled: true } };
