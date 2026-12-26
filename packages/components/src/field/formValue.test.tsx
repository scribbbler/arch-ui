import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  AiPrompt, AppProvider, Checkbox, CheckboxGroup, CheckboxV2, Combobox, CountryPicker, DateRangePicker, Datepicker, DurationPicker, Input,
  PaymentCardCode, PaymentCardExpiry, PhoneInput, PinCode, Radio, RadioGroup, RadioV2, RangeSlider, Rating, SearchField, Select,
  Slider, Stepper, Textarea, Tile, TileGroup, Timepicker, TimezonePicker, Toggle,
} from '..';
import { getCodeProps } from '../test-utils/componentProps';

/* See decisions/0057-send-form-values-without-page-language.md. */

type Props = Record<string, unknown>;
const at = new Date(2026, 2, 4, 21, 30);
const later = new Date(2026, 2, 14, 9, 5);
const drinks = [{ id: 'tea', label: 'Tee' }, { id: 'coffee', label: 'Kaffee' }];
const A = { 'aria-label': 'A' };

/** What each field shows, what it sends, and what it sends when it is empty. */
const fields: Record<string, [show: (props: Props) => ReactElement, sent: string[], empty?: string[]]> = {
  Datepicker: [(p) => <Datepicker {...A} name="a" value={at} {...p} />, ['2026-03-04'], ['']],
  'Datepicker, with a time': [(p) => <Datepicker {...A} name="a" showTime value={at} {...p} />, ['2026-03-04T21:30'], ['']],
  'Datepicker, typed': [(p) => <Datepicker {...A} name="a" allowTyping formatString="DD MMM YY" value={at} {...p} />, ['2026-03-04'], ['']],
  DateRangePicker: [(p) => <DateRangePicker {...A} startName="a" endName="a" value={{ start: at, end: later }} {...p} />, ['2026-03-04', '2026-03-14']],
  'DateRangePicker, with times': [(p) => <DateRangePicker {...A} isOneField startName="a" endName="a" showTime value={{ start: at, end: later }} {...p} />, ['2026-03-04T21:30', '2026-03-14T09:05']],
  Timepicker: [(p) => <Timepicker {...A} name="a" value="09:30 PM" {...p} />, ['21:30'], ['']],
  'Timepicker of the device': [(p) => <Timepicker {...A} name="a" deviceControl value="09:30 PM" {...p} />, ['21:30'], ['']],
  TimezonePicker: [(p) => <TimezonePicker {...A} name="a" value="Asia/Calcutta" {...p} />, ['Asia/Kolkata'], ['']],
  DurationPicker: [(p) => <DurationPicker {...A} name="a" value={90} {...p} />, ['90'], ['']],
  CountryPicker: [(p) => <CountryPicker {...A} name="a" value="SE" {...p} />, ['SE'], ['']],
  Combobox: [(p) => <Combobox {...A} name="a" options={drinks} value="tea" {...p} />, ['tea'], ['']],
  'Combobox, many': [(p) => <Combobox {...A} name="a" multi options={drinks} value={['tea', 'coffee']} {...p} />, ['tea', 'coffee']],
  PhoneInput: [(p) => <PhoneInput {...A} name="a" countryName="a" country="DE" value="15112345" {...p} />, ['15112345', 'DE'], ['', 'DE']],
  PinCode: [(p) => <PinCode {...A} name="a" value="0123" {...p} />, ['0123'], ['']],
  Rating: [(p) => <Rating {...A} name="a" value={4} {...p} />, ['4'], ['']],
  Stepper: [(p) => <Stepper {...A} name="a" value={90} formatValue={() => '1 h 30 min'} {...p} />, ['90']],
  'Stepper, typed': [(p) => <Stepper {...A} name="a" isEditable value={90} {...p} />, ['90']],
  Slider: [(p) => <Slider {...A} name="a" value={30} {...p} />, ['30']],
  RangeSlider: [(p) => <RangeSlider {...A} startName="a" endName="a" value={[20, 40]} {...p} />, ['20', '40']],
  Input: [(p) => <Input {...A} name="a" defaultValue="Note" {...p} />, ['Note']],
  Textarea: [(p) => <Textarea {...A} name="a" defaultValue="Note" {...p} />, ['Note']],
  SearchField: [(p) => <SearchField {...A} name="a" defaultValue="Note" {...p} />, ['Note']],
  AiPrompt: [(p) => <AiPrompt label="A" name="a" onSend={() => undefined} defaultValue="Note" {...p} />, ['Note']],
  Select: [(p) => <Select {...A} name="a" defaultValue="x" {...p}><option value="x">X</option></Select>, ['x']],
  Toggle: [(p) => <Toggle name="a" value="yes" defaultChecked {...p}>A</Toggle>, ['yes']],
  Checkbox: [(p) => <Checkbox name="a" value="yes" defaultChecked {...p}>A</Checkbox>, ['yes']],
  CheckboxV2: [(p) => <CheckboxV2 name="a" value="yes" defaultChecked label="A" {...p} />, ['yes']],
  Radio: [(p) => <Radio name="a" value="x" defaultChecked {...p}>A</Radio>, ['x']],
  RadioV2: [(p) => <RadioV2 name="a" value="x" defaultChecked label="A" {...p} />, ['x']],
  RadioGroup: [(p) => <RadioGroup legend="A" name="a" defaultValue="x" {...p}><Radio value="x">X</Radio></RadioGroup>, ['x']],
  CheckboxGroup: [(p) => <CheckboxGroup legend="A" name="a" defaultValue={['x']} {...p}><Checkbox value="x">X</Checkbox></CheckboxGroup>, ['x']],
  TileGroup: [(p) => <TileGroup legend="A" name="a" defaultValue="x" {...p}><Tile value="x">X</Tile></TileGroup>, ['x']],
};

const getForm = () => new FormData(document.querySelector('form') as HTMLFormElement);
const show = (field: ReactElement, language = 'en') => {
  document.documentElement.lang = language;
  return render(<form>{field}</form>);
};
afterEach(() => document.documentElement.removeAttribute('lang'));

describe.each(Object.entries(fields))('%s in a form', (_, [draw, sent, empty]) => {
  it.each(['en', 'de', 'ar'])('sends the same on a page in %s', (language) => {
    show(draw({}), language);
    expect(getForm().getAll('a')).toEqual(sent);
  });

  it('sends nothing when it is disabled', () => {
    show(draw({ disabled: true }));
    expect(getForm().getAll('a')).toEqual([]);
  });

  if (empty) {
    it('sends an empty text without a value', () => {
      show(draw({ value: undefined }));
      expect(getForm().getAll('a')).toEqual(empty);
    });
  }
});

describe('A form', () => {
  it('gets what people have just typed', async () => {
    show(<><Datepicker {...A} name="day" allowTyping defaultValue={null} /><Timepicker {...A} name="time" allowTyping defaultValue={null} /></>, 'de');
    const [day, time] = Array.from(document.querySelectorAll<HTMLInputElement>('input[type="text"]'));
    await userEvent.type(day, '4.3.2026{Enter}');
    await userEvent.type(time, '21:30{Enter}');
    expect(Object.fromEntries(getForm())).toEqual({ day: '2026-03-04', time: '21:30' });
  });

  it('gets both ends of a range that is empty', () => {
    show(<DateRangePicker {...A} startName="from" endName="to" />);
    expect(Object.fromEntries(getForm())).toEqual({ from: '', to: '' });
  });

  it('gets no card data, also not from apps without TypeScript', () => {
    const named = { name: 'card' } as Props;
    show(<><PaymentCardExpiry defaultValue="0528" {...named} /><PaymentCardCode defaultValue="123" {...named} /></>);
    expect([...getForm()]).toEqual([]);
    for (const card of ['PaymentCard', 'PaymentCardExpiry', 'PaymentCardCode']) expect(getCodeProps(card)).not.toHaveProperty('name');
  });

  it('gets nothing from a rating that only shows a number', () => {
    show(<AppProvider><Rating isCompact name="a" value={4.7} /></AppProvider>);
    expect([...getForm()]).toEqual([]);
  });
});
