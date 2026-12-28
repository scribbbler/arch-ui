import React from 'react';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { ProgressSteps, type ProgressStepsProps } from '../../../../packages/components/src/ProgressSteps';
import { Stack } from '../../../../packages/components/src/Stack';
import { Tabs } from '../../../../packages/components/src/Tabs';
import type { Pair, PairGroups } from '../components/Pairs';

const steps = (name: string, currentStep: number, labels: string[], props: Partial<ProgressStepsProps> = {}) => (
  <ProgressSteps aria-label={name} currentStep={currentStep} steps={labels.map((label) => ({ label }))} {...props} />
);

const LIBRARY_CARD = ['Name', 'Photo', 'Rules', 'Fee', 'Date'];

const showCount = (first: string[]) =>
  function Count() {
    return (
      <Stack gap="spacing-component-xlarge">
        <Stack gap="spacing-component-small">
          <Paragraph size="small" color="color-text-subtle">
            At the start
          </Paragraph>
          {steps('Library card, at the start', 0, first, { marker: 'dot' })}
        </Stack>
        <Stack gap="spacing-component-small">
          <Paragraph size="small" color="color-text-subtle">
            A few minutes later
          </Paragraph>
          {steps('Library card, later', 2, LIBRARY_CARD, { marker: 'dot' })}
        </Stack>
      </Stack>
    );
  };

const showPayment = (description?: string) => () => (
  <ProgressSteps
    aria-label="Order"
    orientation="vertical"
    currentStep={2}
    steps={[{ label: 'Address' }, { label: 'Delivery' }, { label: 'Payment', hasError: true, description }]}
  />
);

const SECTIONS = ['Profile', 'Photos', 'Friends'];

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    do: {
      show: () => steps('Moving house', 1, ['Rooms', 'Boxes', 'Date', 'Pay']),
      reason: 'With four steps, people like to see what is coming.',
    },
    dont: {
      show: () => steps('Newsletter', 0, ['Name', 'Done']),
      reason: 'It’s one short form. The steps make it look longer.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: { show: showCount(LIBRARY_CARD), reason: 'Five at the start, and still five later.' },
    dont: {
      show: showCount(['Name', 'Photo', 'Date']),
      reason: 'People were almost done. Now two more steps are in the way.',
    },
  },
  {
    isFull: true,
    do: {
      show: showPayment('Card declined. Try another one.'),
      reason: 'The step says what is wrong and what to do.',
    },
    dont: { show: showPayment(), reason: 'People see red, and have to guess why.' },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <Tabs
          aria-label="Ada Reed"
          tabs={SECTIONS.map((label) => ({ label, value: label, content: `${label} of Ada Reed` }))}
        />
      ),
      reason: 'Tabs let people go to any of them.',
    },
    dont: {
      show: () => steps('Ada Reed', 0, SECTIONS),
      reason: 'It looks as if people have to finish their profile before they see photos.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'Step names': [
    {
      isFull: true,
      do: { show: () => steps('Order', 1, ['Address', 'Delivery', 'Payment']), reason: 'One word each, and all fit on one line.' },
      dont: {
        show: () => steps('Order', 1, ['Enter your address', 'Choose a delivery option', 'Enter your payment details']),
        reason: 'Long names take three lines, and nobody reads them.',
      },
    },
  ],
};
