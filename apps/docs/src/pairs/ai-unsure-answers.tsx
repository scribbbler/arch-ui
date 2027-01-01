import React from 'react';
import { AiMessage, type AiMessageProps } from '../../../../packages/components/src/AiMessage';
import type { Pair, PairGroups } from '../components/Pairs';

const show = (answer: AiMessageProps) =>
  function Answer() {
    return <AiMessage name="Museum guide" isAnnounced={false} {...answer} />;
  };

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [] satisfies Pair[];

const HOLIDAY = 'The museum is open from 10 AM to 5 PM on Fridays.';
const BUS = 'The number 4 bus stops at the museum.';

export const content: PairGroups = {
  'Content guidelines': [
    {
      isFull: true,
      do: {
        show: show({ status: 'unsure', children: HOLIDAY, note: 'I found no hours for May 1, a holiday. Call us before you come.' }),
        reason: 'It names the one thing that is missing. People know what to ask.',
      },
      dont: {
        show: show({ status: 'unsure', children: HOLIDAY, note: 'This answer may be inaccurate.' }),
        reason: 'What may be wrong: the day, the time or everything?',
      },
    },
    {
      isFull: true,
      do: {
        show: show({ status: 'unsure', children: BUS, note: 'I’m not sure about this. The page is from last year.' }),
        reason: 'Plain words and a reason. People check it before they leave.',
      },
      dont: {
        show: show({ status: 'unsure', children: BUS, note: 'I am 71% sure about this answer.' }),
        reason: 'Is 71% enough to take the bus? The number looks exact, and nobody can use it.',
      },
    },
    {
      isFull: true,
      do: {
        show: show({ status: 'cannotHelp', children: 'I found nothing about dogs. The front desk can tell you.' }),
        reason: 'An honest “nothing”, and a place to ask.',
      },
      dont: {
        show: show({ children: 'Yes, dogs are welcome in all rooms.' }),
        reason: 'A guess that sounds sure. People stand at the door with their dog.',
      },
    },
  ],
  'Warning placement': [
    {
      isFull: true,
      do: {
        show: show({
          status: 'unsure',
          children: 'Probably yes, but the prices are from 2024. Then, children under 12 paid nothing. A family ticket was €20.',
          note: 'Check the price at the front desk.',
        }),
        reason: 'The doubt comes first, so nobody misses it.',
      },
      dont: {
        show: show({
          status: 'unsure',
          children: 'Children under 12 pay nothing, and a family ticket is €20. You can buy it at the door or online. By the way, these prices are from 2024.',
          note: 'Check the price at the front desk.',
        }),
        reason: 'Many people stop after “nothing”, and never read the end.',
      },
    },
  ],
};
