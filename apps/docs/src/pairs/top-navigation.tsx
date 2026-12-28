import React from 'react';
import { KeyboardArrowDownIcon } from '@superuikit/icons/KeyboardArrowDownIcon';
import { AppNavBar } from '../../../../packages/components/src/AppNavBar';
import { Box } from '../../../../packages/components/src/Box';
import { Inline } from '../../../../packages/components/src/Inline';
import type { Pair, PairGroups } from '../components/Pairs';

/** The name is for screen readers. Every bar on the page has another one. */
const show = (name: string, labels: string[]) =>
  function Bar() {
    return <AppNavBar aria-label={name} items={labels.map((label, index) => ({ label, href: '#best-practices', active: index === 0 }))} />;
  };

/** All names of a bar that is too full. The real one hides what doesn't fit, so this one is drawn on more lines. */
const showAll = (labels: string[]) =>
  function FullBar() {
    return (
      <Box border="color-border-default" paddingX="spacing-component-medium">
        <Inline gap="spacing-component-large">
          {labels.map((label, index) => (
            <span key={label} className={`superui-app-nav-bar__item${index ? '' : ' superui-app-nav-bar__item--active'}`}>
              {label}
            </span>
          ))}
        </Inline>
      </Box>
    );
  };

interface Row {
  name: string;
  detail?: string;
}

/** A group that is open. The real one opens over the page, so this one is drawn. */
const showGroup = (label: string, rows: Row[]) =>
  function Group() {
    return (
      <div>
        <div className="superui-app-nav-bar">
          <span className="superui-app-nav-bar__item">Visit</span>
          <span className="superui-app-nav-bar__item">
            {label}
            <KeyboardArrowDownIcon className="superui-app-nav-bar__arrow" />
          </span>
        </div>
        <ul className="superui-app-nav-bar__panel docs-guidance__in-place">
          {rows.map(({ name, detail }) => (
            <li key={name}>
              <span className="superui-app-nav-bar__row">
                <span className="superui-app-nav-bar__row-text">
                  {name}
                  {detail && <span className="superui-app-nav-bar__row-description">{detail}</span>}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  };

export default [
  {
    isFull: true,
    do: { show: show('Three places', ['Visit', 'Tours', 'Shop']), reason: 'A few short words with air between them. People see all of them at once.' },
    dont: {
      show: showAll(['Visit', 'Tours', 'Paintings', 'Sculptures', 'Shop', 'Drawings', 'Talks', 'Films', 'Library', 'Jobs', 'Press']),
      reason: 'Eleven places are too many to read, and to fit. Show five or six at most, and group the others.',
    },
    hasBox: true,
  },
  {
    isFull: true,
    isStill: true,
    do: { show: show('A plain link', ['Visit', 'Prices']), reason: 'One press on “Prices” opens the prices.' },
    dont: { show: showGroup('Prices', [{ name: 'Prices' }]), reason: 'The group has only one place in it. People press twice for the same page.' },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Names: [
    {
      isFull: true,
      do: { show: show('Short names', ['Visit', 'Tours', 'Shop']), reason: '“Visit” opens a page with the title “Visit”.' },
      dont: {
        show: show('A long name', ['Plan your next visit with us', 'Tours', 'Shop']),
        reason: 'One name fills the bar, and the other places are out of sight.',
      },
    },
  ],
  'Second lines': [
    {
      isFull: true,
      isStill: true,
      do: {
        show: showGroup('Tours', [{ name: 'Audio tour' }, { name: 'Guided tours' }, { name: 'Private tours', detail: 'For your own group, on any day' }]),
        reason: 'Only “Private tours” needs a few more words.',
      },
      dont: {
        show: showGroup('Tours', [
          { name: 'Audio tour', detail: 'A tour that you listen to' },
          { name: 'Guided tours', detail: 'Tours that have a guide' },
          { name: 'Private tours', detail: 'For your own group, on any day' },
        ]),
        reason: 'Two lines only repeat the name, and the list gets twice as long.',
      },
    },
  ],
};
