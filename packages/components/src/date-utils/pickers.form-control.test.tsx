import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import { DateRangePicker, Datepicker } from '../Datepicker';
import { FormControl, FormErrorMessage, FormHelperText, FormLabel } from '../FormControl';
import { Timepicker } from '../Timepicker';
import { TimezonePicker } from '../TimezonePicker';
import { createStyleResolver } from '../test-utils/cascade';

const day = new Date(2026, 2, 12);

const single: Array<[string, React.ReactElement]> = [
  ['Datepicker', <Datepicker value={day} />],
  ['Datepicker with typing', <Datepicker allowTyping value={day} />],
  ['Timepicker', <Timepicker value="09:30 AM" />],
  ['Timepicker with typing', <Timepicker allowTyping value="09:30 AM" />],
  ['Timepicker, control of the device', <Timepicker deviceControl value="09:30 AM" />],
  ['TimezonePicker', <TimezonePicker date={day} value="Europe/Paris" />],
];
const all = [...single, ['DateRangePicker', <DateRangePicker defaultValue={{ start: day, end: day }} />] as (typeof single)[number]];

const getField = () => document.getElementById('f') as HTMLInputElement;
const getInputs = () => Array.from(document.querySelectorAll('input'));

describe('date and time fields in a FormControl', () => {
  it.each(all)('%s takes its messages and states', async (_, field) => {
    const { container, rerender } = render(
      <FormControl id="f" required invalid>
        <FormLabel>Meeting</FormLabel>
        {field}
        <FormErrorMessage>Wrong</FormErrorMessage>
        <FormHelperText>Help</FormHelperText>
      </FormControl>
    );
    expect(getField()).toBeInTheDocument();
    getInputs().forEach((input) => {
      expect(input).toHaveAccessibleDescription('Wrong Help');
      expect(input).toBeRequired();
      expect(input).toBeInvalid();
    });
    expect(await axe(container)).toHaveNoViolations();

    rerender(<FormControl id="f" disabled>{field}</FormControl>);
    getInputs().forEach((input) => expect(input).toBeDisabled());

    rerender(<FormControl id="f" readOnly><FormLabel>Meeting</FormLabel>{field}</FormControl>);
    getInputs().forEach((input) => expect(input.readOnly).toBe(true));
    expect(screen.queryByRole('button')).toBeNull();
    fireEvent.focus(getField());
    fireEvent.click(getField());
    fireEvent.keyDown(getField(), { key: 'ArrowDown' });
    expect(document.querySelector('.superui-popup')).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });

  it.each(single)('%s takes its label', (_, field) => {
    render(<FormControl id="f"><FormLabel>Meeting</FormLabel>{field}</FormControl>);
    expect(getField()).toHaveAccessibleName('Meeting');
  });

  it('names both fields of a range, and the pair', () => {
    render(<FormControl id="f"><FormLabel>Rental</FormLabel><DateRangePicker /></FormControl>);
    expect(screen.getByRole('group', { name: 'Rental' })).toContainElement(getField());
    expect(getField()).toHaveAccessibleName('Start date');
    expect(screen.getByRole('textbox', { name: 'End date' })).not.toHaveAttribute('id');
  });

  it.each([
    ['Datepicker', <Datepicker id="own" disabled={false} aria-invalid={false} aria-describedby="own-help" />],
    ['DateRangePicker', <DateRangePicker id="own" disabled={false} aria-invalid={false} aria-describedby="own-help" />],
    ['Timepicker', <Timepicker id="own" disabled={false} aria-invalid={false} aria-describedby="own-help" />],
    ['TimezonePicker', <TimezonePicker id="own" disabled={false} aria-invalid={false} aria-describedby="own-help" />],
  ])('the own props of %s win', (_, field) => {
    render(<FormControl id="f" disabled invalid>{field}</FormControl>);
    const input = document.getElementById('own');
    expect(input).toBeEnabled();
    expect(input).toBeValid();
    expect(input).toHaveAttribute('aria-describedby', 'own-help');
  });

  it('adds its own error to the description', () => {
    render(
      <FormControl id="f">
        <FormLabel>Meeting</FormLabel>
        <Datepicker allowTyping />
        <FormHelperText>Help</FormHelperText>
      </FormControl>
    );
    fireEvent.change(getField(), { target: { value: 'soon' } });
    fireEvent.blur(getField());
    expect(getField()).toBeInvalid();
    expect(getField()).toHaveAccessibleDescription(/^Help Write a date like/);
  });

  it('keeps the fields in the calendar apart from it', async () => {
    const { container } = render(
      <FormControl id="f" invalid required>
        <FormLabel>Meeting</FormLabel>
        <Datepicker showTime showMonthLists value={day} />
        <FormErrorMessage>Wrong</FormErrorMessage>
      </FormControl>
    );
    fireEvent.click(getField());
    const popup = screen.getByRole('dialog');
    expect(document.querySelectorAll('[id="f"]')).toHaveLength(1);
    expect(popup.querySelectorAll('input, select').length).toBeGreaterThan(2);
    popup.querySelectorAll('input, select').forEach((inner) => {
      expect(inner).toBeValid();
      expect(inner).not.toBeRequired();
    });
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('a FormControl with good news', () => {
  const resolveStyle = createStyleResolver([
    'typed-field/typed-field.css',
    'Datepicker/Datepicker.css',
    'Timepicker/Timepicker.css',
    'TimezonePicker/TimezonePicker.css',
  ]);

  it.each(all)('%s has a green outline, which an error takes away', (_, field) => {
    const { rerender } = render(<FormControl id="f" positive>{field}</FormControl>);
    getInputs().forEach((input) =>
      expect(resolveStyle(input, 'border-color')).toBe('var(--color-field-border-success)')
    );
    rerender(<FormControl id="f" positive invalid>{field}</FormControl>);
    getInputs().forEach((input) =>
      expect(resolveStyle(input, 'border-color')).toBe('var(--color-field-border-danger)')
    );
  });

  it.each(all)('%s keeps numbers in order in a page that reads from right to left', (_, field) => {
    render(<FormControl id="f">{field}</FormControl>);
    getInputs().forEach((input) => expect(resolveStyle(input, 'unicode-bidi')).toBe('plaintext'));
  });
});
