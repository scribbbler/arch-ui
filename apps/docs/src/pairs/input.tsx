import React from 'react';
import { ContentPasteIcon } from '@superuikit/icons/ContentPasteIcon';
import { HelpIcon } from '@superuikit/icons/HelpIcon';
import { HouseIcon } from '@superuikit/icons/HouseIcon';
import { LocationOnIcon } from '@superuikit/icons/LocationOnIcon';
import { QrCodeScannerIcon } from '@superuikit/icons/QrCodeScannerIcon';
import { WorkIcon } from '@superuikit/icons/WorkIcon';
import { Box } from '../../../../packages/components/src/Box';
import { Button } from '../../../../packages/components/src/Button';
import { FieldGroup, FormCounter } from '../../../../packages/components/src/FormControl';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input, type InputProps } from '../../../../packages/components/src/Input';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { Textarea } from '../../../../packages/components/src/Textarea';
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

const order = [
  ['Name', 'Omar Haddad'],
  ['Address', '12 Mill Lane, Berlin'],
  ['Delivery', 'Friday, March 12'],
];

/** A form that is on its way: the button is busy. */
const showSending = (isLocked: boolean) =>
  function Sending() {
    return (
      <Stack gap="spacing-component-large">
        <Field label="Name" disabled={isLocked}>
          <Input autoComplete="off" defaultValue="Ada Reed" />
        </Field>
        <Field label="Email" disabled={isLocked}>
          <Input autoComplete="off" defaultValue="ada@example.com" />
        </Field>
        <Inline>
          <Button isLoading loadingText="Sending…">
            Send
          </Button>
        </Inline>
      </Stack>
    );
  };

/** Two addresses, each with an icon in front. */
const showAddresses = (home: React.ReactNode, work: React.ReactNode) =>
  function Addresses() {
    return (
      <Stack gap="spacing-component-large">
        <Field label="Home address">
          <Input autoComplete="off" leftElement={home} defaultValue="12 Mill Lane" />
        </Field>
        <Field label="Work address">
          <Input autoComplete="off" leftElement={work} defaultValue="80 Station Road" />
        </Field>
      </Stack>
    );
  };

const pasteButton = <Button kind="secondary" shape="square" startEnhancer={<ContentPasteIcon />} aria-label="Paste" />;
const longMessage = 'Is the lamp still for sale? I could pick it up on Friday after work, around six.';
const longName = 'Maria Fernanda Oliveira dos Santos';

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Purpose: [
    {
      isFull: true,
      do: {
        show: () => (
          <Field label="Message to the seller">
            <Textarea defaultValue={longMessage} />
          </Field>
        ),
        reason: 'In a textarea, people see all that they wrote.',
      },
      dont: {
        show: show({ label: 'Message to the seller' }, { defaultValue: longMessage }),
        reason: 'Only a few words are in sight, so mistakes stay hidden.',
      },
    },
    {
      isFull: true,
      do: {
        show: show({ label: 'Customer number', readOnly: true }, { defaultValue: '4711' }),
        reason: 'Read-only: people can read the number, and copy it.',
      },
      dont: {
        show: show({ label: 'Customer number', disabled: true }, { defaultValue: '4711' }),
        reason: 'Disabled: the number is faded, and a keyboard can’t reach it.',
      },
      hasBox: true,
    },
    {
      isFull: true,
      do: {
        show: () => (
          <Stack gap="spacing-component-medium">
            {order.map(([name, answer]) => (
              <div key={name}>
                <Label size="small">{name}</Label>
                <Paragraph>{answer}</Paragraph>
              </div>
            ))}
          </Stack>
        ),
        reason: 'At the last step, plain rows are easy to check.',
      },
      dont: {
        show: () => (
          <Stack gap="spacing-component-large">
            {order.map(([name, answer]) => (
              <Field key={name} label={name} readOnly>
                <Input defaultValue={answer} />
              </Field>
            ))}
          </Stack>
        ),
        reason: 'A page full of gray fields looks like more work.',
      },
    },
  ],
  Placement: [
    {
      isFull: true,
      do: {
        show: show({ label: 'New password', hint: 'Use 8 letters or more.' }, { type: 'password', defaultValue: 'lake' }),
        reason: 'The rule stays in sight while people type.',
      },
      dont: {
        show: show({ label: 'New password' }, { type: 'password', placeholder: 'Use 8 letters or more' }),
        reason: 'The rule is gone after the first letter, and it’s pale before that.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => (
          <Box width="size-container-xxsmall">
            <Field label="Zip code">
              <Input autoComplete="off" inputMode="numeric" defaultValue="10115" />
            </Field>
          </Box>
        ),
        reason: 'A short field says that a short answer is enough.',
      },
      dont: {
        show: show({ label: 'Zip code' }, { inputMode: 'numeric', defaultValue: '10115' }),
        reason: 'With so much room left, people wonder what is missing.',
      },
    },
  ],
  'Signs and buttons': [
    {
      isFull: true,
      do: {
        show: show({ label: 'Price' }, { leftElement: '€', inputMode: 'decimal', defaultValue: '24' }),
        reason: 'The sign says that it’s about euros.',
      },
      dont: {
        show: show({ label: 'Price' }, { inputMode: 'decimal', defaultValue: '24' }),
        reason: 'Euros or dollars? And do people have to type the sign?',
      },
    },
    {
      isFull: true,
      do: {
        show: showAddresses(<HouseIcon />, <WorkIcon />),
        reason: 'A house and a bag help people see which is which.',
      },
      dont: {
        show: showAddresses(<LocationOnIcon />, <LocationOnIcon />),
        reason: 'The same icon in both fields says nothing.',
      },
    },
    {
      isFull: true,
      do: {
        show: () => (
          <Field label="Tracking number">
            <FieldGroup>
              <Input autoComplete="off" defaultValue="DE 4711 2041 8835 0926 7714 60" />
              {pasteButton}
            </FieldGroup>
          </Field>
        ),
        reason: 'One button leaves room for the answer.',
      },
      dont: {
        show: () => (
          <Field label="Tracking number">
            <FieldGroup>
              <Input autoComplete="off" defaultValue="DE 4711 2041 8835 0926 7714 60" />
              {pasteButton}
              <Button kind="secondary" shape="square" startEnhancer={<QrCodeScannerIcon />} aria-label="Scan" />
              <Button kind="secondary" shape="square" startEnhancer={<HelpIcon />} aria-label="Help" />
            </FieldGroup>
          </Field>
        ),
        reason: 'Three buttons leave room for half a number.',
      },
    },
    {
      isFull: true,
      do: {
        show: show({ label: 'Password' }, { type: 'password', revealable: true, defaultValue: 'blue-lake-9' }),
        reason: 'With the button, people can check what they typed.',
      },
      dont: {
        show: show({ label: 'Password' }, { type: 'password', defaultValue: 'blue-lake-9' }),
        reason: 'Only dots. After one wrong key, people start again.',
      },
    },
  ],
  Feedback: [
    {
      isFull: true,
      do: {
        show: show({ label: 'Full name' }, { defaultValue: longName }),
        reason: 'A long name is fine, and nobody has to shorten it.',
      },
      dont: {
        show: show(
          { label: 'Full name', end: <FormCounter count={longName.length} max={20} />, error: 'Make it shorter.' },
          { defaultValue: longName },
        ),
        reason: 'A limit tells some people that their own name is wrong.',
      },
      hasBox: true,
    },
    {
      isFull: true,
      do: {
        show: show({ label: 'Event title', end: <FormCounter count={18} max={60} /> }, { defaultValue: 'Summer in the park' }),
        reason: 'A title has to fit on a poster, so the counter helps.',
      },
      dont: {
        show: show({ label: 'Email', end: <FormCounter count={15} max={200} /> }, { defaultValue: 'ada@example.com' }),
        reason: 'Nobody writes an email address that long. The counter is only noise.',
      },
    },
    {
      isFull: true,
      do: {
        show: showSending(true),
        reason: 'While the form is sent, nobody can change an answer.',
      },
      dont: {
        show: showSending(false),
        reason: 'People keep typing, and their change is lost.',
      },
      hasBox: true,
    },
  ],
};
