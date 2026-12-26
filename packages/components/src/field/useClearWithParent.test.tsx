import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PaymentCard, PaymentCardCode, PaymentCardExpiry, PinCode } from '..';

type Field = React.ComponentType<{ value?: string; defaultValue?: string }>;
const fields: Array<[string, Field, string]> = [
  ['PaymentCard', PaymentCard as Field, '4111'],
  ['PaymentCardCode', PaymentCardCode as Field, '123'],
  ['PaymentCardExpiry', PaymentCardExpiry as Field, '0528'],
  ['PinCode', PinCode as Field, '1234'],
];
const typed = () => Array.from(document.querySelectorAll('input'), (input) => input.value).join('').replace(/\D/g, '');

describe('a value that goes back to undefined', () => {
  it.each(fields)('empties %s, also after typing', async (_, Component, value) => {
    const { rerender } = render(<Component value="" defaultValue={value} />);
    await userEvent.type(document.querySelector('input') as HTMLInputElement, value);
    rerender(<Component value={value} defaultValue={value} />);
    expect(typed()).toBe(value);
    rerender(<Component defaultValue={value} />);
    expect(typed()).toBe('');
  });

  it.each(fields)('leaves %s alone when nobody ever set one', (_, Component, value) => {
    const { rerender } = render(<Component defaultValue={value} />);
    rerender(<Component defaultValue="" />);
    expect(typed()).toBe(value);
  });
});
