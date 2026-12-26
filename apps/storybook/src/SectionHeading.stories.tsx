import type { Meta, StoryObj } from '@storybook/react';
import { Button, Link, SectionHeading } from '@superuikit/components';
import { MoreHorizIcon } from '@superuikit/icons/MoreHorizIcon';

const meta = {
  title: 'Content display/SectionHeading',
  component: SectionHeading,
  args: { title: "This week's orders" },
} satisfies Meta<typeof SectionHeading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithDescription: Story = { args: { description: 'Change an order by noon the day before.' } };

export const WithButton: Story = {
  args: {
    description: 'Change an order by noon the day before.',
    endEnhancer: <Button kind="secondary" size="compact">See all orders</Button>,
  },
};

export const WithIconButton: Story = {
  args: {
    endEnhancer: (
      <Button kind="tertiary" size="compact" shape="square" startEnhancer={<MoreHorizIcon />} aria-label="More about orders" />
    ),
  },
};

export const WithLink: Story = { args: { endEnhancer: <Link href="#orders">See all orders</Link> } };

export const Small: Story = { args: { size: 'small', level: 3, description: 'Change an order by noon the day before.' } };

export const Large: Story = { args: { size: 'large', description: 'Change an order by noon the day before.' } };

export const LongTitle: Story = {
  args: {
    title: 'Everything you need to know before you send your first invoice',
    endEnhancer: <Button kind="secondary" size="compact">Read the guide</Button>,
  },
};

export const Loading: Story = { args: { isLoading: true, description: 'Change an order by noon the day before.' } };
