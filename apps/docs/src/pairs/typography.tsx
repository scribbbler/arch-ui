import React from 'react';
import { Display } from '../../../../packages/components/src/Display';
import { Heading } from '../../../../packages/components/src/Heading';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tag } from '../../../../packages/components/src/Tag';
import type { Pair, PairGroups } from '../components/Pairs';
import '../samples/typography.css';

/* ─── Size ───────────────────────────────────────────────────────────────────── */

const Course = (): React.ReactElement => (
  <Stack gap="spacing-component-small">
    <Heading level={4} size="small">
      First aid course
    </Heading>
    <Paragraph size="small">Learn what to do until help comes.</Paragraph>
    <Label>When</Label>
    <Paragraph size="small">May 2, 9 AM to 1 PM</Paragraph>
    <Label>Where</Label>
    <Paragraph size="small">Town hall, room 3</Paragraph>
  </Stack>
);

const CourseInManySizes = (): React.ReactElement => (
  <Stack gap="spacing-component-small">
    <Heading level={4} size="xsmall">
      First aid course
    </Heading>
    <Paragraph size="large">Learn what to do until help comes.</Paragraph>
    <Display size="xsmall">When</Display>
    <Paragraph size="xsmall">May 2, 9 AM to 1 PM</Paragraph>
    <Heading level={4} size="medium">
      Where
    </Heading>
    <Paragraph>Town hall, room 3</Paragraph>
  </Stack>
);

const showArrival = (size: 'medium' | 'xsmall') => () => (
  <Stack gap="spacing-component-small">
    <Label size="large">How to get in</Label>
    <Paragraph size={size}>Ring twice at the green door. The key is in the box on the left.</Paragraph>
    <Paragraph size="xsmall" color="color-text-subtle">
      Changed on May 2
    </Paragraph>
  </Stack>
);

/* ─── Headings ───────────────────────────────────────────────────────────────── */

const showOutline = (second: string) => () => (
  <Stack gap="spacing-component-large">
    <Inline justify="space-between" align="center">
      <Heading level={4} size="small">
        Your account
      </Heading>
      <Tag>Level 1</Tag>
    </Inline>
    {['Password', 'Payment'].map((name) => (
      <Inline key={name} justify="space-between" align="center">
        <Label size="large">{name}</Label>
        <Tag>{second}</Tag>
      </Inline>
    ))}
  </Stack>
);

const showGuide = (above: string, below: string) => () => (
  <Stack gap={above}>
    <Paragraph size="small">Bring a coat. It gets cold on the boat, also in summer.</Paragraph>
    <Stack gap={below}>
      <Heading level={4} size="xsmall">
        The way back
      </Heading>
      <Paragraph size="small">The last boat leaves at 6 PM. After that, there is a bus.</Paragraph>
    </Stack>
  </Stack>
);

/* ─── Reading ────────────────────────────────────────────────────────────────── */

const STORY =
  'The market moves to the station in June. There is more room, and people who come by train don’t have to walk far. ' +
  'It opens at 8 AM and closes at 2 PM. On the first day, there is music and free coffee.';

/** Long lines go on past the edge, as they would on a wide screen. */
const showStory = (hasLongLines: boolean) => () => (
  <div className={hasLongLines ? 'docs-typography-edge' : undefined}>
    <div className={hasLongLines ? 'docs-typography-long' : undefined}>
      <Stack gap="spacing-component-small">
        <Label size="large">The market moves</Label>
        <Paragraph>{STORY}</Paragraph>
      </Stack>
    </div>
  </div>
);

const showSign = (title: string, text: string) => () => (
  <Stack gap="spacing-component-xsmall">
    <Label size="large">{title}</Label>
    <Paragraph>{text}</Paragraph>
  </Stack>
);

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Size: [
    {
      isFull: true,
      do: { show: () => <Course />, reason: 'One title, two small titles and the text. Three sizes are enough.' },
      dont: { show: () => <CourseInManySizes />, reason: 'Six lines in six sizes. Everything shouts, and nothing leads.' },
    },
    {
      isFull: true,
      do: { show: showArrival('medium'), reason: 'What people need is easy to read. Only the date is in XSmall.' },
      dont: { show: showArrival('xsmall'), reason: 'The way in is as small as the date. People stand at the door and squint.' },
    },
  ],
  'Heading order': [
    {
      isFull: true,
      isStill: true,
      do: { show: showOutline('Level 2'), reason: 'Small titles, but still the next level. Size and level are two separate choices.' },
      dont: { show: showOutline('Level 4'), reason: 'Two levels are skipped to get a smaller title. People who listen think that something is missing.' },
      hasBox: true,
    },
    {
      isFull: true,
      do: {
        show: showGuide('spacing-layout-content-gap', 'spacing-component-xsmall'),
        reason: 'More space above the title than below it, so it belongs to its text.',
      },
      dont: {
        show: showGuide('spacing-component-large', 'spacing-component-large'),
        reason: 'The title floats in the middle. Which text is it for?',
      },
    },
  ],
  'Easy reading': [
    {
      isFull: true,
      do: { show: showStory(false), reason: 'Short lines, never more than about 80 letters. The eye finds the next one easily.' },
      dont: { show: showStory(true), reason: 'Lines run across the whole screen, and people read the same one twice.' },
    },
    {
      isFull: true,
      do: { show: showSign('Lost and found', 'Ask at the desk on the first floor.'), reason: 'Every word has its own shape, so people read it at a glance.' },
      dont: { show: showSign('LOST AND FOUND', 'ASK AT THE DESK ON THE FIRST FLOOR.'), reason: 'In all capitals, every word is a block. It takes longer to read.' },
    },
  ],
};
