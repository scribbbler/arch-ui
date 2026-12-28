import React from 'react';
import { Breadcrumbs, type BreadcrumbItem } from '../../../../packages/components/src/Breadcrumbs';
import { Label } from '../../../../packages/components/src/Label';
import { SideNavigation } from '../../../../packages/components/src/SideNavigation';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';

/** The last name is the page people are on. */
const makeItems = (labels: string[]): BreadcrumbItem[] =>
  labels.map((label, index) => (index < labels.length - 1 ? { label, href: '#' } : { label }));

const show = (name: string, ...labels: string[]) =>
  function Path() {
    return <Breadcrumbs aria-label={name} items={makeItems(labels)} />;
  };

const showPage = (name: string, title: string, ...labels: string[]) =>
  function Page() {
    return (
      <Stack gap="spacing-component-medium">
        <Breadcrumbs aria-label={name} items={makeItems(labels)} />
        <Label size="large">{title}</Label>
      </Stack>
    );
  };

const LAMPS = ['Shop', 'Lamps', 'Desk lamps'];

export default [
  {
    do: {
      show: show('Path to Time off', 'Handbook', 'Work', 'Contracts', 'Time off'),
      reason: 'Four levels are easy to get lost in, and this shows the way up.',
    },
    dont: {
      show: show('Path to Contact', 'Home', 'Contact'),
      reason: 'With two levels, it takes up room and says nothing new.',
    },
  },
  {
    do: {
      show: showPage('Path to Desk lamps', 'Desk lamps', ...LAMPS),
      reason: 'It shows where the page is. Everyone sees the same line.',
    },
    dont: {
      show: showPage('Pages opened before', 'Desk lamps', 'Chairs', 'Your cart', 'Chairs', 'Desk lamps'),
      reason: 'These are the pages someone opened. They don’t say where people are.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-large">
          <Breadcrumbs aria-label="Path to the desk lamps" items={makeItems(LAMPS)} />
          <SideNavigation
            aria-label="Shop"
            activeItemId="#lamps"
            items={['Lamps', 'Chairs', 'Tables'].map((title) => ({ title, itemId: `#${title.toLowerCase()}` }))}
          />
        </Stack>
      ),
      reason: 'With a menu, people can also go to the chairs in one step.',
    },
    dont: {
      show: showPage('Path without a menu', 'Desk lamps', ...LAMPS),
      reason: 'People can only go up. For the chairs, they have to go back to the start.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Names: [
    {
      do: { show: show('Path to Report', 'Projects', 'Website', 'Report'), reason: 'Short names stay on one line.' },
      dont: {
        show: show('Path with long names', 'All the projects of the team', 'The new website for next year', 'Report about the first month'),
        reason: 'Long names take several rows on a phone.',
      },
    },
    {
      do: {
        show: showPage('Path to Team members', 'Team members', 'Website', 'Settings', 'Team members'),
        reason: 'The path and the title have the same words, so people know that they are right.',
      },
      dont: {
        show: showPage('Path with another name', 'Team members', 'Website', 'Settings', 'Who works here'),
        reason: 'With two names for one page, people wonder if they pressed the wrong link.',
      },
    },
  ],
};
