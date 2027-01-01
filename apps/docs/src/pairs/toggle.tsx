import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Checkbox } from '../../../../packages/components/src/Checkbox';
import { CheckboxGroup } from '../../../../packages/components/src/CheckboxGroup';
import { Inline } from '../../../../packages/components/src/Inline';
import { Label } from '../../../../packages/components/src/Label';
import { SegmentedControl } from '../../../../packages/components/src/SegmentedControl';
import { Snackbar } from '../../../../packages/components/src/Snackbar';
import { Stack } from '../../../../packages/components/src/Stack';
import { Toggle } from '../../../../packages/components/src/Toggle';
import { nothing } from '../components/Anatomy/types';
import type { Pair, PairGroups } from '../components/Pairs';

const CALENDARS = ['Family', 'Work', 'Birthdays'];

/** An answer above the button that sends it. */
const showWithButton = (answer: React.ReactNode, label: string) => () => (
  <Stack gap="spacing-component-large">
    {answer}
    <Inline>
      <Button size="small">{label}</Button>
    </Inline>
  </Stack>
);

/** Two switches in a row of settings, both on. */
const showSettings = (...names: string[]) =>
  function Settings() {
    return (
      <Stack gap="spacing-component-medium">
        {names.map((name) => (
          <Toggle key={name} defaultChecked>
            {name}
          </Toggle>
        ))}
      </Stack>
    );
  };

export default [
  {
    do: {
      show: () => <Toggle defaultChecked>Quiet hours</Toggle>,
      reason: 'It’s quiet as soon as people press.',
    },
    dont: {
      show: showWithButton(<Toggle defaultChecked>Quiet hours</Toggle>, 'Save'),
      reason: 'With a “Save” button, people wonder if it’s on already.',
    },
  },
  {
    do: {
      show: () => (
        <Stack gap="spacing-component-small">
          <Label>Temperature</Label>
          <SegmentedControl
            aria-label="Temperature"
            defaultActiveId="celsius"
            options={[
              { id: 'celsius', label: 'Celsius' },
              { id: 'fahrenheit', label: 'Fahrenheit' },
            ]}
          />
        </Stack>
      ),
      reason: 'Both choices have a name, and people see both.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-small">
          <Label>Temperature</Label>
          <Toggle>Celsius</Toggle>
        </Stack>
      ),
      reason: 'It hides what people get when it’s off.',
    },
    hasBox: true,
  },
  {
    do: {
      show: () => <Button kind="secondary">Download all photos</Button>,
      reason: 'It happens once, and a button does things once.',
    },
    dont: {
      show: () => <Toggle defaultChecked>Download all photos</Toggle>,
      reason: 'It looks as if people could turn the download off again.',
    },
    hasBox: true,
  },
  {
    do: {
      show: () => (
        <CheckboxGroup legend="Show in my week" selectAllLabel="All calendars" defaultValue={['Family', 'Work']}>
          {CALENDARS.map((name) => (
            <Checkbox key={name} value={name}>
              {name}
            </Checkbox>
          ))}
        </CheckboxGroup>
      ),
      reason: 'The box on top is made for this. Its dash says that only some are on.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <Label>Show in my week</Label>
          {['All calendars', ...CALENDARS].map((name) => (
            <Toggle key={name} size="small" defaultChecked={name === 'Family' || name === 'Work'}>
              {name}
            </Toggle>
          ))}
        </Stack>
      ),
      reason: 'One switch flips three others, and people don’t know why.',
    },
  },
  {
    do: {
      show: showWithButton(<Checkbox defaultChecked={false}>I agree to the club rules</Checkbox>, 'Join the club'),
      reason: 'A check mark is a clear yes, and it goes along with the form.',
    },
    dont: {
      show: showWithButton(<Toggle>I agree to the club rules</Toggle>, 'Join the club'),
      reason: 'A switch looks like a setting, not like a promise.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-xlarge">
          <Toggle checked={false} onChange={nothing}>
            Share my calendar
          </Toggle>
          <Snackbar variant="error" message="Couldn’t save. Try again." autoHideDuration={0} onClose={nothing} />
        </Stack>
      ),
      reason: 'When saving fails, the switch goes back and a message says why.',
    },
    dont: {
      show: () => (
        <Toggle checked onChange={nothing}>
          Share my calendar
        </Toggle>
      ),
      reason: 'Saving failed here too, but the switch still says that it’s on.',
    },
    hasBox: true,
  },
] satisfies Pair[];

export const content: PairGroups = {
  Labels: [
    {
      do: {
        show: showSettings('Reminders', 'Weekly summary'),
        reason: 'The name is enough. The switch says that it’s on.',
      },
      dont: {
        show: showSettings('Enable reminders', 'Turn on weekly summary'),
        reason: 'It sounds odd for something that is on already.',
      },
    },
    {
      do: {
        show: () => (
          <Stack gap="spacing-component-small">
            <Toggle checked onChange={nothing}>
              Email updates
            </Toggle>
            <Toggle checked={false} onChange={nothing}>
              Email updates
            </Toggle>
          </Stack>
        ),
        reason: 'The label stays the same. The switch shows the state.',
      },
      dont: {
        show: () => (
          <Stack gap="spacing-component-small">
            <Toggle checked onChange={nothing}>
              Email updates are on
            </Toggle>
            <Toggle checked={false} onChange={nothing}>
              Email updates are off
            </Toggle>
          </Stack>
        ),
        reason: '“Off” next to a switch can be the state or what happens next.',
      },
    },
  ],
};
