import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { AiSource, AiSourceList, type AiSourceItem } from '@superuikit/components';

const meta = {
  title: 'AI/AiSource',
  component: AiSource,
  args: { title: 'Delivery guide', href: '#delivery', number: 1 },
  render: (args) => (
    <p>
      Standard delivery takes about 3 days. <AiSource {...args} />
    </p>
  ),
} satisfies Meta<typeof AiSource>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InText: Story = {};
export const Unavailable: Story = { args: { isUnavailable: true } };
export const LongTitle: Story = { args: { title: 'Everything about standard and express delivery in every country' } };

const items: AiSourceItem[] = [
  {
    title: 'Delivery guide',
    href: '#delivery',
    detail: 'Help center, page 12',
    excerpt: 'Standard orders arrive in 2 to 4 days, and express orders the next day.',
  },
  { title: 'Holiday calendar', href: '#calendar', detail: 'Updated today' },
  { title: 'Winter delivery times', detail: 'Old help center', isUnavailable: true },
];

export const ListOfSources: Story = { render: () => <AiSourceList items={items} /> };
