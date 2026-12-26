import type { Meta, StoryObj } from '@storybook/react';
import { Calendar, RangeCalendar } from '@superuikit/components';

const meta = {
  title: 'Input and Selection/Calendar',
  component: Calendar,
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

const march = (day: number) => new Date(2026, 2, day);

export const Default: Story = { args: { 'aria-label': 'Class date', defaultValue: march(12) } };

export const BlockedDays: Story = {
  args: {
    'aria-label': 'Class date',
    defaultValue: march(12),
    minDate: march(4),
    isDateBlocked: (date) => date.getDay() === 0,
  },
};

export const QuickChoices: Story = {
  args: {
    'aria-label': 'Class date',
    quickChoices: [{ label: 'Today', value: () => new Date() }],
  },
};

export const French: Story = { args: { 'aria-label': 'Date du cours', locale: 'fr', defaultValue: march(12) } };

export const Range: Story = {
  render: () => <RangeCalendar aria-label="Studio rental" months={2} defaultValue={{ start: march(24), end: new Date(2026, 3, 8) }} />,
};

export const CompactWithMarks: Story = {
  args: { cellSize: 'compact', getDayMark: (date) => (date.getDay() === 2 ? 'Raku class' : null) },
};

export const StackedMonths: Story = { args: { months: 3, monthLayout: 'stacked' } };
