import type { Meta, StoryObj } from '@storybook/react';
import { ProgressBar } from '@superuikit/components';
import { photo } from './photo';

const meta = {
  title: 'Indicators and Status/ProgressBar',
  component: ProgressBar,
  args: {
    label: 'Progress',
  },
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ZeroPercent: Story = {
  args: { value: 0, label: 'Upload progress' },
};

export const TwentyFivePercent: Story = {
  args: { value: 25, label: 'Upload progress' },
};

export const FiftyPercent: Story = {
  args: { value: 50, label: 'Upload progress' },
};

export const SeventyFivePercent: Story = {
  args: { value: 75, label: 'Upload progress' },
};

export const Complete: Story = {
  args: { value: 100, label: 'Upload progress' },
};

export const Indeterminate: Story = {
  args: { indeterminate: true, label: 'Loading data' },
};

export const SizeSmall: Story = {
  args: { value: 60, size: 'small', label: 'Small progress' },
};

export const SizeMedium: Story = {
  args: { value: 60, size: 'medium', label: 'Medium progress' },
};

export const Accessibility: Story = {
  name: 'Accessibility',
  args: { value: 40, label: 'File upload progress' },
  parameters: {
    docs: {
      description: {
        story: 'Uses role="progressbar" with aria-valuemin=0, aria-valuemax=100, and aria-valuenow set to the current value. In indeterminate mode, aria-valuenow is omitted. Always provide a label for the accessible name via the label prop.',
      },
    },
  },
};

/* ─── Steps, states and photos ───────────────────────────────────────────────── */

const column = { display: 'grid', gap: '24px' } as const;

export const SizeLarge: Story = { args: { value: 60, size: 'large', label: 'Large progress' } };

export const Steps: Story = {
  render: () => (
    <div style={column}>
      <ProgressBar label="Your profile" steps={4} max={4} value={2} showLabel />
      <ProgressBar label="Photos uploaded" steps={5} max={20} value={14} size="large" showLabel />
    </div>
  ),
};

export const OwnStartAndEnd: Story = {
  render: () => (
    <ProgressBar
      label="Oven temperature"
      min={20}
      max={220}
      value={160}
      showLabel
      labels={{ value: (_percent, value) => `${value} of 220 degrees` }}
    />
  ),
};

export const States: Story = {
  render: () => (
    <div style={column}>
      <ProgressBar label="Photos" value={40} showLabel />
      <ProgressBar label="Photos" value={40} status="paused" showLabel />
      <ProgressBar label="Photos" value={100} showLabel />
      <ProgressBar label="Photos" value={40} status="failed" errorMessage="The connection was lost. Try again." />
      <ProgressBar label="Photos" indeterminate status="failed" errorMessage="The connection was lost. Try again." />
    </div>
  ),
};

export const OnAPhoto: Story = {
  render: () => (
    <div style={{ padding: '96px 24px 24px', background: `url("${photo}") center / cover` }}>
      <ProgressBar label="Uploading the photo" value={40} hasBackground />
    </div>
  ),
};

export const WarningAndOwnColor: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-component-large)' }}>
      <ProgressBar label="Storage used" value={92} tone="warning" showLabel />
      <ProgressBar label="Purple progress" value={40} accent="purple" />
      <ProgressBar label="Teal progress" value={40} accent="teal" />
    </div>
  ),
};
