import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Tag } from '@superuikit/components';
import { photo } from './photo';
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

const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--spacing-component-small)' } as const;
const kinds = ['neutral', 'primary', 'info', 'success', 'warning', 'danger'] as const;

export const Sizes: Story = {
  render: () => (
    <div style={row}>
      {(['xsmall', 'small', 'medium', 'large'] as const).map((size) => (
        <Tag key={size} size={size} onRemove={() => {}}>{size}</Tag>
      ))}
    </div>
  ),
};

export const Emphasis: Story = {
  render: () => (
    <>
      {(['soft', 'strong'] as const).map((emphasis) => (
        <div key={emphasis} style={{ ...row, marginBlockEnd: 'var(--spacing-component-small)' }}>
          {kinds.map((variant) => (
            <Tag key={variant} variant={variant} emphasis={emphasis} clickable onClick={() => {}} onRemove={() => {}}>{variant}</Tag>
          ))}
        </div>
      ))}
    </>
  ),
};

export const OwnColors: Story = {
  render: () => (
    <div style={row}>
      <Tag colors={{ background: '#7a2e1d', text: '#fff4ec' }}>On sale</Tag>
      <Tag colors={{ background: '#d9e8d2', text: '#1d3a16' }} clickable onClick={() => {}}>New</Tag>
      <Tag colors={{ background: '#d9e8d2', text: '#1d3a16' }} disabled>Sold out</Tag>
    </div>
  ),
};

export const OnPhoto: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-component-medium)' }}>
      {['white', 'black', `url("${photo}") center / cover`].map((background) => (
        <div key={background} style={{ ...row, background, padding: 'var(--spacing-component-large)' }}>
          {kinds.map((variant) => <Tag key={variant} variant={variant} isOnPhoto>{variant}</Tag>)}
          {kinds.map((variant) => <Tag key={variant} variant={variant} emphasis="strong" isOnPhoto>{variant}</Tag>)}
        </div>
      ))}
    </div>
  ),
};

export const LongestWidth: Story = {
  args: { maxWidth: '8rem', children: 'Quarterly report for the sales team', onRemove: () => {} },
};
