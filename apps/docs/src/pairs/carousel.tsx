import React from 'react';
import { Carousel } from '../../../../packages/components/src/Carousel';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { ProgressBar } from '../../../../packages/components/src/ProgressBar';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import { EventCard, Events, LakePhotos } from '../samples/carousel';

type Entry = [name: string, time: string];

const COURSE: Entry[] = [
  ['Four evenings', 'Learn to draw hands and faces'],
  ['A small group', 'Eight people at most'],
  ['Any level', 'You can start from zero'],
  ['A bright room', 'On the top floor of the library'],
];

const Course = ({ price, last }: { price: string; last: Entry }) => (
  <Stack gap="spacing-component-medium">
    <Paragraph>{price}</Paragraph>
    <Carousel label="About the drawing course">
      {[...COURSE, last].map(([name, time]) => (
        <EventCard key={name} name={name} time={time} />
      ))}
    </Carousel>
  </Stack>
);

const showEvents = (events: Entry[]) =>
  function EventsInOrder() {
    return (
      <Carousel label="Events, the next one first" header={<strong>Events this week</strong>}>
        {events.map(([name, time]) => (
          <EventCard key={name} name={name} time={time} />
        ))}
      </Carousel>
    );
  };

const PLANS: Entry[] = [
  ['Monthly', '$9 a month'],
  ['Yearly', '$90 a year'],
  ['Family', '$14 a month'],
];

const plans = PLANS.map(([name, price]) => <EventCard key={name} name={name} time={price} />);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: { show: () => <Events count={4} label="A row that peeks in" />, reason: 'A bit of the next card shows, so people know there is more.' },
    dont: {
      show: () => <Events count={4} className="docs-carousel-cut" />,
      reason: 'The card ends right at the edge, and few people think of swiping.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => <Course price="Drawing course, $95 with paper and pencils" last={['Bring nothing', 'We have what you need']} />,
      reason: 'The whole price is above the row, where everyone sees it.',
    },
    dont: {
      show: () => <Course price="Drawing course, $80" last={['Paper and pencils', '$15 more']} />,
      reason: 'The extra cost is on card five, and many people never get there.',
    },
  },
  {
    isFull: true,
    do: {
      show: showEvents([
        ['Concert in the park', 'Tonight, 8 PM'],
        ['Book club', 'Wednesday, 6 PM'],
        ['City walk', 'Saturday, 10 AM'],
      ]),
      reason: 'The event of tonight comes first.',
    },
    dont: {
      show: showEvents([
        ['City walk', 'Saturday, 10 AM'],
        ['Book club', 'Wednesday, 6 PM'],
        ['Concert in the park', 'Tonight, 8 PM'],
      ]),
      reason: 'Tonight is at the end, and people find it too late.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: { show: () => <Events count={4} label="A row that waits" />, reason: 'The row waits, and people read at their own speed.' },
    dont: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <Events count={4} />
          <ProgressBar value={70} aria-label="Time until the next card" />
          <Paragraph size="small">Next card in 2 seconds</Paragraph>
        </Stack>
      ),
      reason: 'It moves on while someone still reads.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => <Stack gap="spacing-component-small">{plans}</Stack>,
      reason: 'People see all three at once, and can compare.',
    },
    dont: {
      show: () => (
        <Carousel label="Plans" itemSize="full">
          {plans}
        </Carousel>
      ),
      reason: 'One plan at a time, and people have to remember the prices.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'Name of the row': [
    {
      isFull: true,
      do: { show: () => <LakePhotos title="Photos of the lake" />, reason: 'People know what they will see.' },
      dont: { show: () => <LakePhotos title="Featured" />, reason: 'It could be anything.' },
    },
  ],
};
