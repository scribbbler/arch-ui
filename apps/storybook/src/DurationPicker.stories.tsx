import type { Meta, StoryObj } from '@storybook/react';
import { DurationPicker } from '@superuikit/components';

const meta = {
  title: 'Input and Selection/DurationPicker',
  component: DurationPicker,
  args: { 'aria-label': 'Class length', defaultValue: 90 },
  argTypes: { size: { control: 'select', options: ['compact', 'default', 'large'] } },
} satisfies Meta<typeof DurationPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { defaultValue: null } };
export const Clearable: Story = { args: { clearable: true } };
export const WithLimits: Story = { args: { min: 30, max: 480, step: 15 } };
export const DaysAndHours: Story = { args: { units: ['days', 'hours'], defaultValue: 3000 } };
export const InFrench: Story = { args: { locale: 'fr' } };
export const Disabled: Story = { args: { disabled: true } };
export const ReadOnly: Story = { args: { readOnly: true } };
export const Complete: Story = { args: { complete: true } };
