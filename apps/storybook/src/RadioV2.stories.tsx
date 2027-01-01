import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { RadioGroup, RadioV2, Stack } from '@superuikit/components';

const meta = {
  title: 'Input and Selection/RadioV2',
  component: RadioV2,
  argTypes: {
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
    error: { control: 'boolean' },
    label: { control: 'text' },
    description: { control: 'text' },
    name: { control: 'text' },
    value: { control: 'text' },
  },
} satisfies Meta<typeof RadioV2>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Every week',
    name: 'options',
    value: 'a',
  },
};

export const WithDescription: Story = {
  args: {
    label: 'Every week',
    description: 'We send it on Monday morning.',
    name: 'options',
    value: 'a',
  },
};

export const Checked: Story = {
  args: {
    label: 'Every week',
    checked: true,
    name: 'options',
    value: 'a',
  },
};

export const DefaultChecked: Story = {
  args: { label: 'Every day' },
  render: () => (
    <Stack role="radiogroup" aria-label="Email" gap="spacing-component-medium">
      <RadioV2 name="email" value="daily" label="Every day" defaultChecked />
      <RadioV2 name="email" value="weekly" label="Every week" />
    </Stack>
  ),
};

export const InRadioGroup: Story = {
  args: { label: 'Free' },
  render: () => {
    const [plan, setPlan] = useState('free');
    return (
      <RadioGroup legend="Plan" name="plan" value={plan} onChange={setPlan}>
        <RadioV2 value="free" label="Free" description="For trying things out" />
        <RadioV2 value="pro" label="Pro" description="For small teams" />
        <RadioV2 value="enterprise" label="Enterprise" description="Coming soon" disabled />
      </RadioGroup>
    );
  },
};

export const Disabled: Story = {
  args: {
    label: 'Every week',
    disabled: true,
    name: 'options',
    value: 'a',
  },
};

export const Error: Story = {
  args: {
    label: 'Every week',
    error: true,
    name: 'options',
    value: 'a',
  },
};

export const LabelOnTop: Story = {
  args: { value: 'email', name: 'top', labelPlacement: 'top', label: 'Email', description: 'We reply in a day' },
};

/** Rows without a group and without space. A press on a row always picks that row. */
export const WithoutSpace: Story = {
  args: { value: 'email' },
  render: () => (
    <Stack role="radiogroup" aria-label="Contact">
      <RadioV2 name="contact" value="email" label="Email" />
      <RadioV2 name="contact" value="phone" label="Phone" />
      <RadioV2 name="contact" value="post" label="Post" />
    </Stack>
  ),
};
