import React from 'react';
import { PhoneInput, type PhoneInputProps } from '../../../../packages/components/src/PhoneInput';
import type { Pair, PairGroups } from '../components/Pairs';
import { Field, type FieldProps } from '../samples/form-field';

/** One phone number, with its name and messages. */
const show = (field: FieldProps, phone: PhoneInputProps) =>
  function OnePhone() {
    return (
      <Field {...field}>
        <PhoneInput {...phone} />
      </Field>
    );
  };

export default [
  {
    isFull: true,
    do: {
      show: show({ label: 'Phone number' }, { defaultCountry: 'NL' }),
      reason: 'In a Dutch shop, +31 is there, and people only type their number.',
    },
    dont: {
      show: show({ label: 'Phone number' }, { defaultCountry: 'AF' }),
      reason: 'It starts with the first country from A to Z, so almost everyone has to change it.',
    },
  },
  {
    isFull: true,
    isStill: true,
    do: {
      show: show({ label: 'Phone number' }, { defaultCountry: 'IS', defaultValue: '5550123' }),
      reason: 'Seven digits are right in Iceland, so the field takes them.',
    },
    dont: {
      show: show(
        { label: 'Phone number', error: 'A phone number has 10 digits.' },
        { defaultCountry: 'IS', defaultValue: '5550123' },
      ),
      reason: 'A rule from one country says no to a number that works.',
    },
    hasBox: true,
  },
] satisfies Pair[];

export const content: PairGroups = {
  Hints: [
    {
      isFull: true,
      do: {
        show: show(
          { label: 'Phone number', hint: 'We only call if the driver can’t find you.' },
          { defaultCountry: 'NL' },
        ),
        reason: 'People know why you ask, and when you will call.',
      },
      dont: {
        show: show({ label: 'Phone', required: true }, { defaultCountry: 'NL' }),
        reason: 'A red star says that they have to, but not why.',
      },
    },
  ],
  'Error messages': [
    {
      isFull: true,
      do: {
        show: show(
          { label: 'Phone number', error: 'Check your number. It looks too short.' },
          { defaultCountry: 'NL', defaultValue: '6123' },
        ),
        reason: 'It says what looks wrong, so people know where to look.',
      },
      dont: {
        show: show({ label: 'Phone number', error: 'Invalid phone number' }, { defaultCountry: 'NL', defaultValue: '6123' }),
        reason: 'It says no, and people have to find the mistake on their own.',
      },
      hasBox: true,
    },
  ],
};
