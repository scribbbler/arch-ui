import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  FieldGroup,
  FormControl,
  FormErrorMessage,
  FormLabel,
  PaymentCard,
  PaymentCardCode,
  PaymentCardExpiry,
  getCardType,
} from '@superuikit/components';

const meta = {
  title: 'Input and Selection/PaymentCard',
  component: PaymentCard,
  args: {
    size: 'medium',
  },
  render: (args) => {
    const [value, setValue] = useState(args.value ?? '');
    return (
      <PaymentCard
        {...args}
        value={value}
        onChange={setValue}
      />
    );
  },
} satisfies Meta<typeof PaymentCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Visa: Story = {
  args: { value: '4111111111111111' },
  render: (args) => {
    const [value, setValue] = useState(args.value ?? '');
    return <PaymentCard {...args} value={value} onChange={setValue} />;
  },
};

export const Mastercard: Story = {
  args: { value: '5500000000000004' },
  render: (args) => {
    const [value, setValue] = useState(args.value ?? '');
    return <PaymentCard {...args} value={value} onChange={setValue} />;
  },
};

export const Amex: Story = {
  args: { value: '340000000000009' },
  render: (args) => {
    const [value, setValue] = useState(args.value ?? '');
    return <PaymentCard {...args} value={value} onChange={setValue} />;
  },
};

export const Disabled: Story = {
  args: { disabled: true, value: '4111111111111111' },
};

export const Error: Story = {
  args: { error: true },
  render: (args) => {
    const [value, setValue] = useState('');
    return <PaymentCard {...args} value={value} onChange={setValue} />;
  },
};

/* ─── The whole card ─────────────────────────────────────────────────────────── */

function CardFields({ invalid = false }: { invalid?: boolean }) {
  const [number, setNumber] = useState('');
  return (
    <FormControl id="story-card" invalid={invalid}>
      <FormLabel>Card</FormLabel>
      <FieldGroup>
        <PaymentCard value={number} onChange={setNumber} />
        <PaymentCardExpiry />
        <PaymentCardCode cardType={getCardType(number)} />
      </FieldGroup>
      <FormErrorMessage>Your bank said no. Try another card.</FormErrorMessage>
    </FormControl>
  );
}

export const WholeCard: Story = { render: () => <CardFields /> };

export const Refused: Story = { render: () => <CardFields invalid /> };

export const Sending: Story = {
  args: { value: '5555555555554444', readOnly: true, loading: true },
};

export const MoreBrands: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--spacing-component-medium)' }}>
      {['30569309025904', '3530111333300000', '6200000000000005', '6759649826438453', '5066991111111118', '135410014004955'].map(
        (number) => <PaymentCard key={number} defaultValue={number} />
      )}
    </div>
  ),
};
