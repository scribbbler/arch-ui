import React from 'react';
import { AddIcon } from '@superuikit/icons/AddIcon';
import { EuroIcon } from '@superuikit/icons/EuroIcon';
import { Button } from '../../../../packages/components/src/Button';
import { FieldGroup, FormCounter } from '../../../../packages/components/src/FormControl';
import { Grid } from '../../../../packages/components/src/Grid';
import { Input, type InputProps } from '../../../../packages/components/src/Input';
import { PaymentCard } from '../../../../packages/components/src/PaymentCard';
import { PaymentCardCode } from '../../../../packages/components/src/PaymentCardCode';
import { PaymentCardExpiry } from '../../../../packages/components/src/PaymentCardExpiry';
import { Stack } from '../../../../packages/components/src/Stack';
import { Field, type FieldProps } from '../samples/form-field';
import type { Pair, PairGroups } from '../components/Pairs';

/** One field with an input. */
const show = (field: FieldProps, input: InputProps = {}) =>
  function OneField() {
    return (
      <Field {...field}>
        <Input autoComplete="off" {...input} />
      </Field>
    );
  };

/** Fields right below each other, as in a form. */
const showForm = (...fields: FieldProps[]) =>
  function Form() {
    return (
      <Stack gap="spacing-component-large">
        {fields.map((field) => (
          <Field key={field.label} {...field}>
            <Input autoComplete="off" />
          </Field>
        ))}
      </Stack>
    );
  };

const showAddress = (columns: number, fields: [string, string][]) =>
  function Address() {
    return (
      <Grid columns={columns} gap="spacing-component-small">
        {fields.map(([label, value]) => (
          <Field key={label} label={label}>
            <Input autoComplete="off" defaultValue={value} />
          </Field>
        ))}
      </Grid>
    );
  };

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Hierarchy: [
    {
      isFull: true,
      do: {
        show: showForm({ label: 'Name' }, { label: 'Email' }, { label: 'Address' }, { label: 'Company', optional: true }),
        reason: 'Most fields are needed, so only the one that people can skip has a mark.',
      },
      dont: {
        show: showForm(
          { label: 'Name', required: true },
          { label: 'Email', required: true },
          { label: 'Address', required: true },
          { label: 'Company' },
        ),
        reason: 'Red stars everywhere, and nobody notices the field without one.',
      },
    },
    {
      isFull: true,
      do: {
        show: show({ label: 'Price per night' }, { leftElement: '€', defaultValue: '85' }),
        reason: 'One sign is enough, and the answer has all the room.',
      },
      dont: {
        show: () => (
          <Field label="Price per night">
            <FieldGroup>
              <Input leftElement={<EuroIcon />} rightElement="EUR" clearable defaultValue="85" />
              <Button kind="secondary" shape="square" startEnhancer={<AddIcon />} aria-label="Add a price" />
            </FieldGroup>
          </Field>
        ),
        reason: 'An icon, a sign, a cross and a button: the answer gets lost between them.',
      },
    },
  ],
  Placement: [
    {
      isFull: true,
      do: {
        show: show({ label: 'Work email' }, { defaultValue: 'ada@example.com' }),
        reason: 'The name stays above the field, also when people check their answers.',
      },
      dont: {
        show: () => (
          <Stack gap="spacing-component-large">
            <Input aria-label="Work email" placeholder="Work email" />
            <Input aria-label="Private email" defaultValue="ada@example.com" />
          </Stack>
        ),
        reason: 'A name inside the field is gone after the first letter. Which email is this?',
      },
    },
    {
      isFull: true,
      do: {
        show: show({ label: 'Phone number', hint: 'Only for questions about your order.' }, { defaultValue: '912' }),
        reason: 'The help stays while people type.',
      },
      dont: {
        show: show({ label: 'Phone number' }, { placeholder: 'Only for questions about your order' }),
        reason: 'Words inside the field are gone once people type.',
      },
    },
    {
      isFull: true,
      do: {
        show: showAddress(2, [
          ['Zip code', '10115'],
          ['City', 'Berlin'],
        ]),
        reason: 'Two short answers fit beside each other, also on a phone.',
      },
      dont: {
        show: showAddress(4, [
          ['Street', 'Mill Lane'],
          ['No.', '12'],
          ['Zip', '10115'],
          ['City', 'Berlin'],
        ]),
        reason: 'With four in a row, people can’t read what they typed.',
      },
    },
  ],
  Feedback: [
    {
      isFull: true,
      isStill: true,
      do: {
        show: show({ label: 'Email' }, { defaultValue: 'm' }),
        reason: 'People are still typing. The message can wait until they leave the field.',
      },
      dont: {
        show: show({ label: 'Email', error: 'Add the @ sign, like mia@example.com.' }, { defaultValue: 'm' }),
        reason: 'After one letter it’s already red, as if people did something wrong.',
      },
      hasBox: true,
    },
    {
      isFull: true,
      do: {
        show: show({ label: 'Email', error: 'Add the @ sign, like mia@example.com.' }, { defaultValue: 'mia.example.com' }),
        reason: 'One message, right below the field. There is one thing to read.',
      },
      dont: {
        show: show(
          {
            label: 'Email',
            end: <FormCounter count={15} max={80} />,
            hint: 'Write it like mia@example.com.',
            error: 'Add the @ sign, like mia@example.com.',
          },
          { defaultValue: 'mia.example.com' },
        ),
        reason: 'A counter, a hint and an error compete, and two of them say the same.',
      },
      hasBox: true,
    },
    {
      isFull: true,
      do: {
        show: () => (
          <Field label="Card" error="This card has expired. Try another one.">
            <FieldGroup>
              <PaymentCard defaultValue="4242424242424242" />
              <PaymentCardExpiry defaultValue="0324" />
              <PaymentCardCode defaultValue="123" />
            </FieldGroup>
          </Field>
        ),
        reason: 'The fields make one answer, so one message below them is enough.',
      },
      dont: {
        show: () => (
          <Stack gap="spacing-component-medium">
            <Field label="Card" error="Check the number.">
              <PaymentCard defaultValue="4242424242424242" />
            </Field>
            <Grid columns={2} gap="spacing-component-small">
              <Field label="Expiry date" error="Check the expiry date.">
                <PaymentCardExpiry defaultValue="0324" />
              </Field>
              <Field label="Security code" error="Check the code.">
                <PaymentCardCode defaultValue="123" />
              </Field>
            </Grid>
          </Stack>
        ),
        reason: 'Three messages for one problem, and none says what it is.',
      },
      hasBox: true,
    },
    {
      isFull: true,
      do: {
        show: show({ label: 'City', hint: 'Choose a country first.', disabled: true }),
        reason: 'The words below say why it’s gray, and what to do.',
      },
      dont: {
        show: show({ label: 'City', disabled: true }),
        reason: 'A gray field without a word looks broken.',
      },
      hasBox: true,
    },
  ],
};

export const content: PairGroups = {
  Labels: [
    {
      isFull: true,
      do: { show: show({ label: 'Phone' }), reason: 'One to three words are read at a glance.' },
      dont: {
        show: show({ label: 'Please enter your phone number:' }),
        reason: 'A whole sentence for one word. In a long form, that adds up.',
      },
    },
  ],
  'Error messages': [
    {
      isFull: true,
      do: {
        show: show({ label: 'Email', error: 'Add the end of the address, such as .com.' }, { defaultValue: 'mia@example' }),
        reason: 'It says what to do, so people can fix it at once.',
      },
      dont: {
        show: show({ label: 'Email', error: 'Invalid email.' }, { defaultValue: 'mia@example' }),
        reason: 'It says that something is wrong, and people have to find out what.',
      },
      hasBox: true,
    },
    {
      isFull: true,
      do: {
        show: show(
          { label: 'New password', error: 'Use 8 letters or more, and a number.' },
          { type: 'password', defaultValue: 'lake' },
        ),
        reason: 'One message names all that is missing, so people fix it in one go.',
      },
      dont: {
        show: show({ label: 'New password', error: 'Use 8 letters or more.' }, { type: 'password', defaultValue: 'lake' }),
        reason: 'People make it longer, and only then hear that it also needs a number.',
      },
      hasBox: true,
    },
  ],
};
