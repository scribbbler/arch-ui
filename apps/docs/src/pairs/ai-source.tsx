import React from 'react';
import { AiSource, AiSourceList, type AiSourceItem } from '../../../../packages/components/src/AiSource';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import type { Pair, PairGroups } from '../components/Pairs';

const FACTS = ['You can return the desk.', 'It costs 12 euros.', 'Someone picks it up.'];

/** The sentences, with a source after those in `checked`. */
const showFacts = (...checked: number[]) =>
  function Facts() {
    return (
      <Paragraph as="div">
        {FACTS.map((fact, index) => (
          <React.Fragment key={fact}>
            {fact} {checked.includes(index) && <AiSource number={1} title="Returns" href="#returns" />}{' '}
          </React.Fragment>
        ))}
      </Paragraph>
    );
  };

const showList = (item: AiSourceItem) =>
  function List() {
    return <AiSourceList items={[item]} />;
  };

const showName = (title: string) =>
  function Name() {
    return (
      <Paragraph as="div">
        Train tickets are free for new staff. <AiSource title={title} href="#train-tickets" />
      </Paragraph>
    );
  };

export default [
  {
    isFull: true,
    do: {
      show: showList({
        title: 'House rules',
        href: '#house-rules',
        detail: 'Page 31 of 80',
        excerpt: 'Bikes go in the yard, not in the hall.',
      }),
      reason: 'One press shows the sentence, and people check it in seconds.',
    },
    dont: {
      show: showList({ title: 'House rules', href: '#house-rules', detail: '80 pages' }),
      reason: 'Nobody reads 80 pages to check one sentence.',
    },
  },
  {
    isFull: true,
    do: { show: showFacts(1), reason: 'The source is behind the price, the fact people want to check.' },
    dont: { show: showFacts(0, 1, 2), reason: 'With one behind every sentence, the answer is hard to read.' },
    hasBox: true,
  },
  {
    isFull: true,
    do: {
      show: showList({ title: 'Parking rules, last year', detail: 'Office guide', isUnavailable: true }),
      reason: 'People see that the page is gone, and don’t look for it.',
    },
    dont: {
      show: showList({ title: 'Parking rules, last year', detail: 'Office guide', href: '#parking' }),
      reason: 'It looks like any other link, and leads to an error page.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Titles: [
    {
      isFull: true,
      do: { show: showName('Tickets, page 12'), reason: 'People know what it is, and where to look.' },
      dont: { show: showName('[1]'), reason: 'A number doesn’t say what people will find.' },
      hasBox: true,
    },
  ],
};
