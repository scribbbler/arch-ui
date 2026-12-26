import type { Meta, StoryObj } from '@storybook/react';
import { SearchField } from '@superuikit/components';

const meta = {
  title: 'Input and Selection/SearchField',
  component: SearchField,
  args: { 'aria-label': 'Search classes' },
  argTypes: { size: { control: 'select', options: ['xs', 'sm', 'md', 'lg'] } },
} satisfies Meta<typeof SearchField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithText: Story = { args: { defaultValue: 'Invoice' } };
export const Loading: Story = { args: { defaultValue: 'Invoice', loading: true } };
export const Small: Story = { args: { size: 'sm' } };
export const Disabled: Story = { args: { disabled: true } };
export const ReadOnly: Story = { args: { readOnly: true, defaultValue: 'Invoice' } };
