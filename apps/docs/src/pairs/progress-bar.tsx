import React from 'react';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { ProgressBar, type ProgressBarProps } from '../../../../packages/components/src/ProgressBar';
import { ProgressCircle } from '../../../../packages/components/src/ProgressCircle';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';

/** A bar with its name above it, and maybe a line below. */
const bar = (label: string, props: ProgressBarProps, note?: string) => (
  <Stack gap="spacing-component-small">
    <Label>{label}</Label>
    <ProgressBar label={label} {...props} />
    {note && (
      <Paragraph size="small" color="color-text-subtle">
        {note}
      </Paragraph>
    )}
  </Stack>
);

const show = (...args: Parameters<typeof bar>) => () => bar(...args);

/** Two moments or two pages under each other, each with its name. */
const showTwo = (...items: { name: string; sample: React.ReactNode }[]) =>
  function Two() {
    return (
      <Stack gap="spacing-component-xlarge">
        {items.map(({ name, sample }) => (
          <Stack key={name} gap="spacing-component-small">
            <Paragraph size="small" color="color-text-subtle">
              {name}
            </Paragraph>
            {sample}
          </Stack>
        ))}
      </Stack>
    );
  };

export default [
  {
    isFull: true,
    do: {
      show: show('Uploading photos', { value: 25 }, '3 of 12 photos'),
      reason: 'People see how much is done, and how much is left.',
    },
    dont: {
      show: show('Uploading photos', { indeterminate: true }),
      reason: 'The app knows the number, and keeps it to itself.',
    },
  },
  {
    isFull: true,
    do: {
      show: show('Your answers', { max: 20, value: 7 }, 'Question 7 of 20'),
      reason: 'One line shows a third, and the words give the number.',
    },
    dont: {
      show: show('Your answers', { max: 20, value: 7, steps: 20 }, 'Question 7 of 20'),
      reason: 'Nobody counts twenty tiny pieces.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: showTwo(
        { name: 'On the page of an album', sample: bar('Uploading photos', { value: 40 }) },
        { name: 'On the home page', sample: bar('Uploading photos', { value: 40 }) },
      ),
      reason: 'It’s the same upload, so it looks the same.',
    },
    dont: {
      show: showTwo(
        { name: 'On the page of an album', sample: bar('Uploading photos', { value: 40 }) },
        { name: 'On the home page', sample: <ProgressCircle label="Uploading photos" value={40} showLabel /> },
      ),
      reason: 'It looks like a second upload.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: showTwo(
        { name: 'At the start', sample: bar('Getting your music ready', { indeterminate: true }) },
        { name: 'Ten seconds later', sample: bar('Copying your music', { max: 40, value: 2 }, '2 of 40 songs') },
      ),
      reason: 'It only gives a number when there is one.',
    },
    dont: {
      show: showTwo(
        { name: 'At the start', sample: bar('Copying your music', { value: 50 }, '50%') },
        { name: 'Ten seconds later', sample: bar('Copying your music', { value: 50 }, '50%') },
      ),
      reason: 'The number is made up. When it doesn’t move, people stop trusting it.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: showTwo(
        { name: 'After one minute', sample: bar('Uploading photos', { value: 90 }) },
        { name: 'After two minutes', sample: bar('Almost done, checking the photos', { value: 96 }) },
      ),
      reason: 'It gets slower, but it still moves, and the words say why.',
    },
    dont: {
      show: showTwo(
        { name: 'After one minute', sample: bar('Uploading photos', { value: 99 }) },
        { name: 'After two minutes', sample: bar('Uploading photos', { value: 99 }) },
      ),
      reason: 'It stands still at the end. People think that it’s broken.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Labels: [
    {
      isFull: true,
      do: { show: show('Uploading photos', { value: 40 }), reason: 'People know what they are waiting for.' },
      dont: { show: show('Loading', { value: 40 }), reason: 'It could be anything.' },
    },
  ],
  Numbers: [
    {
      isFull: true,
      do: {
        show: show('Spanish for travelers', { max: 5, value: 2 }, 'Lesson 2 of 5'),
        reason: 'It’s read aloud the way people say it.',
      },
      dont: {
        show: show('Spanish for travelers', { max: 5, value: 2 }, 'Lesson 2/5'),
        reason: 'A slash can be read as “two fifths”, or not at all.',
      },
    },
    {
      isFull: true,
      do: {
        show: show('A new bike', { max: 150, value: 45 }, '$45 of $150 saved'),
        reason: 'People see what they have, and what is still missing.',
      },
      dont: {
        show: show('A new bike', { max: 150, value: 45 }, '30%'),
        reason: 'It says nothing about the money.',
      },
    },
  ],
  'Long waits': [
    {
      isFull: true,
      do: {
        show: show('Preparing your yearly report', { value: 60 }, 'About 2 minutes left'),
        reason: 'There is time to get a coffee.',
      },
      dont: {
        show: show('Preparing your yearly report', { value: 60 }, 'Please wait'),
        reason: 'People don’t know if it takes seconds or an hour.',
      },
    },
    {
      isFull: true,
      do: {
        show: show('Exporting your video', { value: 80 }, 'This takes longer than usual. You can close this page.'),
        reason: 'The new words show that it still works.',
      },
      dont: {
        show: show('Exporting your video', { value: 80 }, 'Just a moment'),
        reason: 'After two minutes, nobody believes it anymore.',
      },
    },
  ],
};
