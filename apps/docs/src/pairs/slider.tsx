import React, { useState } from 'react';
import { Button } from '../../../../packages/components/src/Button';
import { FormControl, FormLabel } from '../../../../packages/components/src/FormControl';
import { Inline } from '../../../../packages/components/src/Inline';
import { Input } from '../../../../packages/components/src/Input';
import { Paragraph, type ParagraphProps } from '../../../../packages/components/src/Paragraph';
import { Slider, type SliderProps } from '../../../../packages/components/src/Slider';
import { Stack } from '../../../../packages/components/src/Stack';
import type { Pair, PairGroups } from '../components/Pairs';

const show = (label: string, props: SliderProps) => () => (
  <FormControl>
    <FormLabel>{label}</FormLabel>
    <Slider {...props} />
  </FormControl>
);

const euros = (value: number): string => `€${value}`;
const SIZES: ParagraphProps['size'][] = ['xsmall', 'small', 'medium', 'large'];

/** A line of text that grows with the slider, or that waits for a button. */
function TextSize({ isSlow = false }: { isSlow?: boolean }): React.ReactElement {
  const [wanted, setWanted] = useState(3);
  const [saved, setSaved] = useState(isSlow ? 1 : 3);
  return (
    <Stack gap="spacing-component-large">
      <FormControl>
        <FormLabel>Text size</FormLabel>
        <Slider
          min={0}
          max={3}
          value={wanted}
          onChange={(next) => {
            setWanted(next);
            if (!isSlow) setSaved(next);
          }}
          aria-valuetext={['Small', 'Normal', 'Large', 'Very large'][wanted]}
        />
      </FormControl>
      <Paragraph size={SIZES[saved]}>The train leaves at noon.</Paragraph>
      {isSlow && (
        <Inline>
          <Button size="small" onClick={() => setSaved(wanted)}>
            Save
          </Button>
        </Inline>
      )}
    </Stack>
  );
}

/** A slider with a field beside it. Both change the same price. */
function Price(): React.ReactElement {
  const [price, setPrice] = useState(150);
  return (
    <Stack gap="spacing-component-medium">
      <FormControl>
        <FormLabel>Highest price per night</FormLabel>
        <Slider max={500} value={price} onChange={setPrice} formatValue={euros} />
      </FormControl>
      <Input
        aria-label="Highest price in euros"
        inputMode="numeric"
        leftElement="€"
        value={String(price)}
        onChange={(event) => setPrice(Math.min(500, Number(event.target.value.replace(/\D/g, ''))))}
      />
    </Stack>
  );
}

export default [
  {
    isFull: true,
    do: { show: show('Volume', { defaultValue: 40 }), reason: 'The volume is right when it sounds right.' },
    dont: {
      show: show('Amount to send', {
        defaultValue: 1249.5,
        max: 5000,
        step: 0.01,
        showValue: 'always',
        formatValue: (value) => `€${value.toFixed(2)}`,
      }),
      reason: 'Nobody hits one exact amount with a thumb. Use an input.',
    },
  },
  {
    isFull: true,
    do: {
      show: show('How loud is your street?', { defaultValue: 30, startContent: 'Quiet', endContent: 'Loud' }),
      reason: 'The words say which way is more.',
    },
    dont: {
      show: show('How loud is your street?', { defaultValue: 30 }),
      reason: 'Is the left side good or bad? People have to guess.',
    },
  },
  {
    isFull: true,
    do: { show: show('Brightness', { defaultValue: 60 }), reason: 'Small steps feel smooth.' },
    dont: {
      show: show('Brightness', {
        defaultValue: 50,
        step: 50,
        marks: [
          { value: 0, label: 'Dark' },
          { value: 50, label: 'Half' },
          { value: 100, label: 'Full' },
        ],
      }),
      reason: 'It only stops at these three, so nobody can choose a little darker.',
    },
  },
  {
    isFull: true,
    do: { show: () => <TextSize />, reason: 'The words grow along, so people stop when it’s right.' },
    dont: { show: () => <TextSize isSlow />, reason: 'Nothing changes until people press “Save”.' },
  },
  {
    isFull: true,
    do: { show: () => <Price />, reason: 'People slide first, and type the rest.' },
    dont: {
      show: show('Highest price per night', { defaultValue: 147, max: 500, showValue: 'always', formatValue: euros }),
      reason: 'It takes a few tries to hit €150.',
    },
  },
] satisfies Pair[];

export const content: PairGroups = {
  Labels: [
    {
      isFull: true,
      do: {
        show: show('Text size', { defaultValue: 50 }),
        reason: 'Three words at most fit on one line.',
      },
      dont: {
        show: show('Move the handle to choose how large your text is', { defaultValue: 50 }),
        reason: 'It explains the slider, and hides what it’s about.',
      },
    },
  ],
};
