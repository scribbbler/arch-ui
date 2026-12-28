import type { Meta, StoryObj } from '@storybook/react';
import { Button, Card, EmptyState } from '@superuikit/components';
import { BadgePlaceholder } from './Placeholder';

const meta = {
  title: 'Indicators and Status/EmptyState',
  component: EmptyState,
  args: {
    title: 'No files yet',
    description: 'Upload a file to find it here.',
    action: <Button>Upload a file</Button>,
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstUse: Story = {};

export const AllDone: Story = {
  args: {
    kind: 'allDone',
    title: 'Every task is done',
    description: 'The next project starts on Friday.',
    action: undefined,
  },
};

export const NotFound: Story = {
  args: {
    kind: 'notFound',
    title: 'No files match “invoce”',
    description: 'Check the spelling, or try another word.',
    action: <Button kind="secondary">Clear search</Button>,
  },
};

export const Error: Story = {
  args: {
    kind: 'error',
    title: 'We can’t load your orders',
    description: 'Check your connection, then try again.',
    action: (
      <>
        <Button>Try again</Button>
        <Button kind="tertiary">Contact support</Button>
      </>
    ),
  },
};

export const Small: Story = {
  args: { size: 'small', level: 3, action: <Button kind="secondary" size="small">Upload a file</Button> },
  render: (args) => (
    <Card>
      <EmptyState {...args} />
    </Card>
  ),
};

export const WithIllustration: Story = { args: { illustration: <BadgePlaceholder /> } };

export const SmallWithIllustration: Story = { args: { size: 'small', illustration: <BadgePlaceholder /> } };

export const Loading: Story = { args: { isLoading: true, illustration: <BadgePlaceholder /> } };
