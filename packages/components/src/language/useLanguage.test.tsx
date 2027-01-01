import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Calendar } from '../Calendar';
import { CountryPicker } from '../CountryPicker';
import { DateRangePicker, Datepicker } from '../Datepicker';
import { DurationPicker } from '../DurationPicker';
import { PhoneInput } from '../PhoneInput';
import { Timepicker } from '../Timepicker';
import { TimezonePicker } from '../TimezonePicker';

const day = new Date(2026, 2, 14, 21, 30);
const july = new Date('2026-07-15T12:00:00Z');
const root = document.documentElement;
/** The words and the values on the page. */
const read = (element: Element) =>
  [element.textContent, ...Array.from(element.querySelectorAll('input'), (input) => input.value)].join(' ');

const cases: Array<[name: string, element: (props: { locale?: string }) => ReactElement, english: string, german: string]> = [
  ['Calendar', (props) => <Calendar aria-label="A" {...props} value={day} showMonthLists={false} />, 'March 2026SuMo', 'März 2026MoDi'],
  ['Datepicker', (props) => <Datepicker aria-label="A" {...props} value={day} showTime />, '03/14/2026, 09:30 PM', '14.03.2026, 21:30'],
  ['DateRangePicker', (props) => <DateRangePicker aria-label="A" {...props} value={{ start: day, end: null }} />, '03/14/2026', '14.03.2026'],
  ['TimezonePicker', (props) => <TimezonePicker aria-label="A" {...props} value="Asia/Tokyo" date={july} />, 'Tokyo (UTC+09:00)', 'Japanische Normalzeit, Tokyo (UTC+09:00)'],
  ['DurationPicker', (props) => <DurationPicker aria-label="A" {...props} value={1500} units={['days', 'hours']} />, 'dayhr', 'Tg.Std.'],
  ['CountryPicker', (props) => <CountryPicker aria-label="A" {...props} value="DE" />, 'Germany', 'Deutschland'],
];

beforeEach(() => root.removeAttribute('lang'));
afterEach(() => root.removeAttribute('lang'));

describe.each(cases)('%s', (_, show, english, german) => {
  const see = (container: Element) => read(container) + container.innerHTML;

  it('follows the language of the page, also when that changes', async () => {
    const { container } = render(show({}));
    expect(see(container)).toContain(english);
    act(() => root.setAttribute('lang', 'de'));
    await waitFor(() => expect(see(container)).toContain(german));
    act(() => root.setAttribute('lang', 'not a language'));
    await waitFor(() => expect(see(container)).toContain(english));
  });

  it('follows its own locale first', () => {
    root.setAttribute('lang', 'de');
    expect(see(render(show({ locale: 'en-US' })).container)).toContain(english);
    root.setAttribute('lang', 'en');
    expect(see(render(show({ locale: 'de' })).container)).toContain(german);
  });

  it("takes over the server's page without an error", async () => {
    const html = renderToString(show({}));
    root.setAttribute('lang', 'de');
    const container = document.createElement('div');
    document.body.append(container);
    container.innerHTML = html;
    const onRecoverableError = vi.fn();
    const onError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const page = await act(async () => hydrateRoot(container, show({}), { onRecoverableError }));
    expect(see(container)).toContain(german);
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
    act(() => page.unmount());
    container.remove();
    onError.mockRestore();
  });
});

it('names the countries of a PhoneInput in the language of the page', async () => {
  root.setAttribute('lang', 'de');
  render(<PhoneInput aria-label="Phone" />);
  await userEvent.click(screen.getByRole('button'));
  expect(screen.getByRole('option', { name: /Deutschland/ })).toBeInTheDocument();
});

describe('typed text', () => {
  it('is read in the language of the page', async () => {
    root.setAttribute('lang', 'en-GB');
    const onChange = vi.fn();
    render(<Datepicker aria-label="Class date" allowTyping defaultValue={null} onChange={onChange} />);
    expect(screen.getByPlaceholderText('DD/MM/YYYY')).toBeInTheDocument();
    /* The third of April there, and the fourth of March in the US. */
    await userEvent.type(screen.getByRole('textbox'), '03/04/2026{Enter}');
    expect(onChange.mock.lastCall?.[0]).toEqual(new Date(2026, 3, 3));
    expect(screen.getByRole('textbox')).toHaveValue('03/04/2026');
  });

  it('is read in the locale of the field', async () => {
    root.setAttribute('lang', 'en-GB');
    const onChange = vi.fn();
    render(<Datepicker aria-label="Class date" allowTyping locale="en-US" onChange={onChange} />);
    await userEvent.type(screen.getByRole('textbox'), '03/04/2026{Enter}');
    expect(onChange.mock.lastCall?.[0]).toEqual(new Date(2026, 2, 4));
  });
});

describe.each([
  ['es', '3 de abril de 2026', '3 mar 2026', 'mar 10', 'mar 3 abril 2026'],
  ['fr', '3 avril 2026', '3 mars 2026', 'jui 4 2026', 'ven. 3 avril 2026'],
])('a date typed on a page with lang="%s"', (lang, april, march, unclear, withWeekday) => {
  it.each([
    ['03/04/2026', new Date(2026, 3, 3)],
    [april, new Date(2026, 3, 3)],
    [withWeekday, new Date(2026, 3, 3)],
    [march, new Date(2026, 2, 3)],
    [unclear, null],
  ])('reads %s', async (text, wanted) => {
    root.setAttribute('lang', lang);
    const onChange = vi.fn();
    render(<Datepicker aria-label="Class date" allowTyping defaultValue={null} onChange={onChange} />);
    const field = screen.getByRole('textbox');
    await userEvent.type(field, `${text}{Enter}`);
    expect(onChange.mock.lastCall?.[0] ?? null).toEqual(wanted);
    if (wanted) expect(field).toHaveValue(wanted.toLocaleDateString(lang, { day: '2-digit', month: '2-digit', year: 'numeric' }));
    else expect(field).toBeInvalid();
  });
});

describe('Timepicker', () => {
  it('shows the hours of the page, and gives the app the same text as ever', async () => {
    root.setAttribute('lang', 'de');
    const onChange = vi.fn();
    render(<Timepicker aria-label="Start" defaultValue="09:30 PM" onChange={onChange} />);
    expect(screen.getByRole('combobox')).toHaveValue('21:30');
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByRole('option', { name: '22:00' }));
    expect(onChange).toHaveBeenLastCalledWith('10:00 PM');
    expect(screen.getByRole('combobox')).toHaveValue('22:00');
  });

  it('does the same for typed times', async () => {
    root.setAttribute('lang', 'de');
    const onChange = vi.fn();
    render(<Timepicker aria-label="Start" allowTyping minTime="09:00" onChange={onChange} />);
    const field = screen.getByRole('textbox');
    expect(field).toHaveAttribute('placeholder', '09:00');
    await userEvent.type(field, '8{Enter}');
    expect(field).toHaveAccessibleDescription(/09:00/);
    await userEvent.clear(field);
    await userEvent.type(field, '21:15{Enter}');
    expect(onChange).toHaveBeenLastCalledWith('09:15 PM');
  });

  it('follows its own format first', () => {
    root.setAttribute('lang', 'de');
    render(<Timepicker aria-label="Start" format="12" value="09:30 PM" />);
    expect(screen.getByRole('combobox')).toHaveValue('09:30 PM');
  });
});
