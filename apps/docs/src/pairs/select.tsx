import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Combobox } from '../../../../packages/components/src/Combobox';
import { Radio } from '../../../../packages/components/src/Radio';
import { RadioGroup } from '../../../../packages/components/src/RadioGroup';
import { Select, type SelectProps } from '../../../../packages/components/src/Select';
import { Stack } from '../../../../packages/components/src/Stack';
import { nothing } from '../components/Anatomy/types';
import type { Pair, PairGroups } from '../components/Pairs';
import { OpenList, toOptions } from '../samples/combobox';
import { Field, type FieldProps } from '../samples/form-field';

/** One select, with its name and messages. The first answer is chosen, unless there is a hint. */
const show = (field: FieldProps, answers: string[], select: SelectProps = {}) =>
  function OneSelect() {
    return (
      <Box width="size-container-xsmall">
        <Field {...field}>
          <Select {...select}>
            {answers.map((answer) => (
              <option key={answer}>{answer}</option>
            ))}
          </Select>
        </Field>
      </Box>
    );
  };

const rooms = ['Blue room', 'Green room', 'Garden room'];

/** A select and its open list, in the order of the answers. */
const showOpen = (label: string, answers: string[]) =>
  function Open() {
    return (
      <Box width="size-container-xsmall">
        <Stack gap="spacing-component-small">
          <Select aria-label={label} placeholder={`Choose a ${label.toLowerCase()}`}>
            <option>{answers[0]}</option>
          </Select>
          <OpenList options={answers.map((answer) => ({ label: answer }))} />
        </Stack>
      </Box>
    );
  };

/** Two answers in a form, each with a green message or without one. */
const showTwo = (first?: string, second?: string) =>
  function TwoSelects() {
    return (
      <Box width="size-container-xsmall">
        <Stack gap="spacing-component-large">
          <Field label="Language" success={first}>
            <Select>
              <option>English</option>
            </Select>
          </Field>
          <Field label="Time zone" success={second}>
            <Select>
              <option>Lisbon</option>
            </Select>
          </Field>
        </Stack>
      </Box>
    );
  };

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Purpose: [
    {
      do: {
        show: () => (
          <RadioGroup legend="Pay" name="select-pair" value="monthly" onChange={nothing}>
            <Radio value="monthly">Every month</Radio>
            <Radio value="yearly">Every year</Radio>
          </RadioGroup>
        ),
        reason: 'With two answers, a radio shows both at once.',
      },
      dont: {
        show: show({ label: 'Pay' }, ['Every month', 'Every year']),
        reason: 'The second answer is hidden until people open the list.',
      },
    },
    {
      isStill: true,
      do: {
        show: () => (
          <Box width="size-container-xsmall">
            <Stack gap="spacing-component-small">
              <Combobox aria-label="City" options={toOptions('Lisbon', 'Lima')} inputValue="Li" />
              <OpenList options={toOptions('Lisbon', 'Lima')} current={0} />
            </Stack>
          </Box>
        ),
        reason: 'In a long list, a combobox lets people type two letters and pick.',
      },
      dont: {
        show: showOpen('City', ['Athens', 'Berlin', 'Boston', 'Cairo', 'Dakar']),
        reason: 'Forty cities in a select, and people scroll to find theirs.',
      },
    },
  ],
  'Names and answers': [
    {
      do: {
        show: show({ label: 'Size' }, ['Small', 'Medium', 'Large'], { defaultValue: 'Medium' }),
        reason: 'The name stays above, so people still see what they chose.',
      },
      dont: {
        show: () => (
          <Box width="size-container-xsmall">
            <Select aria-label="Size">
              <option>Medium</option>
            </Select>
          </Box>
        ),
        reason: 'Once people choose, “Medium” could be anything.',
      },
    },
    {
      do: {
        show: show({ label: 'Language' }, ['Danish', 'English'], { placeholder: 'Choose a language' }),
        reason: 'The hint shows that nothing is chosen yet.',
      },
      dont: {
        show: show({ label: 'Language' }, ['Danish', 'English']),
        reason: 'The first answer looks chosen, but nobody chose it.',
      },
    },
    {
      isStill: true,
      do: {
        show: showOpen('Size', ['S', 'M', 'L', 'XL']),
        reason: 'From small to large, people find their size at once.',
      },
      dont: {
        show: showOpen('Size', ['L', 'S', 'XL', 'M']),
        reason: 'Without an order, people have to read every line.',
      },
    },
  ],
  Feedback: [
    {
      do: {
        show: show({ label: 'Currency', hint: 'Set by your bank account.', readOnly: true }, ['Euro']),
        reason: 'The words below say why people can’t change it.',
      },
      dont: {
        show: show({ label: 'Currency', readOnly: true }, ['Euro']),
        reason: 'People see that it’s fixed, but not why, or where to change it.',
      },
    },
    {
      do: {
        show: show({ label: 'City', hint: 'Choose a country first.', disabled: true }, [], { placeholder: 'Choose a city' }),
        reason: 'It says what to do first, and then the field works.',
      },
      dont: {
        show: show({ label: 'City', disabled: true }, [], { placeholder: 'Choose a city' }),
        reason: 'It asks people to choose, but nothing happens when they press it.',
      },
      hasBox: true,
    },
    {
      do: {
        show: show({ label: 'Room', error: 'This room is taken. Choose another one.' }, rooms),
        reason: 'The answer stays, so people see what the message is about.',
      },
      dont: {
        show: show({ label: 'Room', error: 'This room is taken. Choose another one.' }, rooms, {
          placeholder: 'Choose a room',
        }),
        reason: 'The answer is gone, and people wonder which room is taken.',
      },
      hasBox: true,
    },
    {
      do: {
        show: showTwo(),
        reason: 'An answer is enough. Nobody doubts that it works.',
      },
      dont: {
        show: showTwo('Good choice.', 'Looks good.'),
        reason: 'With green on every field, nobody notices the one that matters.',
      },
      hasBox: true,
    },
  ],
};

export const content: PairGroups = {
  Hints: [
    {
      do: {
        show: show({ label: 'Month' }, ['January', 'February'], { placeholder: 'Choose a month' }),
        reason: '“Choose a month” is short, and says what to do.',
      },
      dont: {
        show: show({ label: 'Month' }, ['January', 'February'], { placeholder: 'Please select...' }),
        reason: '“Please select...” is polite, but it doesn’t say what to select.',
      },
    },
  ],
};
