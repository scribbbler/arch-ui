import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Grid } from '../../../../packages/components/src/Grid';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Skeleton } from '../../../../packages/components/src/Skeleton';
import { Spinner } from '../../../../packages/components/src/Spinner';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair } from '../components/Pairs';

const waiting = (words: string) => (
  <Inline gap="spacing-component-small" justify="center">
    <Spinner size="small" aria-label={words} />
    <span aria-hidden="true">{words}</span>
  </Inline>
);

/** Six places for photos, each with something in it. */
const showAlbum = (inPhoto: React.ReactNode, below: React.ReactNode) =>
  function Album() {
    return (
      <Stack gap="spacing-component-medium">
        <Label>Weekend at the lake</Label>
        <Grid columns={3} gap="spacing-component-small">
          {Array.from({ length: 6 }, (_, index) => (
            <Box
              key={index}
              padding="spacing-component-large"
              background="color-background-subtle"
              radius="radius-component-medium"
              minHeight="size-control-large"
            >
              {inPhoto}
            </Box>
          ))}
        </Grid>
        {below}
      </Stack>
    );
  };

const showMailbox = (children: React.ReactNode) =>
  function Mailbox() {
    return (
      <Stack gap="spacing-component-large">
        <Label>Messages</Label>
        {children}
      </Stack>
    );
  };

const row = (
  <Inline gap="spacing-component-medium" wrap={false}>
    <Skeleton variant="circular" width="40px" height="40px" />
    <Box width="size-container-xsmall">
      <Skeleton rows={2} />
    </Box>
  </Inline>
);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    do: {
      show: () => waiting('Saving your report'),
      reason: 'The words say what is going on.',
    },
    dont: { show: () => <Spinner size="small" />, reason: 'Without words, nobody knows what they wait for.' },
  },
  {
    isFull: true,
    do: {
      show: showAlbum(null, waiting('Loading 6 photos')),
      reason: 'One circle stands for the whole album.',
    },
    dont: {
      show: showAlbum(
        <Inline justify="center">
          <Spinner size="small" />
        </Inline>,
        null,
      ),
      reason: 'Six turning circles make the page dizzy, and look like six problems.',
    },
  },
  {
    isFull: true,
    do: {
      show: showMailbox(
        <>
          {row}
          {row}
          {row}
        </>,
      ),
      reason: 'You know that messages are coming, so gray shapes can hold their place.',
    },
    dont: {
      show: showMailbox(waiting('Loading messages')),
      reason: 'The page is empty, and everything jumps when the messages come.',
    },
  },
  {
    isFull: true,
    do: {
      show: showMailbox(
        <>
          <Paragraph>We couldn’t load your messages. Check your connection.</Paragraph>
          <Inline>
            <Button size="small" kind="secondary">
              Try again
            </Button>
          </Inline>
        </>,
      ),
      reason: 'People know that it failed, and what they can do.',
    },
    dont: {
      show: showMailbox(waiting('Loading messages')),
      reason: 'There is no connection, but the circle turns and turns.',
    },
  },
] satisfies Pair[];
