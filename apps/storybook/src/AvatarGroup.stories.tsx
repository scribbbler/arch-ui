import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { portrait, secondPortrait } from './photo';
import { AvatarGroup, Avatar, type AvatarSize } from '@superuikit/components';

const meta = {
  title: 'Content Display/AvatarGroup',
  component: AvatarGroup,
} satisfies Meta<typeof AvatarGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

// An array, not a fragment: AvatarGroup counts and overlaps its direct children.
const avatars = (size: AvatarSize) => [
  <Avatar key="alice" name="Alice Smith" src={portrait} size={size} />,
  <Avatar key="bob" name="Bob Jones" size={size} />,
  <Avatar key="carol" name="Carol White" src={secondPortrait} size={size} />,
  <Avatar key="dan" name="Dan Brown" size={size} />,
  <Avatar key="eve" name="Eve Davis" size={size} />,
];

export const Default: Story = {
  render: () => <AvatarGroup size="medium">{avatars('medium')}</AvatarGroup>,
};

export const WithMax: Story = {
  render: () => <AvatarGroup max={3} size="medium">{avatars('medium')}</AvatarGroup>,
};

export const MaxOfOne: Story = {
  render: () => <AvatarGroup max={1} size="medium">{avatars('medium')}</AvatarGroup>,
};

export const SizeSmall: Story = {
  render: () => <AvatarGroup max={3} size="small">{avatars('small')}</AvatarGroup>,
};

export const SizeLarge: Story = {
  render: () => <AvatarGroup max={3} size="large">{avatars('large')}</AvatarGroup>,
};

export const SizeXLarge: Story = {
  name: 'Size XLarge',
  render: () => <AvatarGroup max={4} size="xlarge">{avatars('xlarge')}</AvatarGroup>,
};
