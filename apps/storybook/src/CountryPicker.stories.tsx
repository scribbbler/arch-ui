import type { Meta, StoryObj } from '@storybook/react';
import { CountryPicker } from '@superuikit/components';

const meta = {
  title: 'Input and Selection/CountryPicker',
  component: CountryPicker,
  args: { 'aria-label': 'Country' },
  argTypes: { size: { control: 'select', options: ['mini', 'compact', 'default', 'large'] } },
} satisfies Meta<typeof CountryPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithAValue: Story = { args: { defaultValue: 'SE' } };
export const SomeCountries: Story = { args: { countries: ['DK', 'FI', 'IS', 'NO', 'SE'] } };
export const InFrench: Story = { args: { locale: 'fr', placeholder: 'Choisir un pays', defaultValue: 'DE' } };
export const SheetOnAPhone: Story = { args: { phoneLayout: 'sheet' } };
