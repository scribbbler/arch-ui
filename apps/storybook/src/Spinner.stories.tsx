import type { Meta, StoryObj } from '@storybook/react';
import { Spinner } from '@superuikit/components';

const meta = {
  title: 'Indicators and Status/Spinner',
  component: Spinner,
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const XSmall: Story = {
  name: 'XSmall',
  args: { size: 'xsmall' },
};

export const Small: Story = {
  args: { size: 'small' },
};

export const Medium: Story = {
  args: { size: 'medium' },
};

export const Large: Story = {
  args: { size: 'large' },
};

export const CustomAriaLabel: Story = {
  args: { size: 'medium', 'aria-label': 'Saving changes' },
};

export const Accessibility: Story = {
  name: 'Accessibility',
  args: { size: 'large', 'aria-label': 'Loading dashboard data' },
  parameters: {
    docs: {
      description: {
        story: 'Spinner uses role="status" so screen readers announce the aria-label without interrupting. The default label is "Loading". Provide a descriptive label when context requires it. Animation is disabled when prefers-reduced-motion is active.',
      },
    },
  },
};
