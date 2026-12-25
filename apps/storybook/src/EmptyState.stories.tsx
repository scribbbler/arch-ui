import type { Meta, StoryObj } from '@storybook/react';
import { Button, Card, EmptyState } from '@superuikit/components';
import { PaletteIcon } from '@superuikit/icons/PaletteIcon';

const meta = {
  title: 'Indicators and Status/EmptyState',
  component: EmptyState,
  args: {
    title: 'No recipes yet',
    description: 'Save a glaze recipe to find it here.',
    action: <Button>Add a recipe</Button>,
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstUse: Story = {};

export const AllDone: Story = {
  args: {
    kind: 'allDone',
    title: 'Every pot is fired',
    description: 'The next kiln opens on Friday.',
    action: undefined,
  },
};

export const NotFound: Story = {
  args: {
    kind: 'notFound',
    title: 'No glazes match “blux”',
    description: 'Check the spelling, or try a color.',
    action: <Button kind="secondary">Clear search</Button>,
  },
};

export const Error: Story = {
  args: {
    kind: 'error',
    title: 'We can’t load your bookings',
    description: 'Check your connection, then try again.',
    action: (
      <>
        <Button>Try again</Button>
        <Button kind="tertiary">Call the studio</Button>
      </>
    ),
  },
};

export const Small: Story = {
  args: { size: 'small', level: 3, action: <Button kind="secondary" size="compact">Add a recipe</Button> },
  render: (args) => (
    <Card>
      <EmptyState {...args} />
    </Card>
  ),
};

export const OwnIcon: Story = { args: { icon: <PaletteIcon /> } };

export const Loading: Story = { args: { isLoading: true } };
