import React from 'react';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { PaymentCard } from '../../../../packages/components/src/PaymentCard';
import { PaymentCardCode } from '../../../../packages/components/src/PaymentCardCode';
import { PaymentCardExpiry } from '../../../../packages/components/src/PaymentCardExpiry';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import { Field } from '../samples/form-field';
import { CardFields } from '../samples/payment-card';

const showNumber = (number: string, error?: string) =>
  function CardNumber() {
    return (
      <Field label="Card number" error={error}>
        <PaymentCard defaultValue={number} />
      </Field>
    );
  };

/** A card that is saved in an account. */
const showSaved = (number: string) =>
  function SavedCard() {
    return (
      <Box border="color-border-default" radius="radius-component-large" padding="spacing-component-medium">
        <Stack gap="spacing-component-small">
          <Label>Your card</Label>
          <Paragraph>{number}</Paragraph>
          <Inline>
            <Button kind="secondary" size="small">
              Change card
            </Button>
          </Inline>
        </Stack>
      </Box>
    );
  };

const name = (
  <Field label="Name on the card">
    <Input autoComplete="off" />
  </Field>
);

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [
  {
    isFull: true,
    isStill: true,
    do: {
      show: showNumber('42'),
      reason: 'People are still typing. A message can wait until they leave the field.',
    },
    dont: {
      show: showNumber('42', 'This card number is too short.'),
      reason: 'It’s red after two digits, when nobody has made a mistake.',
    },
  },
  {
    isFull: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-large">
          <Field label="Card">
            <CardFields />
          </Field>
          {name}
        </Stack>
      ),
      reason: 'Number, date and code stand together, as on the card.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-large">
          <Field label="Card number">
            <PaymentCard />
          </Field>
          {name}
          <Field label="Expiry date">
            <PaymentCardExpiry />
          </Field>
          <Field label="Security code">
            <PaymentCardCode />
          </Field>
        </Stack>
      ),
      reason: 'Four fields for one card, and the name stands in the middle of it.',
    },
  },
  {
    isFull: true,
    do: {
      show: showSaved('Visa, ending in 4242'),
      reason: 'The last four digits are enough to know which card it is.',
    },
    dont: {
      show: showSaved('Visa 4242 4242 4242 4242'),
      reason: 'The whole number is there for everyone who walks by.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  'Error messages': [
    {
      isFull: true,
      do: {
        show: () => (
          <Field label="Card" error="Your bank said no. Try another card.">
            <CardFields start="4111111111111111" />
          </Field>
        ),
        reason: 'People know who said no, and what they can do.',
      },
      dont: {
        show: () => (
          <Field label="Card" error="Transaction declined">
            <CardFields start="4111111111111111" />
          </Field>
        ),
        reason: 'It’s bank language. Who declined it, and what now?',
      },
    },
  ],
};
