import type { Meta, StoryObj } from '@storybook/react';
import { FloatingButton } from '@superuikit/components';
import { AddIcon } from '@superuikit/icons/AddIcon';
import { LayersIcon } from '@superuikit/icons/LayersIcon';
import { photo } from './photo';

const meta = {
  title: 'Buttons/FloatingButton',
  component: FloatingButton,
  args: { icon: <AddIcon />, label: 'New booking', corner: 'none' },
} satisfies Meta<typeof FloatingButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithLabel: Story = { args: { showLabel: true } };
export const Neutral: Story = { args: { kind: 'neutral' } };
export const Accent: Story = { args: { kind: 'accent', accent: 'blue', showLabel: true } };
export const Circle: Story = { args: { shape: 'circle' } };
export const Loading: Story = { args: { isLoading: true } };
export const Disabled: Story = { args: { disabled: true } };

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--spacing-component-large)' }}>
      {(['xsmall', 'small', 'medium', 'large', 'xlarge'] as const).map((size) => (
        <FloatingButton key={size} {...args} size={size} showLabel />
      ))}
    </div>
  ),
};

/** In the corner of the window. Scroll to see it stay. */
export const InTheWindow: Story = {
  args: { corner: 'bottom-end', showLabel: true },
  render: (args) => (
    <div style={{ minBlockSize: '150vh' }}>
      <FloatingButton {...args} />
      <p>Your orders</p>
    </div>
  ),
};

/** The words can be read on white, on black, and on anything busy. */
export const SeeThrough: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--spacing-component-medium)' }}>
      {['white', 'black', 'repeating-linear-gradient(45deg, white 0 6px, black 6px 12px)', `url("${photo}") center / cover`].map((background) => (
        <div key={background} style={{ background, padding: 'var(--spacing-component-large)', display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-component-large)' }}>
          {(['neutral', 'primary', 'accent'] as const).map((kind) => (
            <FloatingButton key={kind} {...args} kind={kind} accent="blue" isSeeThrough showLabel />
          ))}
        </div>
      ))}
    </div>
  ),
};

export const InABox: Story = {
  render: (args) => (
    <div style={{ position: 'relative', blockSize: 240, background: `url("${photo}") center / cover` }}>
      <FloatingButton {...args} within="parent" corner="bottom-end" showLabel />
      <FloatingButton {...args} within="parent" corner="top-start" kind="neutral" isSeeThrough icon={<LayersIcon />} label="Layers" />
    </div>
  ),
};
