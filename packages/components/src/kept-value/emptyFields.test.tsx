import { fireEvent, render, waitFor } from '@testing-library/react';
import type { ReactElement } from 'react';
import { describe, expect, it } from 'vitest';
import { Combobox } from '../Combobox';
import { CountryPicker } from '../CountryPicker';
import { DateRangePicker, Datepicker } from '../Datepicker';
import { DurationPicker } from '../DurationPicker';
import { Input } from '../Input';
import { PaymentCard } from '../PaymentCard';
import { PaymentCardCode } from '../PaymentCardCode';
import { PaymentCardExpiry } from '../PaymentCardExpiry';
import { PhoneInput } from '../PhoneInput';
import { PinCode } from '../PinCode';
import { SearchField } from '../SearchField';
import { Textarea } from '../Textarea';
import { Timepicker } from '../Timepicker';
import { TimezonePicker } from '../TimezonePicker';

const day = new Date(2026, 3, 3);
const other = new Date(2026, 6, 4);
const drinks = ['Tea', 'Coffee'].map((name) => ({ id: name, label: name }));
const all = { 'aria-label': 'A', locale: 'en-US' };

type Show = (props: Record<string, unknown>) => ReactElement;
const cases: Array<[name: string, show: Show, start: unknown, given: unknown]> = [
  ['Combobox', (p) => <Combobox {...all} options={drinks} {...p} />, 'Tea', 'Coffee'],
  ['CountryPicker', (p) => <CountryPicker {...all} {...p} />, 'DE', 'FR'],
  ['Datepicker', (p) => <Datepicker {...all} {...p} />, day, other],
  ['Datepicker, typed', (p) => <Datepicker {...all} allowTyping {...p} />, day, other],
  ['DateRangePicker', (p) => <DateRangePicker {...all} {...p} />, { start: day, end: other }, { start: other, end: other }],
  ['DurationPicker', (p) => <DurationPicker {...all} {...p} />, 90, 45],
  ['Input', (p) => <Input {...all} clearable {...p} />, 'a', 'b'],
  ['PaymentCard', (p) => <PaymentCard {...p} />, '4111', '3411'],
  ['PaymentCardCode', (p) => <PaymentCardCode {...p} />, '123', '456'],
  ['PaymentCardExpiry', (p) => <PaymentCardExpiry {...p} />, '0528', '0629'],
  ['PhoneInput', (p) => <PhoneInput {...all} {...p} />, '+14155550123', '+14155550199'],
  ['PinCode', (p) => <PinCode {...all} {...p} />, '1234', '4321'],
  ['SearchField', (p) => <SearchField {...all} {...p} />, 'a', 'b'],
  ['Textarea', (p) => <Textarea {...all} clearable {...p} />, 'a', 'b'],
  ['Timepicker, typed', (p) => <Timepicker {...all} allowTyping format="24" {...p} />, '09:00', '10:00'],
  ['TimezonePicker', (p) => <TimezonePicker {...all} date={day} {...p} />, 'UTC', 'Asia/Tokyo'],
];

const read = () =>
  Array.from(document.querySelectorAll('input'), ({ value }) => value).join('|') + document.body.textContent;

/** What a new field shows with these props. */
function readFresh(element: ReactElement) {
  const { unmount } = render(element);
  const text = read();
  unmount();
  return text;
}

describe.each(cases)('%s', (_, show, start, given) => {
  it('empties when the app takes its value away', () => {
    const empty = readFresh(show({}));
    expect(readFresh(show({ defaultValue: start }))).not.toBe(empty);
    const { rerender } = render(show({ defaultValue: start, value: given }));
    expect(read()).not.toBe(empty);
    rerender(show({ defaultValue: start }));
    expect(read()).toBe(empty);
  });
});

it.each(cases.filter(([name]) => !/^PaymentCard(Code)?$/.test(name)))(
  '%s also starts over with the form after that',
  async (_, show, start, given) => {
    const atStart = readFresh(show({ defaultValue: start }));
    const { container, rerender } = render(<form>{show({ defaultValue: start, value: given })}</form>);
    rerender(<form>{show({ defaultValue: start })}</form>);
    expect(read()).not.toBe(atStart);
    fireEvent.reset(container.querySelector('form') as HTMLFormElement);
    await waitFor(() => expect(read()).toBe(atStart));
  }
);
