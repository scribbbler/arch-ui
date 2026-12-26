import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { TimezonePicker } from '@superuikit/components';

function TimezonePickerDemo(props: React.ComponentProps<typeof TimezonePicker>) {
  const [value, setValue] = useState<string | null>(props.value ?? null);
  return <TimezonePicker {...props} value={value} onChange={setValue} />;
}

const meta = {
  title: 'Input and Selection/TimezonePicker',
  component: TimezonePicker,
  render: (args) => <TimezonePickerDemo {...args} />,
  argTypes: {
    disabled: { control: 'boolean' },
    size: { control: 'select', options: ['compact', 'default', 'large'] },
  },
} satisfies Meta<typeof TimezonePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    'aria-label': 'Select timezone',
  },
};

export const WithValue: Story = {
  args: {
    value: 'America/New_York',
    'aria-label': 'Select timezone',
  },
};

/** The offsets are for a day in July, so they include daylight saving. */
export const ForADate: Story = {
  args: {
    value: 'America/New_York',
    date: new Date('2025-07-15T12:00:00Z'),
    'aria-label': 'Select timezone',
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    'aria-label': 'Select timezone',
  },
};

export const French: Story = {
  args: { locale: 'fr', clearable: true, value: 'Europe/Paris', 'aria-label': 'Fuseau horaire' },
};

export const EveryZone: Story = {
  args: { zones: 'all', showShortNames: true, defaultValue: 'Asia/Tokyo', 'aria-label': 'Timezone' },
};

export const YourOwnZones: Story = {
  args: {
    zones: [{ id: 'Europe/Lisbon', label: 'Lisbon studio' }, { id: 'Asia/Tokyo', label: 'Tokyo studio' }],
    defaultValue: 'Europe/Lisbon',
    'aria-label': 'Timezone',
  },
};
