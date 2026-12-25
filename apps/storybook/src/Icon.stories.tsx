import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Icon } from '@superuikit/components';
import { CircleIcon } from '@superuikit/icons/CircleIcon';

const meta = {
  title: 'Utilities/Icon',
  component: Icon,
  argTypes: {
    size: { control: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'] },
    color: { control: 'text' },
    title: { control: 'text' },
  },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    size: 'md',
    children: <CircleIcon filled />,
  },
};

export const Small: Story = {
  args: {
    size: 'sm',
    children: <CircleIcon filled />,
  },
};

export const Large: Story = {
  args: {
    size: 'lg',
    children: <CircleIcon filled />,
  },
};

export const WithTitle: Story = {
  args: {
    size: 'md',
    title: 'Circle icon',
    children: <CircleIcon filled />,
  },
};
