import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { AiSource, AiSourceList, type AiSourceItem } from '@superuikit/components';

const meta = {
  title: 'AI/AiSource',
  component: AiSource,
  args: { title: 'Firing guide', href: '#firing', number: 1 },
  render: (args) => (
    <p>
      A bisque firing takes about 10 hours. <AiSource {...args} />
    </p>
  ),
} satisfies Meta<typeof AiSource>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InText: Story = {};
export const Unavailable: Story = { args: { isUnavailable: true } };
export const LongTitle: Story = { args: { title: 'Everything about slow and fast bisque firings in the big kiln' } };

const items: AiSourceItem[] = [
  {
    title: 'Firing guide',
    href: '#firing',
    detail: 'Studio handbook, page 12',
    excerpt: 'Bisque firings take 9 to 11 hours, and the kiln cools for another 12.',
  },
  { title: 'Kiln calendar', href: '#calendar', detail: 'Updated today' },
  { title: 'Winter firing times', detail: 'Notice board', isUnavailable: true },
];

export const ListOfSources: Story = { render: () => <AiSourceList items={items} /> };
