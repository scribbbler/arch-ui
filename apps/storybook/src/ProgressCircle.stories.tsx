import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Button, Countdown, Inline, ProgressCircle, ProgressPill } from '@superuikit/components';
import { LocalFireDepartmentIcon } from '@superuikit/icons/LocalFireDepartmentIcon';

const meta = {
  title: 'Indicators and Status/ProgressCircle',
  component: ProgressCircle,
  args: { label: 'Uploading photos', value: 40 },
} satisfies Meta<typeof ProgressCircle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithValue: Story = { args: { showValue: true } };
export const WithLabel: Story = { args: { showValue: true, showLabel: true, size: 'large' } };
export const Small: Story = { args: { size: 'small' } };
export const Large: Story = { args: { size: 'large', showValue: true } };
export const Empty: Story = { args: { value: 0 } };
export const Done: Story = { args: { value: 100 } };
export const Failed: Story = { args: { status: 'failed' } };
export const Paused: Story = { args: { status: 'paused', size: 'large', showValue: true } };
export const UnknownLength: Story = { args: { indeterminate: true } };
export const OwnIcon: Story = {
  args: { label: 'Heating the kiln', size: 'large', showLabel: true, children: <LocalFireDepartmentIcon /> },
};
export const OnAPhoto: Story = { args: { hasBackground: true, showValue: true } };

export const Pill: Story = {
  render: () => (
    <Inline gap="spacing-component-lg" wrap>
      <ProgressPill label="Uploading" value={35} showValue size="small" />
      <ProgressPill label="Uploading" value={55} showValue />
      <ProgressPill label="Uploading" value={70} showValue size="large" />
    </Inline>
  ),
};

export const PillStates: Story = {
  render: () => (
    <Inline gap="spacing-component-lg" wrap>
      <ProgressPill label="Uploaded" value={100} />
      <ProgressPill label="Upload" value={50} showValue status="failed" />
      <ProgressPill label="Upload" value={50} showValue status="paused" />
    </Inline>
  ),
};

const HoldWheel = () => {
  const [timeLeft, setTimeLeft] = useState(75);
  const [isPaused, setIsPaused] = useState(true);
  return (
    <Inline gap="spacing-component-lg" wrap>
      <Countdown
        label="We hold your wheel"
        size="large"
        duration={120}
        timeLeft={timeLeft}
        onTimeLeftChange={setTimeLeft}
        isPaused={isPaused}
      />
      <Button kind="secondary" size="compact" onClick={() => setTimeLeft((seconds) => seconds + 60)}>
        I need more time
      </Button>
      <Button kind="tertiary" size="compact" onClick={() => setIsPaused((on) => !on)}>
        {isPaused ? 'Start' : 'Pause'}
      </Button>
    </Inline>
  );
};

/** Starts paused, so that pictures of this story don't change. */
export const TimeLeft: Story = { render: () => <HoldWheel /> };

export const TimeLeftPill: Story = {
  render: () => <Countdown label="Wheel held" shape="pill" duration={120} defaultTimeLeft={65} isPaused />,
};

export const WarningAndOwnColor: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-component-lg)' }}>
      <ProgressCircle label="Kiln almost full" tone="warning" value={92} showValue />
      <ProgressPill label="Kiln almost full" tone="warning" value={92} showValue />
      <ProgressCircle label="Purple progress" accent="purple" value={40} showValue />
      <ProgressPill label="Purple progress" accent="purple" value={40} showValue />
    </div>
  ),
};
