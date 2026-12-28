import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Grid } from '../../../../packages/components/src/Grid';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Skeleton } from '../../../../packages/components/src/Skeleton';
import { Stack } from '../../../../packages/components/src/Stack';
import { Toast, type ToastOptions } from '../../../../packages/components/src/Toast';
import { nothing } from '../components/Anatomy/types';
import type { Pair, PairGroups } from '../components/Pairs';

/** Stays in the picture. A real one goes away by itself. */
const toast = (options: ToastOptions) => <Toast {...options} duration={0} onClose={nothing} />;
const show = (options: ToastOptions) => () => toast(options);

/** Moments under each other, each with its name. */
const showMoments = (...moments: { name: string; sample: React.ReactNode }[]) =>
  function Moments() {
    return (
      <Stack gap="spacing-component-large">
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

const gone = (
  <Box border="color-border-default" radius="radius-component-medium" padding="spacing-component-medium">
    <Paragraph size="small" color="color-text-subtle">
      Nothing on the page says that it failed
    </Paragraph>
  </Box>
);

const failed = toast({ variant: 'danger', title: 'Couldn’t send the invoice', description: 'Check your connection.' });
const uploading = toast({ title: 'Uploading 3 files', isLoading: true, progress: 40 });
const uploaded = toast({ title: '3 files uploaded', variant: 'success' });

/** Two small pages, each with a toast at the top or at the bottom. */
const showPages = (...places: ('top' | 'bottom')[]) =>
  function Pages() {
    return (
      <Grid columns={2} gap="spacing-component-medium">
        {places.map((place, index) => {
          const message = (
            <Box background="color-background-inverse" radius="radius-component-small" padding="spacing-component-small">
              <Paragraph size="small" color="color-text-inverse">
                Saved
              </Paragraph>
            </Box>
          );
          return (
            <Box key={index} border="color-border-default" radius="radius-component-medium" padding="spacing-component-small">
              <Stack gap="spacing-component-large">
                {place === 'top' && message}
                <Skeleton animated={false} rows={4} />
                {place === 'bottom' && message}
              </Stack>
            </Box>
          );
        })}
      </Grid>
    );
  };

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: {
      show: show({ variant: 'success', title: 'Three photos saved' }),
      reason: 'One toast says it for all of them.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-xsmall">
          {[1, 2, 3].map((index) => (
            <React.Fragment key={index}>{toast({ variant: 'success', title: 'Photo saved' })}</React.Fragment>
          ))}
        </Stack>
      ),
      reason: 'One toast for each photo covers the page.',
    },
  },
  {
    isFull: true,
    do: {
      show: show({ title: 'Invoice sent', description: 'Omar Haddad gets it in a minute.' }),
      reason: 'What people started is done, and they want to know.',
    },
    dont: {
      show: show({ title: 'Did you know?', description: 'You can change the colors of your invoice.' }),
      reason: 'Nobody asked for a tip in the middle of their work.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: showMoments({ name: 'At once', sample: failed }, { name: 'A minute later', sample: failed }),
      reason: 'It stays until people close it, also when they look away.',
    },
    dont: {
      show: showMoments({ name: 'At once', sample: failed }, { name: 'A minute later', sample: gone }),
      reason: 'It went away by itself. People think that the invoice is on its way.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: showMoments({ name: 'While it uploads', sample: uploading }, { name: 'When it’s done', sample: uploaded }),
      reason: 'One message, and its words change.',
    },
    dont: {
      show: showMoments(
        { name: 'While it uploads', sample: uploading },
        {
          name: 'When it’s done',
          sample: (
            <Stack gap="spacing-component-small">
              {uploading}
              {uploaded}
            </Stack>
          ),
        },
      ),
      reason: 'Two messages say different things about the same files.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: { show: showPages('top', 'top'), reason: 'It’s at the top on both pages, so people know where to look.' },
    dont: { show: showPages('top', 'bottom'), reason: 'On the second page it’s at the bottom, and people miss it.' },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Titles: [
    {
      isFull: true,
      do: { show: show({ variant: 'success', title: 'Event saved' }), reason: 'Two words say it, and people go on.' },
      dont: {
        show: show({ variant: 'success', title: 'Success', description: 'Your request has been processed.' }),
        reason: 'It’s longer, and doesn’t say what worked.',
      },
    },
    {
      isFull: true,
      do: { show: show({ title: 'Backup finished' }), reason: 'It needs no answer.' },
      dont: { show: show({ title: 'Finish the backup?' }), reason: 'It asks something, and there is no button to answer.' },
    },
    {
      isFull: true,
      do: {
        show: show({ variant: 'success', title: 'Ada added to the project' }),
        reason: 'It fits what people just did.',
      },
      dont: { show: show({ variant: 'success', title: 'List updated' }), reason: 'Which list, and what is new in it?' },
    },
  ],
};
