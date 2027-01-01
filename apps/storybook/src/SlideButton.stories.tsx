import type { Meta, StoryObj } from '@storybook/react';
import { SlideButton } from '@superuikit/components';

const save = (works: boolean) => () =>
  new Promise<void>((resolve, reject) => setTimeout(works ? resolve : reject, 1500));

const meta = {
  title: 'Buttons/SlideButton',
  component: SlideButton,
  args: { children: 'Slide to order' },
} satisfies Meta<typeof SlideButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { onConfirm: save(true) } };
export const FailsFirst: Story = { args: { onConfirm: save(false) } };
export const Danger: Story = { args: { kind: 'danger', children: 'Slide to stop the export' } };
export const Large: Story = { args: { size: 'large' } };
export const Easy: Story = { args: { effort: 'easy' } };
export const Loading: Story = { args: { status: 'loading' } };
export const Done: Story = { args: { status: 'done' } };
export const Failed: Story = { args: { status: 'failed' } };
export const Disabled: Story = { args: { disabled: true } };
export const LongLabel: Story = {
  args: { children: 'Slide to confirm the delivery of your order on Thursday the twelfth' },
};
