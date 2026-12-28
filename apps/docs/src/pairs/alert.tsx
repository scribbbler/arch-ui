import React from 'react';
import { Alert, type AlertProps } from '../../../../packages/components/src/Alert';
import { Box } from '../../../../packages/components/src/Box';
import { FormControl, FormErrorMessage, FormLabel } from '../../../../packages/components/src/FormControl';
import { Input } from '../../../../packages/components/src/Input';
import { Label } from '../../../../packages/components/src/Label';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import { nothing } from '../components/Anatomy/types';
import { ExampleBadge } from '../components/ExampleBadge';
import type { Pair, PairGroups } from '../components/Pairs';

const show = (...alerts: AlertProps[]) =>
  function Alerts() {
    return (
      <Stack gap="spacing-component-small">
        {alerts.map((alert, index) => (
          <Alert key={index} {...alert} />
        ))}
      </Stack>
    );
  };

const warningBadge = <ExampleBadge name="warning" size={40} />;

const box = (words: string) => (
  <Box
    border="color-border-default"
    radius="radius-component-medium"
    padding="spacing-component-medium"
  >
    <Paragraph size="small">{words}</Paragraph>
  </Box>
);

const oldCard = <Alert variant="warning" title="Your Visa card runs out this month" />;

const showSettings = (isAtCards: boolean) =>
  function Settings() {
    return (
      <Stack gap="spacing-component-medium">
        {!isAtCards && oldCard}
        <Label>Address</Label>
        {box('8 Canal Street, Amsterdam')}
        <Label>Cards</Label>
        {isAtCards && oldCard}
        {box('Visa, ending in 4242')}
      </Stack>
    );
  };

const showPhone = (isStillThere: boolean) =>
  function Phone() {
    return (
      <Stack gap="spacing-component-medium">
        {isStillThere && <Alert variant="warning" title="Add a phone number" />}
        <FormControl>
          <FormLabel>Phone number</FormLabel>
          <Input defaultValue="+31 20 555 0142" />
        </FormControl>
      </Stack>
    );
  };

const showName = (isAtField: boolean) =>
  function Name() {
    return (
      <Stack gap="spacing-component-medium">
        {!isAtField && <Alert variant="danger" title="Add a last name" />}
        <FormControl>
          <FormLabel>First name</FormLabel>
          <Input defaultValue="Ada" />
        </FormControl>
        <FormControl invalid={isAtField}>
          <FormLabel>Last name</FormLabel>
          <Input />
          <FormErrorMessage>{isAtField ? 'Add a last name' : null}</FormErrorMessage>
        </FormControl>
      </Stack>
    );
  };

const full = { variant: 'warning', title: 'Your storage is full', description: 'New photos don’t upload.' } as const;
const shipping = 'Orders before 3 PM go out today';

/** Most examples here are gray or have thin lines, so all of them get the box. */
export const hasBox = true;

export default [] satisfies Pair[];

export const groups: PairGroups = {
  Purpose: [
    {
      isFull: true,
      do: {
        show: show({ variant: 'warning', title: 'Two files didn’t upload' }),
        reason: 'One alert says everything.',
      },
      dont: {
        show: show(
          { variant: 'warning', title: 'A file didn’t upload' },
          { variant: 'warning', title: 'Another file didn’t upload' },
        ),
        reason: 'With two alerts, people read neither.',
      },
    },
    {
      isFull: true,
      isStill: true,
      do: { show: showPhone(false), reason: 'The number is there, so the message is gone.' },
      dont: {
        show: showPhone(true),
        reason: 'The number is there, but the alert stays. Soon nobody reads alerts here.',
      },
    },
  ],
  Buttons: [
    {
      isFull: true,
      do: {
        show: show({ ...full, actionText: 'Free up space', onAction: nothing }),
        reason: 'One press, and people can fix it.',
      },
      dont: { show: show(full), reason: 'People read bad news, and then have to search for a way out.' },
    },
  ],
  Placement: [
    {
      isFull: true,
      do: { show: showSettings(true), reason: 'The message is right above the card it is about.' },
      dont: { show: showSettings(false), reason: 'At the top, it looks as if the address is wrong.' },
    },
    {
      isFull: true,
      do: { show: showName(true), reason: 'The message is where people have to type.' },
      dont: { show: showName(false), reason: 'People read it at the top, and then look for the field.' },
    },
  ],
  Icons: [
    {
      isFull: true,
      do: {
        show: show(
          { variant: 'danger', title: 'Your payment failed' },
          { variant: 'warning', title: 'Your plan ends on Friday' },
        ),
        reason: 'Both have an icon, so they belong together.',
      },
      dont: {
        show: show(
          { variant: 'danger', title: 'Your payment failed' },
          { variant: 'warning', title: 'Your plan ends on Friday', illustration: warningBadge },
        ),
        reason: 'The larger badge makes the second one look more urgent, and it isn’t.',
      },
    },
  ],
  Color: [
    {
      isFull: true,
      do: {
        show: show(
          { variant: 'danger', emphasis: 'strong', title: 'Your last payment failed' },
          { variant: 'info', title: 'Your next invoice comes in June' },
        ),
        reason: 'The strong one stands out, so people read it first.',
      },
      dont: {
        show: show(
          { variant: 'danger', emphasis: 'strong', title: 'Your last payment failed' },
          { variant: 'info', emphasis: 'strong', title: 'Your next invoice comes in June' },
        ),
        reason: 'Both are loud, so none stands out.',
      },
    },
    {
      isFull: true,
      do: { show: show({ variant: 'info', title: shipping }), reason: 'Blue is for things that are good to know.' },
      dont: { show: show({ variant: 'danger', title: shipping }), reason: 'Red scares people, and nothing is wrong.' },
    },
  ],
};

export const content: PairGroups = {
  'Title and message': [
    {
      isFull: true,
      do: {
        show: show({ variant: 'danger', title: 'Your card was declined', description: 'Use another card to pay.' }),
        reason: 'People know what happened, and what to do.',
      },
      dont: {
        show: show({ variant: 'danger', title: 'Error 402', description: 'Your request could not be processed.' }),
        reason: 'The number means nothing to them, and there is no way out.',
      },
    },
  ],
};
