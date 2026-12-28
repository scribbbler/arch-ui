import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { List, ListItem } from '../../../../packages/components/src/List';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { ProgressBar } from '../../../../packages/components/src/ProgressBar';
import { Skeleton } from '../../../../packages/components/src/Skeleton';
import { Spinner } from '../../../../packages/components/src/Spinner';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import { Window } from '../samples/modal';
import '../samples/waiting.css';

const circle = (words?: string) => (
  <Inline gap="spacing-component-small" justify="center">
    <Spinner size="small" aria-label={words} />
    {words && <span aria-hidden="true">{words}</span>}
  </Inline>
);

const shapes = (
  <Stack gap="spacing-component-large">
    <Skeleton />
    <Skeleton />
    <Skeleton />
  </Stack>
);

/** Things under each other, each with its name. */
const showParts = (...parts: { name: string; sample: React.ReactNode }[]) =>
  function Parts() {
    return (
      <Stack gap="spacing-component-xlarge">
        {parts.map(({ name, sample }) => (
          <Stack key={name} gap="spacing-component-medium">
            <Label>{name}</Label>
            {sample}
          </Stack>
        ))}
      </Stack>
    );
  };

/** Two moments or two pages, each with a quiet line above it. */
const showMoments = (...moments: { name: string; sample: React.ReactNode }[]) =>
  function Moments() {
    return (
      <Stack gap="spacing-component-xlarge">
        {moments.map(({ name, sample }) => (
          <Stack key={name} gap="spacing-component-small">
            <Paragraph size="small" color="color-text-subtle">
              {name}
            </Paragraph>
            {sample}
          </Stack>
        ))}
      </Stack>
    );
  };

const shoppingList = (list?: React.ReactNode) => (
  <Box border="color-border-default" radius="radius-component-medium" padding="spacing-component-large">
    <Stack gap="spacing-component-large">
      <Label>Shopping list</Label>
      {list}
    </Stack>
  </Box>
);

const loadedList = (
  <List>
    {['Rice', 'Lemons', 'Coffee'].map((name) => (
      <ListItem key={name} sublist>
        {name}
      </ListItem>
    ))}
  </List>
);

/** Four numbers of today, that are still on their way. */
const showNumbers = (inEach: React.ReactNode, below?: React.ReactNode) =>
  function Numbers() {
    return (
      <Stack gap="spacing-component-large">
        <Grid columns={2} gap="spacing-component-small">
          {['Visits', 'Orders', 'Returns', 'Reviews'].map((name) => (
            <Box key={name} border="color-border-default" radius="radius-component-medium" padding="spacing-component-medium">
              <Stack gap="spacing-component-small">
                <Label size="small">{name}</Label>
                {inEach}
              </Stack>
            </Box>
          ))}
        </Grid>
        {below}
      </Stack>
    );
  };

const makingPdf = (
  <Inline>
    <Button kind="secondary" size="small" isLoading loadingText="Making your PDF…">
      Get PDF
    </Button>
  </Inline>
);

const showBank = (words: string, children?: React.ReactNode) => () => (
  <Stack gap="spacing-component-large" align="center">
    <Spinner aria-label={words} />
    <Paragraph aria-hidden="true">{words}</Paragraph>
    {children}
  </Stack>
);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: {
      show: showParts(
        { name: 'Contacts', sample: shapes },
        { name: 'Copying 24 songs', sample: <ProgressBar label="Copying 24 songs" value={65} /> },
      ),
      reason: 'Gray shapes for a list that comes, and a bar for work with an end.',
    },
    dont: {
      show: showParts({ name: 'Contacts', sample: circle() }, { name: 'Copying 24 songs', sample: circle() }),
      reason: 'The same circle twice. Which one takes a second, and which one a minute?',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => (
        <Window
          page={
            <Stack gap="spacing-component-large">
              <Inline justify="space-between">
                <Label>Team budget</Label>
                <Button size="small">Add cost</Button>
              </Inline>
              {shapes}
            </Stack>
          }
        />
      ),
      reason: 'The title and the button are there at once, so people can start.',
    },
    dont: {
      show: () => <Window isLow page={<div className="docs-waiting-middle">{circle()}</div>} />,
      reason: 'People look at an empty page, and wait for a title that is known already.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: showMoments({ name: 'At once', sample: shoppingList() }, { name: 'Half a second later', sample: shoppingList(loadedList) }),
      reason: 'It’s so quick that nobody waits.',
    },
    dont: {
      show: showMoments({ name: 'At once', sample: shoppingList(shapes) }, { name: 'Half a second later', sample: shoppingList(loadedList) }),
      reason: 'Gray shapes flash and are gone. The page flickers for nothing.',
    },
  },
  {
    isFull: true,
    do: {
      show: showNumbers(<Skeleton animated={false} />, circle('Loading today’s numbers')),
      reason: 'One circle with words stands for all four.',
    },
    dont: {
      show: showNumbers(circle()),
      reason: 'Four things turn at the same time, and none says what it is doing.',
    },
  },
  {
    isFull: true,
    do: {
      show: showMoments({ name: 'On the page of an invoice', sample: makingPdf }, { name: 'In the list of invoices', sample: makingPdf }),
      reason: 'It’s the same work, so people know the sign already.',
    },
    dont: {
      show: showMoments(
        { name: 'On the page of an invoice', sample: makingPdf },
        { name: 'In the list of invoices', sample: <ProgressBar label="Making your PDF" indeterminate /> },
      ),
      reason: 'Here it’s a line without a word. Is it doing the same thing?',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'Content guidelines': [
    {
      isFull: true,
      do: {
        show: showBank(
          'Your bank needs a minute',
          <Button size="small" kind="secondary">
            Do this later
          </Button>,
        ),
        reason: 'After a while, new words say that it still works. People can also leave.',
      },
      dont: {
        show: showBank('Connecting to your bank'),
        reason: 'It has said this for 30 seconds. People think that it got stuck.',
      },
    },
  ],
};
