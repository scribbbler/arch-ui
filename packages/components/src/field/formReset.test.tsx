import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { AiPrompt } from '../AiPrompt';
import { Checkbox } from '../Checkbox';
import { CheckboxGroup } from '../CheckboxGroup';
import { CheckboxV2 } from '../CheckboxV2';
import { Combobox } from '../Combobox';
import { CountryPicker } from '../CountryPicker';
import { DateRangePicker, Datepicker } from '../Datepicker';
import { DurationPicker } from '../DurationPicker';
import { FileUpload } from '../FileUpload';
import { Input } from '../Input';
import { PaymentCard } from '../PaymentCard';
import { PaymentCardCode } from '../PaymentCardCode';
import { PaymentCardExpiry } from '../PaymentCardExpiry';
import { PhoneInput } from '../PhoneInput';
import { PinCode } from '../PinCode';
import { Radio } from '../Radio';
import { RadioGroup } from '../RadioGroup';
import { RadioV2 } from '../RadioV2';
import { RangeSlider } from '../RangeSlider';
import { Rating } from '../Rating';
import { SearchField } from '../SearchField';
import { Select } from '../Select';
import { Slider } from '../Slider';
import { Stepper } from '../Stepper';
import { listSources, readSource } from '../test-utils/cascade';
import { Textarea } from '../Textarea';
import { Tile } from '../Tile';
import { TileGroup } from '../TileGroup';
import { Timepicker } from '../Timepicker';
import { TimezonePicker } from '../TimezonePicker';
import { Toggle } from '../Toggle';

const day = new Date(2026, 3, 3);
const other = new Date(2026, 6, 4);
const range = { start: day, end: other };
const drinks = ['Tea', 'Coffee'].map((name) => ({ id: name, label: name }));
const all = { 'aria-label': 'A', locale: 'en-US' };
const named = { 'aria-label': 'A' };

type Props = Record<string, unknown>;
const field = () => document.querySelector('input, textarea, select') as HTMLInputElement;

const type = (text: string, find = field) => async () => {
  await userEvent.clear(find());
  await userEvent.type(find(), text);
};
const pick = (name: string) => async () => {
  await userEvent.click(field());
  await userEvent.click(screen.getByRole('option', { name }));
};
const click = () => userEvent.click(field());

interface Case {
  show: (props: Props) => ReactElement;
  start: unknown;
  other: unknown;
  /** Changes the field as people do. */
  change: () => Promise<unknown>;
  prop?: 'checked';
}
const cases: Record<string, Case> = {
  Combobox: { show: (p) => <Combobox {...all} name="a" options={drinks} {...p} />, start: 'Tea', other: 'Coffee', change: pick('Coffee') },
  'Combobox, many': { show: (p) => <Combobox {...all} multi name="a" options={drinks} {...p} />, start: ['Tea'], other: ['Coffee'], change: pick('Coffee') },
  CountryPicker: { show: (p) => <CountryPicker {...all} name="a" {...p} />, start: 'DE', other: 'FR', change: async () => { await userEvent.type(field(), 'Franc'); await userEvent.click(screen.getByRole('option', { name: 'France' })); } },
  Datepicker: { show: (p) => <Datepicker {...all} {...p} />, start: day, other, change: async () => { await userEvent.click(field()); await userEvent.click(screen.getByRole('button', { name: /April 9/ })); } },
  'Datepicker, typed': { show: (p) => <Datepicker {...all} allowTyping {...p} />, start: day, other, change: type('05/06/2026{Tab}') },
  'Datepicker, wrong': { show: (p) => <Datepicker {...all} allowTyping {...p} />, start: day, other, change: type('soon{Tab}') },
  DateRangePicker: { show: (p) => <DateRangePicker {...all} {...p} />, start: range, other: { start: other, end: other }, change: type('01/02/2026{Tab}') },
  'DateRangePicker, wrong': { show: (p) => <DateRangePicker {...all} {...p} />, start: range, other: { start: other, end: other }, change: type('soon{Tab}') },
  Input: { show: (p) => <Input {...named} clearable {...p} />, start: 'a', other: 'b', change: type('c') },
  'Input, cleared': { show: (p) => <Input {...named} clearable {...p} />, start: 'a', other: 'b', change: () => userEvent.clear(field()) },
  PaymentCard: { show: (p) => <PaymentCard {...named} clearable {...p} />, start: '4111', other: '34', change: type('55') },
  PaymentCardCode: { show: (p) => <PaymentCardCode {...p} />, start: '123', other: '456', change: type('9') },
  PaymentCardExpiry: { show: (p) => <PaymentCardExpiry {...p} />, start: '0528', other: '0629', change: type('0730') },
  PhoneInput: { show: (p) => <PhoneInput {...all} {...p} />, start: '4155550123', other: '41555', change: type('2') },
  'PhoneInput, country': {
    show: (p) => <PhoneInput {...all} defaultCountry="DE" {...p} />,
    start: '4155550123',
    other: '41555',
    change: async () => {
      await userEvent.click(screen.getByRole('button'));
      await userEvent.click(screen.getByRole('option', { name: /France/ }));
    },
  },
  PinCode: { show: (p) => <PinCode {...named} name="a" {...p} />, start: '1234', other: '4321', change: () => userEvent.type(field(), '9') },
  SearchField: { show: (p) => <SearchField {...named} {...p} />, start: 'a', other: 'b', change: type('c') },
  Select: { show: (p) => <Select {...named} {...p}><option value="x">X</option><option value="a">A</option><option value="b">B</option></Select>, start: 'a', other: 'b', change: () => userEvent.selectOptions(field(), 'x') },
  Slider: { show: (p) => <Slider {...named} showValue="always" {...p} />, start: 20, other: 30, change: async () => fireEvent.change(field(), { target: { value: '70' } }) },
  Textarea: { show: (p) => <Textarea {...named} clearable {...p} />, start: 'a', other: 'b', change: type('c') },
  'Timepicker, wrong': { show: (p) => <Timepicker {...all} allowTyping format="24" {...p} />, start: '09:00', other: '10:00', change: type('soon{Tab}') },
  Toggle: { show: (p) => <Toggle {...p}>A</Toggle>, start: true, other: false, change: click, prop: 'checked' },
  Checkbox: { show: (p) => <Checkbox {...p}>A</Checkbox>, start: true, other: false, change: click, prop: 'checked' },
  CheckboxV2: { show: (p) => <CheckboxV2 label="A" {...p} />, start: true, other: false, change: click, prop: 'checked' },
  RadioGroup: { show: (p) => <RadioGroup legend="A" name="a" {...p}><Radio value="a">A</Radio><Radio value="b">B</Radio></RadioGroup>, start: 'b', other: 'a', change: click },
  RadioV2: { show: (p) => <RadioGroup legend="A" name="a" {...p}><RadioV2 value="a" label="A" /><RadioV2 value="b" label="B" /></RadioGroup>, start: 'b', other: 'a', change: click },
  CheckboxGroup: { show: (p) => <CheckboxGroup legend="A" selectAllLabel="All" {...p}><Checkbox value="a">A</Checkbox><Checkbox value="b">B</Checkbox></CheckboxGroup>, start: ['b'], other: ['a'], change: click },
  TileGroup: { show: (p) => <TileGroup legend="A" {...p}><Tile value="a">A</Tile><Tile value="b">B</Tile></TileGroup>, start: 'b', other: 'a', change: click },
  'TileGroup, many': { show: (p) => <TileGroup legend="A" multiple {...p}><Tile value="a">A</Tile><Tile value="b">B</Tile></TileGroup>, start: ['b'], other: ['a'], change: click },
  Timepicker: { show: (p) => <Timepicker {...all} allowTyping name="a" {...p} />, start: '09:00 AM', other: '10:00 AM', change: type('8 pm{Tab}') },
  TimezonePicker: { show: (p) => <TimezonePicker {...named} name="a" date={day} {...p} />, start: 'UTC', other: 'Asia/Tokyo', change: async () => { await userEvent.click(field()); await userEvent.click(screen.getByRole('option', { name: /Paris/ })); } },
  DurationPicker: { show: (p) => <DurationPicker {...all} name="a" {...p} />, start: 90, other: 30, change: type('4{Tab}{Tab}') },
  Stepper: { show: (p) => <Stepper {...named} name="a" {...p} />, start: 2, other: 5, change: () => userEvent.click(screen.getByRole('button', { name: 'Increase value' })) },
  Rating: { show: (p) => <Rating {...named} name="a" {...p} />, start: 2, other: 5, change: () => userEvent.click(screen.getAllByRole('radio')[3]) },
  RangeSlider: { show: (p) => <RangeSlider {...named} {...p} />, start: [20, 40], other: [30, 50], change: async () => fireEvent.change(field(), { target: { value: '10' } }) },
  AiPrompt: { show: (p) => <AiPrompt label="A" onSend={() => undefined} {...p} />, start: 'a', other: 'b', change: type('c') },
};

/** These look like fields in the code, and don't need a case here. */
const NO_FIELDS: Record<string, string> = {
  Radio: 'the browser resets one on its own, and RadioGroup the others',
  Tile: 'TileGroup resets it. One on its own sends nothing',
  Calendar: 'sends nothing. Datepicker is the field',
  AiFeedback: 'has a form of its own',
  FileUploaderBasic: 'hands each file to the app, and is empty again',
  Table: 'the filter of a column sends nothing',
  SegmentedControl: 'switches what people see, and sends nothing',
  Menu: 'its search sends nothing',
  DataTable: 'its search and filters send nothing',
};

it('has a case for every field, so that a new one is not forgotten', () => {
  const looksLikeField = /\b(defaultValue|defaultChecked)\??:|\b(useField|useGroupState|useFormReset|useKeptValue)\(|<(input|select|textarea)\s/;
  const folders = listSources()
    .filter((path) => /^[A-Z].*\.tsx$/.test(path) && looksLikeField.test(readSource(path).replace(/\/\*[^]*?\*\//g, '')))
    .map((path) => (path.endsWith('DateRangePicker.tsx') ? 'DateRangePicker' : path.split('/')[0]));
  const tested = ['FileUpload', ...Object.keys(cases).map((name) => name.split(',')[0])];
  expect([...new Set(folders)].filter((name) => !tested.includes(name) && !(name in NO_FIELDS))).toEqual([]);
});

/** All that people see, and that a form sends. */
const read = () => {
  const fields = Array.from(document.querySelectorAll('input, textarea, select')) as HTMLInputElement[];
  return [
    ...fields.map((item) => [item.value, item.checked, item.getAttribute('aria-invalid'), item.getAttribute('aria-checked')].join()),
    document.querySelector('form')?.textContent,
    Array.from(document.querySelectorAll('[aria-checked]'), (item) => item.getAttribute('aria-checked')).join(),
    Array.from(document.querySelectorAll('button'), (button) => button.getAttribute('aria-label')).join(),
  ];
};
const reset = async () => {
  (document.querySelector('form') as HTMLFormElement).reset();
  /* The fields go back after the event, like the browser's own. */
  await act(() => new Promise((resolve) => setTimeout(resolve, 5)));
};

describe.each(Object.entries(cases))('%s in a form that is reset', (_, { show, start, other: given, change, prop }) => {
  const name = prop ?? 'value';
  const defaultName = prop ? 'defaultChecked' : 'defaultValue';

  it('goes back to the start, and does not tell the app', async () => {
    const onChange = vi.fn();
    render(<form>{show({ [defaultName]: start, onChange })}</form>);
    const before = read();
    await change();
    expect(read()).not.toEqual(before);
    onChange.mockClear();
    await reset();
    expect(read()).toEqual(before);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('keeps showing the value of the app', async () => {
    const onChange = vi.fn();
    const { rerender } = render(<form>{show({ [name]: start, onChange })}</form>);
    rerender(<form>{show({ [name]: given, onChange })}</form>);
    const before = read();
    await reset();
    expect(read()).toEqual(before);
    expect(onChange).not.toHaveBeenCalled();
  });
});

it('Combobox also forgets half a search', async () => {
  const onInputChange = vi.fn();
  render(<form><Combobox {...all} options={drinks} defaultValue="Tea" onInputChange={onInputChange} /></form>);
  await userEvent.type(field(), 'Cof');
  await reset();
  expect(field()).toHaveValue('Tea');
  expect(onInputChange).toHaveBeenLastCalledWith('');
  expect(screen.queryByRole('option')).toBeNull();
});

it('FileUpload takes its messages away', async () => {
  render(<form><FileUpload accept=".pdf" {...named}>B</FileUpload></form>);
  await userEvent.upload(field(), new File(['a'], 'a.txt'), { applyAccept: false });
  expect(field()).toHaveAccessibleDescription(/a\.txt/);
  await reset();
  expect(field()).not.toHaveAccessibleDescription();
});

it('Textarea gets its height back', async () => {
  const height = vi.spyOn(HTMLTextAreaElement.prototype, 'scrollHeight', 'get').mockImplementation(function (this: HTMLTextAreaElement) {
    return this.value.length * 10 + 50;
  });
  render(<form><Textarea {...named} autoResize /></form>);
  await userEvent.type(field(), 'abc');
  expect(field().style.height).toBe('80px');
  await reset();
  await waitFor(() => expect(field().style.height).toBe('50px'));
  height.mockRestore();
});
