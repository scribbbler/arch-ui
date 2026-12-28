import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button, Stack } from '@superuikit/components';
import { photo } from './photo';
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
    size: { control: 'select', options: ['xxsmall', 'xsmall', 'small', 'medium', 'large', 'xlarge'] },
    shape: { control: 'radio', options: ['default', 'pill', 'circle', 'square'] },
    isSelected: { control: 'boolean' },
    disabled: { control: 'boolean' },
    isLoading: { control: 'boolean' },
    fullWidth: { control: 'boolean' },
  },
  args: {
    children: 'Button',
    kind: 'primary',
    size: 'medium',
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

export const XSmall: Story = {
  name: 'XSmall',
  args: { size: 'xsmall', children: 'XSmall' },
};

export const Small: Story = {
  args: { size: 'small', children: 'Small' },
};

export const Medium: Story = {
  args: { size: 'medium', children: 'Medium' },
};

export const Large: Story = {
  args: { size: 'large', children: 'Large' },
};

/* ─── Shapes ─────────────────────────────────────────────────────────────────── */

export const Pill: Story = {
  args: { shape: 'pill', children: 'Pill' },
};

export const CircleIcon: Story = {
  args: { shape: 'circle', startEnhancer: <AddIcon size={16} />, children: undefined, 'aria-label': 'Add' },
};

export const CircleLabel: Story = {
  args: { shape: 'circle', children: '1' },
};

export const SquareIcon: Story = {
  args: { shape: 'square', startEnhancer: <AddIcon size={16} />, children: undefined, 'aria-label': 'Add' },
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

/* ─── On a photo, own colors, on and off ────────────────────────────────────── */

const onPhoto: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 'var(--spacing-component-large)',
  padding: 'var(--spacing-component-xlarge)',
  backgroundImage: `url("${photo}")`,
  backgroundSize: 'cover',
};

export const OnAPhoto: Story = {
  render: () => (
    <div style={onPhoto}>
      <Button hasBackground>Add photo</Button>
      <Button hasBackground kind="secondary">Share</Button>
      <Button hasBackground kind="tertiary">See all photos</Button>
      <Button hasBackground kind="minimal">Details</Button>
      <Button hasBackground kind="dangerTertiary">Remove photo</Button>
      <Button hasBackground kind="tertiary" shape="circle" aria-label="Add" startEnhancer={<AddIcon />} />
      <Button hasBackground kind="tertiary" disabled>Not now</Button>
    </div>
  ),
};

export const OwnColors: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-component-large)' }}>
      <Button colors={{ background: '#7A3B2E', text: '#FFFFFF' }}>Order now</Button>
      <Button colors={{ background: '#D9E4CF', text: '#1F3A1C' }} startEnhancer={<AddIcon />}>Add item</Button>
      <Button colors={{ background: '#D9E4CF', text: '#1F3A1C' }} isSelected>Chosen</Button>
      <Button colors={{ background: '#7A3B2E', text: '#FFFFFF' }} isLoading>Loading</Button>
      <Button colors={{ background: '#7A3B2E', text: '#FFFFFF' }} disabled>Disabled</Button>
    </div>
  ),
};

export const OnAndOff: Story = {
  render: function Example() {
    const [isOn, setIsOn] = React.useState(false);
    return <Button kind="secondary" isSelected={isOn} onClick={() => setIsOn(!isOn)}>Remind me</Button>;
  },
};

/** One button in another color, in three strengths. The rest of the page keeps its own accent. */
export const Accent: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-component-large)' }}>
      <Button accent="blue">Send invite</Button>
      <Button accent="blue" kind="secondary">Join waitlist</Button>
      <Button accent="blue" kind="tertiary">See dates</Button>
      <Button accent="black">Neutral</Button>
    </div>
  ),
};

/** Small buttons without space. A press on a button never reaches the one above. */
export const WithoutSpace: Story = {
  render: () => (
    <Stack>
      <Button kind="tertiary" size="xsmall">Email</Button>
      <Button kind="tertiary" size="xsmall">Phone</Button>
      <Button kind="tertiary" size="xsmall">Post</Button>
    </Stack>
  ),
};
