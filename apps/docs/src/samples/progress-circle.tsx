/* The live examples on the page of Progress circle. No clock runs by itself: one with a fixed
   `timeLeft` stands still, without a pause sign. */
import React, { useState } from 'react';
import { Avatar } from '../../../../packages/components/src/Avatar';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import {
  Countdown,
  ProgressCircle,
  ProgressPill,
  type ProgressCircleProps,
} from '../../../../packages/components/src/ProgressCircle';
import { Stack } from '../../../../packages/components/src/Stack';
import { NamedSamples } from '../components/Samples';

export const Uploading = () => <ProgressCircle label="Uploading photos" size="large" value={40} showValue showLabel />;
export const Circle = () => <ProgressCircle label="Uploading a photo" value={40} />;
export const Pill = () => <ProgressPill label="Uploading" value={40} showValue />;
export const Clock = () => (
  <Countdown label="Time left for your tickets" size="large" duration={120} timeLeft={75} isAnnounced={false} />
);
export const StorageUsed = () => <ProgressCircle label="Storage used" size="large" value={65} showValue showLabel />;
export const OnPhoto = () => <ProgressCircle label="Uploading the photo" value={60} showValue hasBackground />;

export const AlmostFull = () => (
  <>
    <ProgressCircle label="Almost full" size="large" tone="warning" value={92} showValue showLabel />
    <ProgressPill label="Storage almost full" tone="warning" value={92} showValue />
  </>
);

const circle = (props: Partial<ProgressCircleProps>) => (
  <ProgressCircle label="Upload" size="large" value={40} showValue isAnnounced={false} {...props} />
);

export function CircleStates(): React.ReactElement {
  return (
    <NamedSamples
      columns={5}
      items={[
        { name: 'Active', sample: circle({}) },
        { name: 'Unknown length', sample: circle({ indeterminate: true }) },
        { name: 'Paused', sample: circle({ status: 'paused' }) },
        { name: 'Done', sample: circle({ value: 100 }) },
        { name: 'Failed', sample: circle({ status: 'failed' }) },
      ]}
    />
  );
}

export function HoldTickets(): React.ReactElement {
  const [timeLeft, setTimeLeft] = useState(120);
  const [isRunning, setIsRunning] = useState(false);
  return (
    <>
      <Countdown
        label="We hold your tickets"
        size="large"
        showLabel
        duration={120}
        timeLeft={timeLeft}
        onTimeLeftChange={setTimeLeft}
        isPaused={!isRunning}
      />
      <Button kind="secondary" size="small" onClick={() => setTimeLeft((seconds) => seconds + 60)}>
        I need more time
      </Button>
      <Button kind="tertiary" size="small" onClick={() => setIsRunning(!isRunning)}>
        {isRunning ? 'Pause' : 'Start'}
      </Button>
    </>
  );
}

/** A message with a video. The circle takes little space, so the words stay in one line. */
export function VideoMessage({ isNarrow = false }: { isNarrow?: boolean }): React.ReactElement {
  const [value, setValue] = useState(40);
  const isDone = value === 100;
  return (
    <Box
      border={isNarrow ? 'color-border-default' : undefined}
      radius="radius-component-large"
      padding={isNarrow ? 'spacing-component-large' : undefined}
    >
      <Stack gap="spacing-component-large">
        <Inline gap="spacing-component-medium" justify="space-between" wrap={false}>
          <Inline gap="spacing-component-medium" wrap={false}>
            <Avatar name="Ada Reed" />
            <Stack gap="spacing-component-xsmall">
              <Label>Video for Ada Reed</Label>
              <Paragraph size="small" color="color-text-subtle">
                {isDone ? 'Sent' : 'Sending the video'}
              </Paragraph>
            </Stack>
          </Inline>
          <ProgressCircle label="Sending the video" value={value} showValue />
        </Inline>
        <Inline gap="spacing-component-small">
          <Button size="small" kind="secondary" fullWidth={isNarrow} onClick={() => setValue(isDone ? 40 : value + 30)}>
            {isDone ? 'Start again' : 'Show the next moment'}
          </Button>
        </Inline>
      </Stack>
    </Box>
  );
}
