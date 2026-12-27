import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Toggle, FormControl, Stack } from '@superuikit/components';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';

const meta = {
  title: 'Input and Selection/Toggle',
  component: Toggle,
  argTypes: {
    size: { control: 'select', options: ['small', 'medium'] },
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: {
    children: 'Enable notifications',
    size: 'medium',
    /* Without it, React warns about the stories that set `checked`. */
    onChange: () => {},
  },
} satisfies Meta<typeof Toggle>;

export default meta;
type Story = StoryObj<typeof meta>;

/* ─── Sizes ──────────────────────────────────────────────────────────────────── */

export const SizeSmall: Story = {
  args: { size: 'small', children: 'Small toggle' },
};

export const SizeMedium: Story = {
  args: { size: 'medium', children: 'Medium toggle' },
};

/* ─── States ─────────────────────────────────────────────────────────────────── */

export const Unchecked: Story = {
  args: { checked: false },
};

export const Checked: Story = {
  args: { checked: true },
};

export const Disabled: Story = {
  decorators: [
    (Story) => (
      <FormControl id="toggle-disabled" disabled>
        <Story />
      </FormControl>
    ),
  ],
  args: { disabled: true, children: 'Disabled toggle' },
};

export const DisabledChecked: Story = {
  decorators: [
    (Story) => (
      <FormControl id="toggle-disabled-checked" disabled>
        <Story />
      </FormControl>
    ),
  ],
  args: { disabled: true, checked: true, children: 'Disabled on' },
};

/* ─── Without Label ──────────────────────────────────────────────────────────── */

export const WithoutLabel: Story = {
  args: { children: undefined, 'aria-label': 'Dark mode' },
};

/* ─── Accessibility ──────────────────────────────────────────────────────────── */

export const Accessibility: Story = {
  args: { children: 'Focus me with Tab' },
  parameters: {
    docs: {
      description: {
        story:
          'Keyboard: `Space` to toggle on/off, `Tab`/`Shift+Tab` to move focus. ' +
          'Renders `<input type="checkbox" role="switch">` so assistive technology announces on/off state via `aria-checked`. ' +
          'Thumb position (not colour alone) communicates state. ' +
          '`prefers-reduced-motion` is respected. ' +
          'Focus indicator is a 2px outline on the track using `var(--color-border-focus)`.',
      },
    },
  },
};

/* ─── Label placement and icons ──────────────────────────────────────────────── */

export const LabelFirst: Story = { args: { labelPlacement: 'start', fullWidth: true, children: 'Reminders' } };

export const WithIcons: Story = {
  args: { onIcon: <CheckIcon />, offIcon: <CloseIcon />, defaultChecked: true, children: 'Notifications' },
};

/** Rows without a group and without space. A press on a row always picks that row. */
export const WithoutSpace: Story = {
  render: () => (
    <Stack>
      <Toggle size="xsmall">Email</Toggle>
      <Toggle size="xsmall">Phone</Toggle>
      <Toggle size="xsmall">Post</Toggle>
    </Stack>
  ),
};
