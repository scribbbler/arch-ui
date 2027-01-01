import type { Meta, StoryObj } from '@storybook/react';
import { portrait } from './photo';
import { Avatar } from '@superuikit/components';

const meta = {
  title: 'Content Display/Avatar',
  component: Avatar,
  argTypes: {
    size: { control: 'select', options: ['xsmall', 'small', 'medium', 'large', 'xlarge', 'xxlarge'] },
    shape: { control: 'radio', options: ['circle', 'square'] },
  },
  args: {
    name: 'Jane Doe',
    size: 'medium',
  },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

/* ─── Sizes ──────────────────────────────────────────────────────────────────── */

export const XSmall: Story = {
  name: 'XSmall',
  args: { size: 'xsmall', name: 'Alice Brown' },
};

export const Small: Story = {
  args: { size: 'small', name: 'Alice Brown' },
};

export const Medium: Story = {
  args: { size: 'medium', name: 'Alice Brown' },
};

export const Large: Story = {
  args: { size: 'large', name: 'Alice Brown' },
};

export const XLarge: Story = {
  args: { size: 'xlarge', name: 'Alice Brown' },
};

export const XXLarge: Story = {
  args: { size: 'xxlarge', name: 'Alice Brown' },
};

/* ─── Shapes ─────────────────────────────────────────────────────────────────── */

export const Circle: Story = {
  args: { shape: 'circle', name: 'Alice Smith', size: 'large' },
};

export const Square: Story = {
  args: { shape: 'square', name: 'Acme Corp', size: 'large' },
};

/* ─── With Image ─────────────────────────────────────────────────────────────── */

export const WithImage: Story = {
  args: {
    src: portrait,
    name: 'Jane Doe',
    size: 'large',
  },
};

export const FallbackInitials: Story = {
  args: { name: 'John Smith', size: 'large' },
};

export const BrokenImage: Story = {
  args: {
    src: 'https://broken-url.invalid/avatar.jpg',
    name: 'Bob Jones',
    size: 'large',
  },
};

const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--spacing-component-large)' } as const;

export const NoName: Story = {
  render: () => (
    <div style={row}>
      {(['xsmall', 'small', 'medium', 'large'] as const).map((size) => <Avatar key={size} size={size} />)}
      <Avatar shape="square" />
    </div>
  ),
};

export const OneColorPerPerson: Story = {
  render: () => (
    <div style={row}>
      {['Ada Park', 'Bo Lindqvist', 'Chen Wei', 'Dina Osei', 'Eli Romero', 'Fay Novak', 'Gus Ito', 'Hana Berg'].map((name) => (
        <Avatar key={name} name={name} isColored />
      ))}
      <Avatar isColored />
    </div>
  ),
};
