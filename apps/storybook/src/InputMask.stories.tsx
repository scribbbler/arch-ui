import type { Meta, StoryObj } from '@storybook/react';
import { FormControl, FormHelperText, FormLabel, Input, useInputMask } from '@superuikit/components';

interface MaskedProps {
  label: string;
  mask: string;
  help: string;
}

function Masked({ label, mask, help }: MaskedProps) {
  const { field } = useInputMask({ mask });
  return (
    <FormControl>
      <FormLabel>{label}</FormLabel>
      <Input {...field} />
      <FormHelperText>{help}</FormHelperText>
    </FormControl>
  );
}

const meta = {
  title: 'Input and Selection/Input Mask',
  component: Masked,
  args: {
    label: 'Date of your first class',
    mask: '00/00/0000',
    help: 'Day, month and year, like 04/09/2027.',
  },
} satisfies Meta<typeof Masked>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Date: Story = {};
export const LettersAndDigits: Story = {
  args: { label: 'Class code', mask: 'aa-0000', help: 'Two letters and four digits, like KS-2041.' },
};
