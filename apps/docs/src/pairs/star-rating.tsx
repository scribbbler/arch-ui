import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Rating, type RatingProps } from '../../../../packages/components/src/Rating';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';

const ask = (question: string, props: RatingProps) => () => (
  <FormControl>
    <FormLabel>{question}</FormLabel>
    <Rating defaultValue={0} {...props} />
  </FormControl>
);

/** Things with their scores, one below the other. */
const list =
  (...rows: [name: string, props: RatingProps][]) =>
  () => (
    <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-large">
      <Stack gap="spacing-component-large">
        {rows.map(([name, props]) => (
          <Inline key={name} justify="space-between" gap="spacing-component-small">
            <Label size="small">{name}</Label>
            <Rating {...props} />
          </Inline>
        ))}
      </Stack>
    </Box>
  );

/** Small stars that only show a score. */
const score = (name: string, value: number, count = 5): [string, RatingProps] => [
  name,
  { readOnly: true, size: 'small', value, count, 'aria-label': name },
];

export default [
  {
    do: { show: ask('How was the teacher?', {}), reason: 'It asks about one thing.' },
    dont: {
      show: () => <Rating defaultValue={0} aria-label="Language course" />,
      reason: 'Is it about the teacher, the room or the book?',
    },
  },
  {
    do: {
      show: list(['Corner bakery', { isCompact: true, labels: { none: 'No reviews yet' } }]),
      reason: 'It’s fair to a bakery that opened today.',
    },
    dont: { show: list(score('Corner bakery', 0)), reason: 'Five empty stars look like the worst score.' },
    hasBox: true,
  },
  {
    do: {
      show: list(
        ['Light rain jacket', { isCompact: true, value: 4.9, reviewCount: 3 }],
        ['Warm rain jacket', { isCompact: true, value: 4.7, reviewCount: 1284 }],
      ),
      reason: 'With the number of votes, people see which score they can trust.',
    },
    dont: {
      show: list(
        ['Light rain jacket', { isCompact: true, value: 4.9 }],
        ['Warm rain jacket', { isCompact: true, value: 4.7 }],
      ),
      reason: 'The first one looks better, but only three people voted.',
    },
    hasBox: true,
  },
  {
    isFull: true,
    do: {
      show: list(score('Kettle', 4), score('Toaster', 2)),
      reason: 'Always five, so people know what four stars mean.',
    },
    dont: {
      show: list(score('Kettle', 4), score('Toaster', 4, 10)),
      reason: 'Four of five is good, and four of ten isn’t. They look alike.',
    },
    hasBox: true,
  },
  {
    do: { show: ask('Rate this recipe', { size: 'large' }), reason: 'Large stars are easy to press.' },
    dont: {
      show: ask('Rate this recipe', { size: 'small' }),
      reason: 'With small stars, people hit the one beside it.',
    },
  },
  {
    do: { show: ask('How was your stay?', {}), reason: 'Empty stars let people choose for themselves.' },
    dont: {
      show: ask('How was your stay?', { defaultValue: 5 }),
      reason: 'Five stars are on already, and most people leave them.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Questions: [
    {
      do: { show: ask('Rate this app', {}), reason: 'It sounds like one press, and it is.' },
      dont: { show: ask('Write a review', {}), reason: 'It sounds like homework, so people skip it.' },
    },
  ],
};
