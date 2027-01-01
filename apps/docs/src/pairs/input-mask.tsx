import React from 'react';
import type { Pair, PairGroups } from '../components/Pairs';
import { Masked, type MaskedProps } from '../samples/input-mask';

/** One field that adds the signs between. */
const show = (field: MaskedProps) =>
  function OneField() {
    return <Masked {...field} />;
  };

export default [
  {
    isFull: true,
    do: {
      show: show({ label: 'Library card', mask: '0000 0000', hint: 'Like 2041 7788.', start: '20417788' }),
      reason: 'Every library card has eight digits, so the shape always fits.',
    },
    dont: {
      show: show({ label: 'Last name', mask: 'aaaaaaaa', hint: '8 letters.', start: 'vandenbe' }),
      reason: 'Names come in every shape. Van den Berg doesn’t fit.',
    },
  },
  {
    isFull: true,
    do: {
      show: show({
        label: 'Date on the receipt',
        mask: '00/00/0000',
        error: 'There is no month 19. Check the date.',
        start: '39192027',
      }),
      reason: 'The shape is right, but the date isn’t. So check it, and say so.',
    },
    dont: {
      show: show({ label: 'Date on the receipt', mask: '00/00/0000', success: 'Looks good.', start: '39192027' }),
      reason: 'All places are filled, so a date that doesn’t exist goes through.',
    },
    hasBox: true,
  },
] satisfies Pair[];

export const content: PairGroups = {
  Hints: [
    {
      isFull: true,
      do: {
        show: show({
          label: 'Date on the receipt',
          mask: '00/00/0000',
          hint: 'Day, month and year, like 24/09/2027.',
        }),
        reason: 'With a real date, people see at once what goes where.',
      },
      dont: {
        show: show({ label: 'Date on the receipt', mask: '00/00/0000', hint: 'DD/MM/YYYY' }),
        reason: 'It’s a row of letters that people have to work out.',
      },
    },
  ],
  'Error messages': [
    {
      isFull: true,
      do: {
        show: show({ label: 'Library card', mask: '0000 0000', error: 'Enter all 8 digits of your card.', start: '20417' }),
        reason: 'People count to eight, and see that some are missing.',
      },
      dont: {
        show: show({ label: 'Library card', mask: '0000 0000', error: 'Invalid format', start: '20417' }),
        reason: 'It doesn’t say what the right format is.',
      },
      hasBox: true,
    },
  ],
};
