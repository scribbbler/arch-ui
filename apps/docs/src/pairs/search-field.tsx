import React from 'react';
import { ArrowBackIcon } from '@superuikit/icons/ArrowBackIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Link } from '../../../../packages/components/src/Link';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { SearchField } from '../../../../packages/components/src/SearchField';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import { Names } from '../samples/search-field';

const recipes = ['Apple pie', 'Bean soup', 'Onion soup', 'Pea risotto', 'Tomato soup', 'Walnut bread'];

/** A search for recipes, with what it finds below. */
const showSearch = (text: string, below: React.ReactNode) =>
  function Search() {
    return (
      <Stack gap="spacing-component-medium">
        <SearchField aria-label="Search recipes" isLandmark={false} defaultValue={text} />
        {below}
      </Stack>
    );
  };

/** What people see after they opened a recipe and went back. */
const showReturn = (text: string, names: string[]) =>
  function Return() {
    return (
      <Box width="full">
        <Stack gap="spacing-component-medium">
          <Inline>
            <Button kind="secondary" size="small" startEnhancer={<ArrowBackIcon />}>
              Back
            </Button>
          </Inline>
          <SearchField aria-label="Search recipes" isLandmark={false} defaultValue={text} />
          <Names names={names} />
        </Stack>
      </Box>
    );
  };

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    isStill: true,
    do: {
      show: showSearch(
        'zuchini',
        <Paragraph>
          No recipe for “zuchini”. <Link href="#best-practices">See all recipes</Link>
        </Paragraph>,
      ),
      reason: 'People see their typing mistake, and have a way on.',
    },
    dont: {
      show: showSearch('zuchini', <Paragraph>0 results</Paragraph>),
      reason: 'It’s a dead end, and says nothing about why.',
    },
  },
  {
    isFull: true,
    do: {
      show: showSearch(
        'Soup',
        <>
          <Paragraph size="small">3 recipes</Paragraph>
          <Names names={['Bean soup', 'Onion soup', 'Tomato soup']} />
        </>,
      ),
      reason: 'The number is there after typing, for the eyes and for the ears.',
    },
    dont: {
      show: showSearch('Soup', <Names names={['Bean soup', 'Onion soup', 'Tomato soup']} />),
      reason: 'The list changes without a word, and some people never notice.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: showReturn('Soup', ['Bean soup', 'Onion soup']),
      reason: 'After going back, “Soup” is still there, and so are its results.',
    },
    dont: {
      show: showReturn('', ['Apple pie', 'Bean soup']),
      reason: 'The field is empty, and people type the same word again.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => <Names names={recipes} />,
      reason: 'All six recipes are in sight, so there is nothing to search.',
    },
    dont: {
      show: showSearch('', <Names names={recipes} />),
      reason: 'Reading six names is quicker than typing one.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Labels: [
    {
      isFull: true,
      do: {
        show: () => <SearchField aria-label="Search recipes" isLandmark={false} />,
        reason: 'People know at once what they can find here.',
      },
      dont: {
        show: () => <SearchField aria-label="Search" isLandmark={false} />,
        reason: 'Search what? Recipes, shops or the whole site?',
      },
    },
  ],
};
