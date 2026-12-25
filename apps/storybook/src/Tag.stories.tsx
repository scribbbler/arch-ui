import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Tag } from '@superuikit/components';
import { CircleIcon } from '@superuikit/icons/CircleIcon';
import { StarIcon } from '@superuikit/icons/StarIcon';

const meta = {
  title: 'Indicators and Status/Tag',
  component: Tag,
  args: {
    children: 'Tag',
  },
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Neutral: Story = {
  args: { variant: 'neutral', children: 'Neutral' },
};

export const Primary: Story = {
  args: { variant: 'primary', children: 'Primary' },
};

export const Info: Story = {
  args: { variant: 'info', children: 'Info' },
};

export const Success: Story = {
  args: { variant: 'success', children: 'Success' },
};

export const Warning: Story = {
  args: { variant: 'warning', children: 'Warning' },
};

export const Danger: Story = {
  args: { variant: 'danger', children: 'Danger' },
};

export const WithIcon: Story = {
  args: {
    variant: 'info',
    children: 'Design',
    icon: <CircleIcon size={16} />,
  },
};

export const WithOnRemove: Story = {
  args: {
    variant: 'success',
    children: 'React',
    onRemove: () => {},
  },
};

export const WithIconAndOnRemove: Story = {
  args: {
    variant: 'primary',
    children: 'Starred',
    icon: <StarIcon filled size={16} />,
    onRemove: () => {},
  },
};

export const Clickable: Story = {
  render: () => {
    const [on, setOn] = useState(true);
    return <Tag clickable isChecked={on} onClick={() => setOn(!on)}>On sale</Tag>;
  },
};

export const ClickableAndRemovable: Story = {
  args: {
    variant: 'info',
    children: 'Brand: Acme',
    clickable: true,
    onClick: () => {},
    onRemove: () => {},
  },
};

export const Disabled: Story = {
  args: { children: 'Sold out', clickable: true, disabled: true, onRemove: () => {} },
};

export const Accessibility: Story = {
  name: 'Accessibility',
  args: {
    variant: 'info',
    children: 'Removable',
    onRemove: () => {},
  },
  parameters: {
    docs: {
      description: {
        story: 'The remove button has aria-label="Remove {children}". It is focusable via Tab and activated with Enter or Space. The icon slot is aria-hidden.',
      },
    },
  },
};
