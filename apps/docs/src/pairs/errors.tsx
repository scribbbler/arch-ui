import React from 'react';
import { Alert, type AlertProps } from '../../../../packages/components/src/Alert';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { EmptyState } from '../../../../packages/components/src/EmptyState';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { SystemBanner } from '../../../../packages/components/src/SystemBanner';
import { nothing } from '../components/Anatomy/types';
import type { Pair, PairGroups } from '../components/Pairs';
import { Field } from '../samples/form-field';

const show = (...alerts: AlertProps[]) =>
  function Alerts() {
    return (
      <Stack gap="spacing-component-small">
        {alerts.map((alert, index) => (
          <Alert key={index} variant="danger" {...alert} />
        ))}
      </Stack>
    );
  };

const showField = (label: string, value: string, error: string) => () => (
  <Field label={label} error={error}>
    <Input defaultValue={value} />
  </Field>
);

const box = (title: string, children: React.ReactNode) => (
  <Box border="color-border-default" radius="radius-component-medium" padding="spacing-component-medium">
    <Stack gap="spacing-component-small">
      <Label>{title}</Label>
      {children}
    </Stack>
  </Box>
);

const line = (words: string) => (
  <Paragraph size="small" color="color-text-subtle">
    {words}
  </Paragraph>
);

/** A page with two boxes. The weather in the second one didn't load. */
const showMorning = (weather: React.ReactNode, onTop?: React.ReactNode) =>
  function Morning() {
    return (
      <Stack gap="spacing-component-medium">
        {onTop}
        {box('Today', line('10 AM, coffee with Ada'))}
        {box('Weather', weather)}
      </Stack>
    );
  };

const showDocument = (buttons: React.ReactNode) => () => (
  <EmptyState
    kind="error"
    size="small"
    level={3}
    isAnnounced={false}
    title="We couldn’t open Floor plan.pdf"
    action={<Inline gap="spacing-component-small">{buttons}</Inline>}
  />
);

const loadMap = 'Check your connection, then try again.';

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: {
      show: showMorning(
        <Alert variant="warning" title="We couldn’t load it" actionText="Try again" onAction={nothing} />,
      ),
      reason: 'One small box has a problem, so the message stays in that box.',
    },
    dont: {
      show: showMorning(
        line('Nothing to show'),
        <SystemBanner variant="error" emphasis="strong" icon>
          We couldn’t load the weather
        </SystemBanner>,
      ),
      reason: 'It looks as if the whole app is broken.',
    },
  },
  {
    isFull: true,
    do: {
      show: showDocument(
        <>
          <Button size="small">Try again</Button>
          <Button size="small" kind="secondary">
            Download file
          </Button>
        </>,
      ),
      reason: 'If the first button doesn’t help, there is another way to the file.',
    },
    dont: {
      show: showDocument(<Button size="small">OK</Button>),
      reason: 'People press it, and still don’t have their file.',
    },
  },
  {
    isFull: true,
    do: {
      show: show({
        title: '3 invites came back',
        description: 'Ada, Omar and Mei need another email address.',
      }),
      reason: 'It’s the same problem three times, so one message says it.',
    },
    dont: {
      show: show({ title: 'The invite to Ada came back' }, { title: 'The invite to Omar came back' }, { title: 'The invite to Mei came back' }),
      reason: 'A wall of red. It looks three times as bad as it is.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'Content guidelines': [
    {
      isFull: true,
      do: {
        show: show({
          title: 'We couldn’t save your message',
          description: 'You are offline. We’ll keep it on this page until you are back.',
        }),
        reason: 'It names the problem and the way out.',
      },
      dont: {
        show: show({ title: 'Error 503', description: 'Invalid request. Please try again later.' }),
        reason: 'It blames people, and they still don’t know what to do.',
      },
    },
    {
      isFull: true,
      do: {
        show: showField('Discount code', 'SPRING', 'This code ended on March 31.'),
        reason: 'It talks about the code, not about the person.',
      },
      dont: {
        show: showField('Discount code', 'SPRING', 'You typed an old code.'),
        reason: 'It sounds like a teacher. Nobody wants to be told off.',
      },
    },
    {
      isFull: true,
      do: {
        show: show({ title: 'The printer is out of paper', description: 'Add some, and page 4 comes next.' }),
        reason: 'People know what to do, and what happens then.',
      },
      dont: {
        show: show({ title: 'Something went wrong', description: 'Your document was not printed.' }),
        reason: 'It’s true for every problem, so it helps with none.',
      },
    },
    {
      isFull: true,
      do: {
        show: showField('Date of birth', 'February 31, 1990', 'February never has 31 days.'),
        reason: 'It says what doesn’t fit, in words that people use.',
      },
      dont: {
        show: showField('Date of birth', 'February 31, 1990', 'Error: invalid date'),
        reason: '“Error” and “invalid” only say that it’s wrong, and not why.',
      },
    },
    {
      isFull: true,
      do: {
        show: show({ title: 'We couldn’t load the map', description: loadMap }),
        reason: '“Couldn’t” is about this one time. The next try may work.',
      },
      dont: {
        show: show({ title: 'We can’t load maps', description: loadMap }),
        reason: '“Can’t” sounds as if it never works. Why try again?',
      },
    },
    {
      isFull: true,
      do: {
        show: show({ title: 'Sorry, we charged you twice', description: 'You get €30 back by Friday.' }),
        reason: 'It was our mistake, so we say so.',
      },
      dont: {
        show: show({ title: 'Sorry, your card has run out', description: 'Add a new card to pay €30.' }),
        reason: 'Nobody did anything wrong. Soon, “sorry” means nothing.',
      },
    },
  ],
  Accessibility: [
    {
      isFull: true,
      do: {
        show: showField('Team name', 'Blue / Green', 'Leave out the slash.'),
        reason: 'The words say what to change, also without the red.',
      },
      dont: {
        show: () => (
          <FormControl invalid>
            <FormLabel>Team name</FormLabel>
            <Input defaultValue="Blue / Green" />
          </FormControl>
        ),
        reason: 'Only a red line. Not everyone sees it, and nobody knows what it means.',
      },
    },
  ],
};
