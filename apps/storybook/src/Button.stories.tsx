import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '@superuikit/components';
import { AddIcon } from '@superuikit/icons/AddIcon';
import { ArrowForwardIcon } from '@superuikit/icons/ArrowForwardIcon';

const meta = {
  title: 'Buttons/Button',
  component: Button,
  argTypes: {
    kind: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'dangerPrimary', 'dangerSecondary', 'dangerTertiary'],
    },
    size: { control: 'select', options: ['mini', 'compact', 'default', 'large'] },
    shape: { control: 'radio', options: ['default', 'pill', 'circle', 'square'] },
    isSelected: { control: 'boolean' },
    disabled: { control: 'boolean' },
    isLoading: { control: 'boolean' },
    fullWidth: { control: 'boolean' },
  },
  args: {
    children: 'Button',
    kind: 'primary',
    size: 'default',
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/* ─── Kinds ─────────────────────────────────────────────────────────────────── */

export const Primary: Story = {
  args: { kind: 'primary', children: 'Primary' },
};

export const Secondary: Story = {
  args: { kind: 'secondary', children: 'Secondary' },
};

export const Tertiary: Story = {
  args: { kind: 'tertiary', children: 'Tertiary' },
};

export const DangerPrimary: Story = {
  args: { kind: 'dangerPrimary', children: 'Delete' },
};

export const DangerSecondary: Story = {
  args: { kind: 'dangerSecondary', children: 'Delete' },
};

export const DangerTertiary: Story = {
  args: { kind: 'dangerTertiary', children: 'Delete' },
};

/* ─── Sizes ──────────────────────────────────────────────────────────────────── */

export const Mini: Story = {
  args: { size: 'mini', children: 'Mini' },
};

export const Compact: Story = {
  args: { size: 'compact', children: 'Compact' },
};

export const Default: Story = {
  args: { size: 'default', children: 'Default' },
};

export const Large: Story = {
  args: { size: 'large', children: 'Large' },
};

/* ─── Shapes ─────────────────────────────────────────────────────────────────── */

export const Pill: Story = {
  args: { shape: 'pill', children: 'Pill' },
};

export const CircleIcon: Story = {
  args: { shape: 'circle', startEnhancer: <AddIcon size={16} />, children: undefined },
};

export const CircleLabel: Story = {
  args: { shape: 'circle', children: '1' },
};

export const SquareIcon: Story = {
  args: { shape: 'square', startEnhancer: <AddIcon size={16} />, children: undefined },
};

export const SquareLabel: Story = {
  args: { shape: 'square', children: 'A' },
};

/* ─── States ─────────────────────────────────────────────────────────────────── */

export const Disabled: Story = {
  args: { disabled: true, children: 'Disabled' },
};

export const Loading: Story = {
  args: { isLoading: true, children: 'Save' },
};

export const LoadingWithText: Story = {
  args: { isLoading: true, loadingText: 'Saving…', children: 'Save' },
};

export const Selected: Story = {
  args: { kind: 'secondary', isSelected: true, children: 'Selected' },
};

/* ─── With Enhancers ─────────────────────────────────────────────────────────── */

export const StartEnhancer: Story = {
  args: { startEnhancer: <AddIcon size={16} />, children: 'Add item' },
};

export const EndEnhancer: Story = {
  args: { endEnhancer: <ArrowForwardIcon size={16} />, children: 'Continue' },
};

export const BothEnhancers: Story = {
  args: { startEnhancer: <AddIcon size={16} />, endEnhancer: <ArrowForwardIcon size={16} />, children: 'Next' },
};

/* ─── Full Width ─────────────────────────────────────────────────────────────── */

export const FullWidth: Story = {
  args: { fullWidth: true, children: 'Full Width' },
};

