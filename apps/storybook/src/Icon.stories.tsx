import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Icon } from '@superuikit/components';
import { CircleIcon } from '@superuikit/icons/CircleIcon';

const meta = {
  title: 'Utilities/Icon',
  component: Icon,
  argTypes: {
    size: { control: 'select', options: ['xsmall', 'small', 'medium', 'large', 'xlarge'] },
    color: { control: 'text' },
    title: { control: 'text' },
  },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    size: 'medium',
    children: <CircleIcon filled />,
  },
};

export const Small: Story = {
  args: {
    size: 'small',
    children: <CircleIcon filled />,
  },
};

export const Large: Story = {
  args: {
    size: 'large',
    children: <CircleIcon filled />,
  },
};

export const WithTitle: Story = {
  args: {
    size: 'medium',
    title: 'Circle icon',
    children: <CircleIcon filled />,
  },
};

/** The color is the name of a token. Without it, an icon has the color of the text around it. */
export const WithColor: Story = {
  args: {
    size: 'large',
    color: 'color-text-danger',
    children: <CircleIcon filled />,
  },
};
