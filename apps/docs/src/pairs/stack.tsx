import React from 'react';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Input } from '../../../../packages/components/src/Input';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair } from '../components/Pairs';
import '../samples/stack.css';

const FIELDS = ['Name', 'Email'];

const showFields = (between: string, inside: string) =>
  function Fields() {
    return (
      <Stack gap={between}>
        {FIELDS.map((name) => (
          <Stack key={name} gap={inside}>
            <Label size="small">{name}</Label>
            <Input aria-label={name} />
          </Stack>
        ))}
      </Stack>
    );
  };

const DAY = [
  ['Friday', '6 PM, dinner'],
  ['Saturday', '10 AM, museum'],
  ['Sunday', '9 AM, train home'],
];

function EvenDays(): React.ReactElement {
  return (
    <Stack gap="spacing-component-large">
      {DAY.map(([day, plan]) => (
        <Stack key={day} gap="spacing-component-xsmall">
          <Label>{day}</Label>
          <Paragraph>{plan}</Paragraph>
        </Stack>
      ))}
    </Stack>
  );
}

function UnevenDays(): React.ReactElement {
  return (
    <div className="docs-stack-uneven">
      {DAY.flatMap(([day, plan]) => [<Label key={day}>{day}</Label>, <Paragraph key={plan}>{plan}</Paragraph>])}
    </div>
  );
}

export default [
  {
    isFull: true,
    do: {
      show: showFields('spacing-layout-content-gap', 'spacing-component-xsmall'),
      reason: 'Each name is close to its field, so people see what belongs together.',
    },
    dont: {
      show: showFields('spacing-component-large', 'spacing-component-large'),
      reason: 'The same space everywhere. Is “Email” for the field above or below?',
    },
  },
  {
    isFull: true,
    do: { show: () => <EvenDays />, reason: 'One small space and one larger one, again and again.' },
    dont: { show: () => <UnevenDays />, reason: 'Every space is a bit different, and the list looks crooked.' },
  },
] satisfies Pair[];
