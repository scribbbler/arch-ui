import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { DateRangePicker, Datepicker } from '@superuikit/components';

function DatepickerDemo(props: React.ComponentProps<typeof Datepicker>) {
  const [value, setValue] = useState<Date | null>(props.value ?? null);
  return <Datepicker {...props} value={value} onChange={setValue} />;
}

const meta = {
  title: 'Input and Selection/Datepicker',
  component: Datepicker,
  render: (args) => <DatepickerDemo {...args} />,
  argTypes: {
    disabled: { control: 'boolean' },
    size: { control: 'select', options: ['compact', 'default', 'large'] },
    placeholder: { control: 'text' },
  },
} satisfies Meta<typeof Datepicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    'aria-label': 'Select date',
  },
};

export const WithValue: Story = {
  args: {
    value: new Date(2025, 5, 15),
    'aria-label': 'Select date',
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    'aria-label': 'Select date',
  },
};

export const Compact: Story = {
  args: {
    size: 'compact',
    'aria-label': 'Select date',
  },
};

export const Typing: Story = {
  args: { allowTyping: true, clearable: true, value: new Date(2026, 2, 12), 'aria-label': 'Delivery date' },
};

export const WithTime: Story = {
  args: { allowTyping: true, showTime: true, 'aria-label': 'Meeting' },
};

export const RangeWithTimes: Story = {
  render: () => (
    <DateRangePicker
      aria-label="Team meeting"
      showTime
      clearable
      defaultValue={{ start: new Date(2026, 2, 12, 10), end: new Date(2026, 2, 12, 13) }}
    />
  ),
};

export const ReadOnly: Story = {
  args: { readOnly: true, value: new Date(2026, 2, 12), 'aria-label': 'Delivery date' },
};

export const Range: Story = {
  render: () => <DateRangePicker aria-label="Project dates" clearable />,
};

export const ApplyButton: Story = {
  args: { needsApply: true, defaultValue: new Date(2026, 2, 12), 'aria-label': 'Delivery date' },
};

const project = { start: new Date(2026, 2, 4), end: new Date(2026, 2, 12) };

export const RangeInOneField: Story = {
  render: () => <DateRangePicker aria-label="Project dates" isOneField needsApply cellSize="compact" defaultValue={project} />,
};

export const RangeWithLockedStart: Story = {
  render: () => <DateRangePicker aria-label="Project dates" lockedDate="start" defaultValue={project} />,
};

export const SpinningWheel: Story = {
  args: { appearance: 'wheel', showTime: true, timeStep: 15, defaultValue: new Date(2026, 2, 14, 14), 'aria-label': 'Pick up on' },
};
