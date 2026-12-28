import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { CountryPicker } from '../../../../packages/components/src/CountryPicker';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Select } from '../../../../packages/components/src/Select';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import { Field } from '../samples/form-field';

/** The address people gave one step before, and what the next step asks. */
const showNextStep = (question?: React.ReactNode) =>
  function NextStep() {
    return (
      <Stack gap="spacing-component-large">
        <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-medium">
          <Label size="small">Your address</Label>
          <Paragraph>12 Mill Lane, Porto, Portugal</Paragraph>
        </Box>
        {question}
        <Field label="Delivery">
          <Select>
            <option>Tomorrow</option>
          </Select>
        </Field>
      </Stack>
    );
  };

const languages = (
  <Field label="Language">
    <Select>
      <option>French</option>
    </Select>
  </Field>
);

export default [
  {
    isFull: true,
    do: {
      show: () => (
        <Field label="Country">
          <CountryPicker defaultValue="PT" />
        </Field>
      ),
      reason: 'In a Portuguese shop, Portugal is there, and most people go on.',
    },
    dont: {
      show: () => (
        <Field label="Country">
          <CountryPicker />
        </Field>
      ),
      reason: 'Everyone has to search for the same country.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: showNextStep(),
      reason: 'The address has the country already, so the next step doesn’t ask.',
    },
    dont: {
      show: showNextStep(
        <Field label="Country">
          <CountryPicker />
        </Field>,
      ),
      reason: 'People gave the answer a moment ago. Did it get lost?',
    },
    hasBox: true,
  },
  {
    isFull: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-large">
          {languages}
          <Field label="Country">
            <CountryPicker defaultValue="CA" />
          </Field>
        </Stack>
      ),
      reason: 'Someone in Canada can read French. Two questions, two answers.',
    },
    dont: {
      show: () => (
        <Field label="Language">
          <CountryPicker defaultValue="FR" />
        </Field>
      ),
      reason: 'France isn’t a language, and many who speak French live somewhere else.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Labels: [
    {
      isFull: true,
      do: {
        show: () => (
          <Field label="Country of delivery">
            <CountryPicker />
          </Field>
        ),
        reason: 'It’s clear which country you mean.',
      },
      dont: {
        show: () => (
          <Field label="Country">
            <CountryPicker placeholder="Choose" />
          </Field>
        ),
        reason: 'Where they live, where they were born, or where the order goes?',
      },
    },
  ],
};
