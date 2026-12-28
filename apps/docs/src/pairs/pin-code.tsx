import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { Inline } from '../../../../packages/components/src/Inline';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { PinCode, type PinCodeProps } from '../../../../packages/components/src/PinCode';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import { Field, type FieldProps } from '../samples/form-field';

/** One code, small enough for six boxes in a row. Below it is room for a button. */
const show = (field: FieldProps, pin: PinCodeProps = {}, below?: React.ReactNode) =>
  function OneCode() {
    return (
      <Stack gap="spacing-component-medium">
        <Field {...field}>
          <PinCode size="small" length={6} {...pin} />
        </Field>
        {below}
      </Stack>
    );
  };

const digits = ['2', '4', '6', '8', '7', '0'];

export default [
  {
    isFull: true,
    do: {
      show: show({ label: 'Code from your message' }, { defaultValue: '246810' }),
      reason: 'People can compare the digits with their message.',
    },
    dont: {
      show: show({ label: 'Code from your message' }, { defaultValue: '246810', mask: true }),
      reason: 'Only dots, so nobody can find the wrong digit. Hide only a secret, like a PIN.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: show({ label: 'Code from your message', error: 'That code doesn’t match. Try again.' }, { defaultValue: '246870' }),
      reason: 'The whole code is red, with one message below.',
    },
    dont: {
      show: () => (
        <Field label="Code from your message" error="The fifth digit is wrong.">
          <div className="superui-pincode superui-pincode--small">
            <div className="superui-pincode__digits">
              {digits.map((digit, index) => (
                <span key={index} className={index === 4 ? 'superui-pincode--error' : undefined}>
                  <input className="superui-pincode__input" aria-label={`Digit ${index + 1}`} defaultValue={digit} />
                </span>
              ))}
            </div>
          </div>
        </Field>
      ),
      reason: 'One red box helps a stranger to guess the code, digit by digit.',
    },
    hasBox: true,
  },
  {
    isFull: true,
    do: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <Paragraph>Your code is 246810.</Paragraph>
          <Field label="Code from your message">
            <PinCode size="small" length={6} />
          </Field>
        </Stack>
      ),
      reason: 'Six digits, six boxes. People see when they are done.',
    },
    dont: {
      show: () => (
        <Stack gap="spacing-component-medium">
          <Paragraph>Your code is 246810.</Paragraph>
          <Field label="Code from your message">
            <PinCode size="small" length={4} />
          </Field>
        </Stack>
      ),
      reason: 'Six digits don’t fit in four boxes. Is it the wrong code?',
    },
  },
  {
    isFull: true,
    do: {
      show: show(
        { label: 'Code from your message' },
        {},
        <Inline>
          <Button kind="secondary" size="small">
            Send a new code
          </Button>
        </Inline>,
      ),
      reason: 'When no message comes, there is a way on right below.',
    },
    dont: {
      show: show({ label: 'Code from your message' }),
      reason: 'No message, no button, and no way in.',
    },
    hasBox: true,
  },
] satisfies Pair[];

export const content: PairGroups = {
  Labels: [
    {
      isFull: true,
      do: {
        show: show({ label: 'Code from your email', hint: 'We sent it to mia@example.com.' }),
        reason: 'People know where to look, and see if the address is right.',
      },
      dont: {
        show: show({ label: 'Enter code' }),
        reason: 'Which code? People search in their messages, their email and their apps.',
      },
    },
  ],
};
