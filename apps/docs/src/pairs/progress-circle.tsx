import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { ProgressBar } from '../../../../packages/components/src/ProgressBar';
import { Countdown, ProgressCircle } from '../../../../packages/components/src/ProgressCircle';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';

const SIX_FILES = [90, 20, 65, 10, 45, 30];

const FILES = [
  { name: 'Contract', value: 85 },
  { name: 'Floor plan', value: 70 },
  { name: 'Photos', value: 25 },
  { name: 'Invoice', value: 60 },
];

const showFiles = (sign: (file: (typeof FILES)[number]) => React.ReactNode) =>
  function Files() {
    return (
      <Stack gap="spacing-component-large">
        {FILES.map((file) => (
          <Stack key={file.name} gap="spacing-component-small">
            <Label size="small">{file.name}</Label>
            {sign(file)}
          </Stack>
        ))}
      </Stack>
    );
  };

const showClock = (label: string, note: string) =>
  function Clock() {
    return (
      <Stack gap="spacing-component-medium" align="center">
        <Countdown label={label} size="large" showLabel duration={600} timeLeft={300} isAnnounced={false} labels={{ time: () => '5:00' }} />
        <Paragraph size="small" color="color-text-subtle">
          {note}
        </Paragraph>
      </Stack>
    );
  };

const failed = <ProgressCircle label="Uploading the video" value={40} status="failed" isAnnounced={false} />;

const showLabel = (label: string) => () => <ProgressCircle label={label} value={40} showValue showLabel isAnnounced={false} />;

export default [
  {
    do: {
      show: () => <ProgressCircle label="Uploading 6 files" size="large" value={43} showValue showLabel isAnnounced={false} />,
      reason: 'One number says how far all six files are.',
    },
    dont: {
      show: () => (
        <Inline gap="spacing-component-medium">
          {SIX_FILES.map((value, index) => (
            <ProgressCircle key={value} label={`Uploading file ${index + 1}`} value={value} showValue isAnnounced={false} />
          ))}
        </Inline>
      ),
      reason: 'Nobody can say how far all of them are together.',
    },
  },
  {
    isFull: true,
    do: {
      show: showFiles(({ name, value }) => <ProgressBar label={name} value={value} size="large" />),
      reason: 'Bars line up, so people see at once which file is last.',
    },
    dont: {
      show: showFiles(({ name, value }) => (
        <Inline>
          <ProgressCircle label={name} value={value} isAnnounced={false} />
        </Inline>
      )),
      reason: 'It takes a close look to see which ring is fuller.',
    },
  },
  {
    do: {
      show: showClock('We hold your seats', 'Then other people can buy them.'),
      reason: 'The limit is real, so people need to know about it.',
    },
    dont: {
      show: showClock('Offer ends', 'Then the clock starts again.'),
      reason: 'It only makes people nervous. Once they notice, they don’t trust you.',
    },
  },
  {
    do: {
      show: () => (
        <Stack gap="spacing-component-medium" align="center">
          {failed}
          <Paragraph size="small">The video is too long. Cut it to 10 minutes.</Paragraph>
          <Button size="small" kind="secondary">
            Choose another video
          </Button>
        </Stack>
      ),
      reason: 'People read what went wrong, and can go on.',
    },
    dont: { show: () => failed, reason: 'A red ring only says no.' },
    hasBox: true,
  },
] satisfies Pair[];

export const content: PairGroups = {
  Labels: [
    {
      do: { show: showLabel('Saving video'), reason: 'Two words fit under the ring.' },
      dont: {
        show: showLabel('We are now saving your video to your phone'),
        reason: 'A sentence is wider than the ring, and people don’t read it.',
      },
    },
  ],
};
