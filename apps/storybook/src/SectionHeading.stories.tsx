import type { Meta, StoryObj } from '@storybook/react';
import { Button, Link, SectionHeading } from '@superuikit/components';
import { MoreHorizIcon } from '@superuikit/icons/MoreHorizIcon';

const meta = {
  title: 'Content display/SectionHeading',
  component: SectionHeading,
  args: { title: "This week's classes" },
} satisfies Meta<typeof SectionHeading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithDescription: Story = { args: { description: 'Book by noon the day before.' } };

export const WithButton: Story = {
  args: {
    description: 'Book by noon the day before.',
    endEnhancer: <Button kind="secondary" size="compact">See all classes</Button>,
  },
};

export const WithIconButton: Story = {
  args: {
    endEnhancer: (
      <Button kind="tertiary" size="compact" shape="square" startEnhancer={<MoreHorizIcon />} aria-label="More about classes" />
    ),
  },
};

export const WithLink: Story = { args: { endEnhancer: <Link href="#classes">See all classes</Link> } };

export const Small: Story = { args: { size: 'small', level: 3, description: 'Book by noon the day before.' } };

export const Large: Story = { args: { size: 'large', description: 'Book by noon the day before.' } };

export const LongTitle: Story = {
  args: {
    title: 'Everything you need to know before your first evening at the wheel',
    endEnhancer: <Button kind="secondary" size="compact">Read the guide</Button>,
  },
};

export const Loading: Story = { args: { isLoading: true, description: 'Book by noon the day before.' } };
