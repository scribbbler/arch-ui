import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { CircleIcon } from '@superuikit/icons/CircleIcon';
import { Rating } from '@superuikit/components';

function RatingDemo(props: React.ComponentProps<typeof Rating>) {
  const [value, setValue] = useState(props.value ?? 0);
  return <Rating {...props} value={value} onChange={setValue} />;
}

const meta = {
  title: 'Input and Selection/Rating',
  component: Rating,
  render: (args) => <RatingDemo {...args} />,
  argTypes: {
    value: { control: { type: 'number', min: 0, max: 10, step: 0.5 } },
    count: { control: { type: 'number', min: 1, max: 10 } },
    readOnly: { control: 'boolean' },
    size: { control: 'select', options: ['small', 'medium', 'large'] },
  },
} satisfies Meta<typeof Rating>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    value: 3,
    'aria-label': 'Product rating',
  },
};

export const ReadOnly: Story = {
  args: {
    value: 3.5,
    readOnly: true,
    'aria-label': 'Average rating',
  },
};

export const SmallSize: Story = {
  args: {
    value: 4,
    size: 'small',
    'aria-label': 'Rating',
  },
};

export const CustomCount: Story = {
  args: {
    value: 7,
    count: 10,
    'aria-label': 'Score',
  },
};

export const Faces: Story = { render: () => <RatingDemo aria-label="How was the delivery?" icon="face" size="large" value={4} /> };

export const Hearts: Story = { render: () => <RatingDemo aria-label="How much do you like it?" icon="heart" value={3} /> };

export const OwnIcon: Story = {
  render: () => (
    <RatingDemo aria-label="Difficulty" count={4} value={2} icon={{ empty: <CircleIcon />, filled: <CircleIcon filled /> }} />
  ),
};

export const Compact: Story = {
  render: () => (
    <>
      <div><Rating isCompact value={4.7} reviewCount={1284} /></div>
      <div><Rating isCompact value={4} size="small" /></div>
      <div><Rating isCompact icon="face" value={5} reviewCount={12} size="large" /></div>
      <div><Rating isCompact /></div>
    </>
  ),
};

export const KeepsItsOwnValue: Story = {
  args: { defaultValue: 3, 'aria-label': 'Rate the delivery' },
};
