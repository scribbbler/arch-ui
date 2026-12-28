import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Radio, RadioGroup, Stack } from '@superuikit/components';

const meta = {
  title: 'Input and Selection/Radio',
  component: Radio,
} satisfies Meta<typeof Radio>;

export default meta;
type Story = StoryObj<typeof meta>;

const inGroup: Story['decorators'] = [
  (Story) => (
    <RadioGroup legend="Delivery" name="demo" value="a" onChange={() => {}}>
      <Story />
    </RadioGroup>
  ),
];

export const Default: Story = {
  decorators: inGroup,
  args: { value: 'a', children: 'Standard, 3 to 5 days' },
};

export const Selected: Story = {
  decorators: inGroup,
  args: { value: 'a', children: 'Standard, 3 to 5 days' },
};

export const Disabled: Story = {
  decorators: inGroup,
  args: { value: 'b', disabled: true, children: 'Pick up, not in this city' },
};

/* ─── Without a RadioGroup ───────────────────────────────────────────────────── */

export const ControlledOnItsOwn: Story = {
  args: { value: 'standard' },
  render: () => {
    const [delivery, setDelivery] = useState('standard');
    return (
      <Stack role="radiogroup" aria-label="Delivery" gap="spacing-component-medium">
        <Radio name="delivery" value="standard" checked={delivery === 'standard'} onChange={() => setDelivery('standard')}>
          Standard
        </Radio>
        <Radio name="delivery" value="express" checked={delivery === 'express'} onChange={() => setDelivery('express')}>
          Express
        </Radio>
      </Stack>
    );
  },
};

export const DefaultChecked: Story = {
  args: { value: 'daily' },
  render: () => (
    <Stack role="radiogroup" aria-label="Email" gap="spacing-component-medium">
      <Radio name="email" value="daily" defaultChecked>Every day</Radio>
      <Radio name="email" value="weekly">Every week</Radio>
    </Stack>
  ),
};

export const Accessibility: Story = {
  decorators: inGroup,
  args: { value: 'a', children: 'Focus me with Tab, navigate with arrows' },
  parameters: {
    docs: {
      description: {
        story:
          'Keyboard: `Arrow Up/Down/Left/Right` to move selection within the group. ' +
          'Only the selected (or first) radio is in the tab order. ' +
          'A real `<input type="radio">` is rendered for native screen reader support. ' +
          'Focus indicator appears via `:focus-visible` using `var(--color-border-focus)`.',
      },
    },
  },
};

export const LabelOnTop: Story = {
  args: { value: 'email', name: 'start', labelPlacement: 'top', children: 'Email' },
};

/** Rows without a group and without space. A press on a row always picks that row. */
export const WithoutSpace: Story = {
  args: { value: 'email' },
  render: () => (
    <Stack role="radiogroup" aria-label="Contact">
      <Radio name="contact" value="email">Email</Radio>
      <Radio name="contact" value="phone">Phone</Radio>
      <Radio name="contact" value="post">Post</Radio>
    </Stack>
  ),
};
