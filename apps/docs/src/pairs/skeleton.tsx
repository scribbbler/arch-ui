import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import { AspectRatioBox } from '../../../../packages/components/src/AspectRatioBox';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Skeleton } from '../../../../packages/components/src/Skeleton';
import { Spinner } from '../../../../packages/components/src/Spinner';
import { Stack } from '../../../../packages/components/src/Stack';
import '../samples/skeleton.css';
import type { Pair, PairGroups } from '../components/Pairs';

const lines = (count: number) =>
  Array.from({ length: count }, (_, index) => (
    <Inline key={index} gap="spacing-component-medium" wrap={false}>
      <Skeleton variant="rectangular" width="40px" height="40px" />
      <Box width="size-container-xsmall">
        <Skeleton rows={2} />
      </Box>
    </Inline>
  ));

const page = (title: string, ...children: React.ReactNode[]) => (
  <Stack gap="spacing-component-large">
    <Label>{title}</Label>
    {children}
  </Stack>
);

const Photo = () => <img className="docs-skeleton-photo" src={useBaseUrl('/img/components/landscape.svg')} alt="" />;

const later = (name: string, children: React.ReactNode) => (
  <Stack gap="spacing-component-small">
    <Paragraph size="small" color="color-text-subtle">
      {name}
    </Paragraph>
    {children}
  </Stack>
);

/** Three photos with a name below: gray, and then loaded. */
const showPhotos = (ratio: number) =>
  function Photos() {
    const grid = (photo: React.ReactNode, name: React.ReactNode, boxRatio: number) => (
      <Grid columns={3} gap="spacing-component-small">
        {[1, 2, 3].map((index) => (
          <Stack key={index} gap="spacing-component-small">
            <AspectRatioBox aspectRatio={boxRatio}>{photo}</AspectRatioBox>
            {name}
          </Stack>
        ))}
      </Grid>
    );
    return (
      <Stack gap="spacing-component-large">
        {later('Loading', grid(<Skeleton variant="rectangular" fillSpace />, <Skeleton />, ratio))}
        {later('Loaded', grid(<Photo />, <Label size="small">Lake</Label>, 1))}
      </Stack>
    );
  };

const card = (rest?: React.ReactNode) => () => (
  <Box maxWidth="size-container-xsmall">
    <Stack gap="spacing-component-medium">
      <AspectRatioBox aspectRatio={16 / 9}>
        <Skeleton variant="rectangular" fillSpace />
      </AspectRatioBox>
      <Skeleton rows={2} />
      {rest}
    </Stack>
  </Box>
);

const showForm = (children: React.ReactNode) => () => <Stack gap="spacing-component-large">{children}</Stack>;

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Purpose: [
    {
      isFull: true,
      do: {
        show: () => page('Recipes', ...lines(3)),
        reason: 'People see that a list is coming, and where it will be.',
      },
      dont: {
        show: () =>
          page(
            'Recipes',
            <Inline key="wait" justify="center">
              <Spinner />
            </Inline>,
          ),
        reason: 'One small circle on an empty page says nothing about what will come.',
      },
    },
    {
      isFull: true,
      do: {
        show: showForm(
          <>
            <FormControl>
              <FormLabel>City</FormLabel>
              <Input defaultValue="Lisbon" />
            </FormControl>
            <Inline>
              <Button isLoading loadingText="Saving…">
                Save
              </Button>
            </Inline>
          </>,
        ),
        reason: 'The button shows that it works, and people still see what they wrote.',
      },
      dont: {
        show: showForm(
          <>
            <Skeleton width="30%" />
            <Skeleton variant="rectangular" height="48px" />
            <Skeleton variant="rectangular" width="30%" height="48px" />
          </>,
        ),
        reason: 'The whole form is gone for a moment. People think that their text is lost.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: {
        show: () =>
          page(
            'Your orders',
            <Paragraph key="words">We couldn’t load your orders. Check your connection.</Paragraph>,
            <Inline key="again">
              <Button size="small" kind="secondary">
                Try again
              </Button>
            </Inline>,
          ),
        reason: 'Words take the place of the shapes, and people can try again.',
      },
      dont: {
        show: () => page('Your orders', ...lines(3)),
        reason: 'There is no connection, but it looks as if the orders are still coming.',
      },
    },
  ],
  Shapes: [
    {
      isFull: true,
      do: {
        show: () =>
          page(
            'New website',
            <Paragraph key="words" size="small" color="color-text-subtle">
              5 people, due in May
            </Paragraph>,
            ...lines(2),
          ),
        reason: 'The title is there already. Only the list is still gray.',
      },
      dont: {
        show: () => (
          <Stack gap="spacing-component-large">
            <Skeleton width="40%" />
            <Skeleton width="60%" />
            {lines(2)}
          </Stack>
        ),
        reason: 'People wait for words that the page already has.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: { show: showPhotos(1), reason: 'The photos take the place of the shapes, and nothing moves.' },
      dont: {
        show: showPhotos(3),
        reason: 'The shapes are too low. Everything jumps down, and people press the wrong thing.',
      },
    },
    {
      isFull: true,
      do: { show: card(), reason: 'A picture and two lines are enough to know the card.' },
      dont: {
        show: card(
          <Inline gap="spacing-component-small">
            {[1, 2, 3, 4, 5].map((star) => (
              <Skeleton key={star} variant="circular" width="16px" height="16px" />
            ))}
            <Skeleton variant="rectangular" width="72px" height="24px" />
            <Skeleton variant="circular" width="24px" height="24px" />
          </Inline>,
        ),
        reason: 'Every star and button as a gray spot is only noise.',
      },
    },
  ],
};
