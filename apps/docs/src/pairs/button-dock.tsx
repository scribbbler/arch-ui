import React from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { ButtonDock } from '../../../../packages/components/src/ButtonDock';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Input } from '../../../../packages/components/src/Input';
import { Paragraph } from '../../../../packages/components/src/Paragraph';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';
import { GroceryList, Screen } from '../samples/button-dock';

const main = (label: string) => <Button fullWidth>{label}</Button>;
const other = (label: string) => (
  <Button kind="secondary" fullWidth>
    {label}
  </Button>
);

const order = <ButtonDock position="sticky" primaryAction={main('Order, €32.40')} />;

const roomText = <Paragraph>A quiet room with a desk, a balcony and a view of the harbor.</Paragraph>;

/** A dock with a note above a button, below a list. */
const showNote = (note: string) => () => (
  <Screen bar={<ButtonDock position="sticky" note={note} primaryAction={main('Book this room')} />}>
    <RoomPage />
  </Screen>
);

const RoomPage = () => (
  <Stack gap="spacing-component-medium">
    {roomText}
    <Paragraph>Breakfast is from 7 to 10. You can leave your bike in the yard.</Paragraph>
    <Paragraph>The tram to the center stops in front of the house.</Paragraph>
  </Stack>
);

export default [
  {
    isStill: true,
    isFull: true,
    do: {
      show: () => (
        <Screen bar={order}>
          <GroceryList />
        </Screen>
      ),
      reason: 'The list is long, and people can order from anywhere in it.',
    },
    dont: {
      show: () => (
        <Screen bar={<ButtonDock position="sticky" primaryAction={main('Save')} />}>
          <FormControl>
            <FormLabel>Your name</FormLabel>
            <Input defaultValue="Ada Reed" />
          </FormControl>
        </Screen>
      ),
      reason: 'Everything fits on the screen. A button below the field is closer.',
    },
  },
  {
    isStill: true,
    isFull: true,
    do: {
      show: () => (
        <Screen
          hasAnyHeight
          bar={
            <ButtonDock
              position="sticky"
              primaryAction={main('Save event')}
              secondaryAction={other('Copy event')}
              dismissAction={
                <Button kind="dangerTertiary" fullWidth>
                  Delete event
                </Button>
              }
            />
          }
        >
          <Paragraph>Team lunch, Friday at noon</Paragraph>
        </Screen>
      ),
      reason: 'The red one is far from the button people press all day.',
    },
    dont: {
      show: () => (
        <Screen
          hasAnyHeight
          bar={
            <ButtonDock
              position="sticky"
              primaryAction={main('Save event')}
              secondaryAction={
                <Button kind="dangerTertiary" fullWidth>
                  Delete event
                </Button>
              }
              dismissAction={other('Copy event')}
            />
          }
        >
          <Paragraph>Team lunch, Friday at noon</Paragraph>
        </Screen>
      ),
      reason: 'Right below “Save event”, one slip deletes it.',
    },
  },
  {
    isStill: true,
    isFull: true,
    do: {
      show: () => (
        <Screen
          bar={
            <ButtonDock
              position="sticky"
              primaryAction={main('Book this room')}
              secondaryAction={other('Ask a question')}
            />
          }
        >
          <RoomPage />
        </Screen>
      ),
      reason: 'Two buttons are a clear choice, and the page stays in sight.',
    },
    dont: {
      show: () => (
        <Screen
          bar={
            <ButtonDock
              position="sticky"
              primaryAction={main('Book this room')}
              secondaryAction={other('Ask a question')}
              moreActions={other('Share')}
              dismissAction={other('Save for later')}
            />
          }
        >
          <RoomPage />
        </Screen>
      ),
      reason: 'Four buttons cover most of the page on a phone.',
    },
  },
  {
    isStill: true,
    isFull: true,
    do: {
      show: () => (
        <Screen
          hasAnyHeight
          bar={<ButtonDock position="sticky" primaryAction={main('Pay')} secondaryAction={other('Back to cart')} />}
        >
          <Paragraph>Total: €48.00</Paragraph>
        </Screen>
      ),
      reason: 'The same height and the same edges look calm.',
    },
    dont: {
      show: () => (
        <Screen
          hasAnyHeight
          bar={
            <ButtonDock
              position="sticky"
              primaryAction={<Button size="large">Pay</Button>}
              secondaryAction={
                <Button kind="secondary" size="xsmall">
                  Back to cart
                </Button>
              }
            />
          }
        >
          <Paragraph>Total: €48.00</Paragraph>
        </Screen>
      ),
      reason: 'Two sizes look like a mistake, and the small one is hard to press.',
    },
  },
  {
    isStill: true,
    isFull: true,
    do: {
      show: () => (
        <Screen isAtEnd bar={order}>
          <GroceryList />
        </Screen>
      ),
      reason: 'At the end of the list, the last item is free.',
    },
    dont: {
      show: () => (
        <Screen isAtEnd isOver bar={order}>
          <GroceryList />
        </Screen>
      ),
      reason: 'The bar covers the last item, and scrolling doesn’t help.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Notes: [
    {
      isStill: true,
      isFull: true,
      do: { show: showNote('Free to cancel until Friday'), reason: 'One line helps people decide.' },
      dont: {
        show: showNote(
          'You can cancel at no cost until Friday at 6 PM. After that, we keep the price of the first night. If you don’t arrive, we keep the full price. Ask us about groups.',
        ),
        reason: 'So many rules hide the page behind them.',
      },
    },
  ],
};
