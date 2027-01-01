import React from 'react';
import { Label } from '../../../../packages/components/src/Label';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import { Window } from '../samples/modal';
import { Header } from '../samples/navigation-header';

/** A page with its title under the header. */
const page = (title: string, name: string, links: string[]) => (
  <Window>
    <div>
      <Header name={name} links={links} current={title} />
      <div className="docs-window__page">
        <Label size="large">{title}</Label>
      </div>
    </div>
  </Window>
);

const pool = 'Lake Pool';

const all = ['Prices', 'Hours', 'Contact'];

export default [
  {
    isFull: true,
    isStill: true,
    do: { show: () => page('Welcome', pool, all), reason: 'Three short words fit on one line, also on a phone.' },
    dont: {
      show: () => page('Welcome', pool, ['Prices', 'Opening hours', 'Lessons', 'Parties', 'Our team', 'News', 'Contact']),
      reason: 'Seven links take several lines, and push the page down.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-large">
          {page('Prices', pool, all)}
          {page('Contact', pool, all)}
        </Stack>
      ),
      reason: '“Contact” is always the last one. People find it without looking.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-large">
          {page('Prices', pool, all)}
          {page('Contact', pool, ['Contact', 'Hours', 'News'])}
        </Stack>
      ),
      reason: 'The links changed places, so people have to look for them again on each page.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Links: [
    {
      isFull: true,
      isStill: true,
      do: { show: () => page('Prices', pool, ['Prices', 'Hours']), reason: '“Prices” opens a page called “Prices”. People know that they are right.' },
      dont: {
        show: () => page('Prices', pool, ['Our offering', 'Hours']),
        reason: '“Our offering” opens “Prices”, and people wonder if they pressed the wrong link.',
      },
    },
  ],
};
