import React from 'react';
import { Alert } from '../../../../packages/components/src/Alert';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
/* Its styles, for the drawing below. A real one would open over the page. */
import '../../../../packages/components/src/Dialog';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Snackbar, type SnackbarOptions } from '../../../../packages/components/src/Snackbar';
import { Stack } from '../../../../packages/components/src/Stack';
import { nothing } from '../components/Anatomy/types';
import type { Pair, PairGroups } from '../components/Pairs';

/** Stays in the picture. A real one goes away by itself. */
const bar = (options: SnackbarOptions) => <Snackbar {...options} autoHideDuration={0} onClose={nothing} />;
const show = (options: SnackbarOptions) => () => bar(options);
const undo = { actionLabel: 'Undo', onAction: nothing };

const TASKS = ['Call the printer', 'Book a room', 'Pay the invoice', 'Write to Ada', 'Order chairs', 'Water the plants'];

/** A list of tasks with something at the bottom, over the list. */
const over = (inFront: React.ReactNode) => (
  <div className="docs-guidance__over docs-guidance__over--bottom">
    <Box border="color-border-default" radius="radius-component-medium" padding="spacing-component-large">
      <Stack gap="spacing-component-large">
        <Label>Tasks</Label>
        {TASKS.map((task) => (
          <Paragraph key={task} size="small">
            {task}
          </Paragraph>
        ))}
      </Stack>
    </Box>
    {inFront}
  </div>
);

const askFirst = (
  <div className="superui-dialog docs-guidance__in-place">
    <div className="superui-dialog__title">Archive this message?</div>
    <div className="superui-dialog__footer">
      <Button kind="tertiary">Cancel</Button>
      <Button>Archive</Button>
    </div>
  </div>
);

/** Two moments under each other. */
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

const deleted = { name: 'After Delete', sample: bar({ message: 'Task deleted', ...undo }) };
const cardWords = 'Your card runs out this month';
const failed = { message: 'Couldn’t upload the photo', variant: 'error', onAction: nothing } as const;

export default [
  {
    isFull: true,
    isStill: true,
    do: {
      show: show({ message: 'Message archived', ...undo }),
      reason: 'It’s done at once, and people can take it back.',
    },
    dont: { show: () => askFirst, reason: 'The question comes each time, for something small.' },
  },
  {
    isFull: true,
    do: { show: show({ message: 'Task moved to Friday' }), reason: 'It answers what people just did.' },
    dont: {
      show: show({ message: 'New: try our themes' }),
      reason: 'It comes out of nowhere, and hides what people are reading.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => <Alert variant="warning" title={cardWords} />,
      reason: 'An alert on the page stays until people have a new card.',
    },
    dont: {
      show: show({ message: cardWords, variant: 'warning' }),
      reason: 'After five seconds it’s gone, and the card still runs out.',
    },
    hasBox: true,
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => over(bar({ message: '3 tasks moved', ...undo })),
      reason: 'One bar, one thing to read, and one “Undo”.',
    },
    dont: {
      show: () =>
        over(
          <Stack gap="spacing-component-small">
            {[1, 2, 3].map((index) => (
              <React.Fragment key={index}>{bar({ message: 'Task moved', ...undo })}</React.Fragment>
            ))}
          </Stack>,
        ),
      reason: 'Three bars cover the list, and people read none.',
    },
    hasBox: true,
  },
  {
    isFull: true,
    do: { show: show({ ...failed, actionLabel: 'Try again' }), reason: 'It helps people go on.' },
    dont: { show: show({ ...failed, actionLabel: 'Close' }), reason: 'The bar goes away by itself. This helps nobody.' },
    hasBox: true,
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: showMoments(deleted, { name: 'After Undo', sample: bar({ message: 'Task is back' }) }),
      reason: 'People read that it worked, and go on.',
    },
    dont: {
      show: showMoments(deleted, {
        name: 'After Undo',
        sample: (
          <Paragraph size="small" color="color-text-subtle">
            The bar is gone
          </Paragraph>
        ),
      }),
      reason: 'People look through the list to be sure.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Messages: [
    {
      isFull: true,
      do: { show: show({ message: 'Holiday.jpg deleted', ...undo }), reason: 'People know which file is gone.' },
      dont: {
        show: show({ message: 'Item successfully removed', ...undo }),
        reason: 'Which item? People have to look.',
      },
    },
  ],
  'Action labels': [
    {
      isFull: true,
      do: {
        show: show({ message: 'Meeting moved to Friday at 10', ...undo }),
        reason: 'One verb leaves room for the message.',
      },
      dont: {
        show: show({ message: 'Meeting moved to Friday at 10', actionLabel: 'Undo this change', onAction: nothing }),
        reason: 'The long button pushes the message into a narrow column.',
      },
    },
  ],
};
