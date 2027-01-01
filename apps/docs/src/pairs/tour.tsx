import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import { field, Window } from '../samples/modal';
import { Target, TourDrawing } from '../samples/tour';

const button = (name: string) => <Button kind="secondary">{name}</Button>;

/** A page with its name on top. */
const page = (name: string, ...parts: React.ReactNode[]) => (
  <Window
    page={
      <Stack gap="spacing-component-medium">
        <Label size="large">{name}</Label>
        {parts.map((part, index) => (
          <React.Fragment key={index}>{part}</React.Fragment>
        ))}
      </Stack>
    }
  />
);

/** A step under the thing it is about. */
const step = (target: string, drawing: React.ComponentProps<typeof TourDrawing>) => (
  <div className="docs-point">
    <Target>{button(target)}</Target>
    <TourDrawing {...drawing} />
  </div>
);

export default [
  {
    isFull: true,
    isStill: true,
    do: {
      show: () =>
        page('Calendar', step('New meeting', { title: 'New meeting', count: '2 of 3', hasBack: true, main: 'Next', children: 'Pick a day, and invite your team.' })),
      reason: 'All three steps are about this page, so people know where they are.',
    },
    dont: {
      show: () =>
        page('Settings', step('Time zone', { title: 'Your time zone', count: '2 of 3', hasBack: true, main: 'Next', children: 'Now you are in your settings.' })),
      reason: 'Step one was in the calendar. The page changed, and people lose their way.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => step('Find a meeting', { title: 'Find a meeting', count: '1 of 3', main: 'Next', children: 'Search by name or by day.' }),
      reason: 'Three steps are done in a moment. Five is the most people read.',
    },
    dont: {
      show: () => step('Find a meeting', { title: 'Find a meeting', count: '1 of 14', main: 'Next', children: 'Search by name or by day.' }),
      reason: 'With thirteen more to go, people press the cross.',
    },
    hasBox: true,
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => page('Help', <Paragraph>Want to see it once more?</Paragraph>, button('Start the tour')),
      reason: 'People saw it once. When they want it back, it is on the help page.',
    },
    dont: {
      show: () => page('Good morning, Ada', step('Calendar', { title: 'Welcome to your calendar', count: '1 of 3', main: 'Next', children: 'This is where your week is.' })),
      reason: 'Ada has worked here for a year. The same tour every Monday is in her way.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => page('Your orders', step('New order', { title: 'New order', count: '1 of 2', main: 'Next', children: 'Order the same things again.' })),
      reason: 'People just arrived, so there is nothing to interrupt.',
    },
    dont: {
      show: () =>
        page(
          'New order',
          field('Street and number', '12 Lake R'),
          <TourDrawing title="Save your address" count="1 of 2" main="Next">
            We can remember it for you.
          </TourDrawing>,
        ),
      reason: 'It starts in the middle of a word, and takes the keyboard away from the field.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Titles: [
    {
      isFull: true,
      isStill: true,
      do: {
        show: () => step('Files', { title: 'Find a file', count: '1 of 3', main: 'Next', children: 'Search by name, person or date.' }),
        reason: 'It says what people can do here, so they can try it.',
      },
      dont: {
        show: () => step('Files', { title: 'Meet our smartest search yet', count: '1 of 3', main: 'Next', children: 'Finding things was never this great.' }),
        reason: 'It says how good the search is, and not how it helps.',
      },
      hasBox: true,
    },
  ],
};
