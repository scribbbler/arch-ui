import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Checkbox } from '../Checkbox';
import { CheckboxV2 } from '../CheckboxV2';
import { Radio } from '../Radio';
import { RadioGroup } from '../RadioGroup';
import { RadioV2 } from '../RadioV2';
import { Rating } from '../Rating';
import { SegmentedControl } from '../SegmentedControl';
import { Stepper } from '../Stepper';
import { Timepicker } from '../Timepicker';
import { TimezonePicker } from '../TimezonePicker';

const days = [
  { id: 'mon', label: 'Monday' },
  { id: 'tue', label: 'Tuesday' },
];
const glazes = [<Radio key="matte" value="matte">Matte</Radio>, <RadioV2 key="gloss" value="gloss" label="Gloss" />];
const radio = (name: string) => screen.getByRole('radio', { name });
const isOn = (node: HTMLElement) => (node instanceof HTMLInputElement ? node.checked : node.ariaChecked === 'true');

interface Kept {
  name: string;
  /** The component with these props. Every one of them keeps its own value. */
  show: (props: { onChange?: () => void; start: boolean; given?: boolean }) => ReactElement;
  change: () => Promise<void>;
  read: () => unknown;
  /* What it reads at the start, after the change, and when the app takes the value away. */
  start: unknown;
  after: unknown;
  empty: unknown;
}

const cases: Kept[] = [
  {
    name: 'Checkbox',
    show: ({ start, given, onChange }) => <Checkbox {...(start && { defaultChecked: true })} {...(given && { checked: true })} onChange={onChange}>Apron</Checkbox>,
    change: () => userEvent.click(screen.getByRole('checkbox')),
    read: () => isOn(screen.getByRole('checkbox')),
    start: true, after: false, empty: false,
  },
  {
    name: 'CheckboxV2',
    show: ({ start, given, onChange }) => <CheckboxV2 {...(start && { defaultChecked: true })} {...(given && { checked: true })} onChange={onChange} label="Apron" />,
    change: () => userEvent.click(screen.getByRole('checkbox')),
    read: () => isOn(screen.getByRole('checkbox')),
    start: true, after: false, empty: false,
  },
  {
    name: 'RadioGroup',
    show: ({ start, given, onChange }) => <RadioGroup legend="Glaze" name="glaze" {...(start && { defaultValue: 'matte' })} {...(given && { value: 'matte' })} onChange={onChange}>{glazes}</RadioGroup>,
    change: () => userEvent.click(radio('Gloss')),
    read: () => [isOn(radio('Matte')), isOn(radio('Gloss'))],
    start: [true, false], after: [false, true], empty: [false, false],
  },
  {
    name: 'Rating',
    show: ({ start, given, onChange }) => <Rating aria-label="Class" {...(start && { defaultValue: 2 })} {...(given && { value: 2 })} onChange={onChange} />,
    change: () => userEvent.click(screen.getAllByRole('radio')[3]),
    read: () => screen.getAllByRole('radio').findIndex(isOn),
    start: 1, after: 3, empty: -1,
  },
  {
    name: 'Stepper',
    show: ({ start, given, onChange }) => <Stepper min={1} {...(start && { defaultValue: 4 })} {...(given && { value: 4 })} onChange={onChange} isEditable aria-label="Seats" />,
    change: () => userEvent.click(screen.getAllByRole('button')[1]),
    read: () => (screen.getByRole('spinbutton') as HTMLInputElement).value,
    start: '4', after: '5', empty: '1',
  },
  {
    name: 'SegmentedControl',
    show: ({ start, given, onChange }) => <SegmentedControl aria-label="Day" options={days} {...(start && { defaultActiveId: 'mon' })} {...(given && { activeId: 'mon' })} onChange={onChange} />,
    change: () => userEvent.click(radio('Tuesday')),
    read: () => [isOn(radio('Monday')), isOn(radio('Tuesday'))],
    start: [true, false], after: [false, true], empty: [false, false],
  },
  {
    name: 'Timepicker',
    show: ({ start, given, onChange }) => <Timepicker aria-label="Start" format="24" {...(start && { defaultValue: '09:00' })} {...(given && { value: '09:00' })} onChange={onChange} />,
    change: async () => {
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: '10:00' }));
    },
    read: () => (screen.getByRole('combobox') as HTMLInputElement).value,
    start: '09:00', after: '10:00', empty: '',
  },
  {
    name: 'TimezonePicker',
    show: ({ start, given, onChange }) => <TimezonePicker aria-label="Zone" date={new Date(0)} {...(start && { defaultValue: 'UTC' })} {...(given && { value: 'UTC' })} onChange={onChange} />,
    change: async () => {
      await userEvent.click(screen.getByRole('combobox'));
      await userEvent.click(screen.getByRole('option', { name: /Tokyo/ }));
    },
    read: () => (screen.getByRole('combobox') as HTMLInputElement).value,
    start: 'UTC (UTC+00:00)', after: 'Tokyo (UTC+09:00)', empty: '',
  },
];

describe.each(cases)('$name', ({ show, change, read, start, after, empty }) => {
  it('keeps its own value, and starts over with the form', async () => {
    const onChange = vi.fn();
    const { container } = render(<form>{show({ start: true, onChange })}</form>);
    expect(read()).toEqual(start);
    await change();
    expect(read()).toEqual(after);
    expect(onChange).toHaveBeenCalledOnce();
    fireEvent.reset(container.querySelector('form') as HTMLFormElement);
    await waitFor(() => expect(read()).toEqual(start));
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('shows the value of the app, and empties when the app takes it away', async () => {
    const { rerender } = render(show({ start: false, given: true }));
    await change();
    expect(read()).toEqual(start);
    rerender(show({ start: false }));
    expect(read()).toEqual(empty);
  });
});

it('gives a ref the same element as before', () => {
  const box = vi.fn();
  render(<Checkbox ref={box} indeterminate>Apron</Checkbox>);
  expect(box).toHaveBeenCalledWith(screen.getByRole('checkbox'));
  expect(screen.getByRole('checkbox')).toBePartiallyChecked();
  const compact = vi.fn();
  render(<Rating ref={compact} isCompact value={4} />);
  expect(compact).toHaveBeenCalledWith(screen.getByRole('img'));
});

describe('the label of a radio', () => {
  it.each(['start', 'top', 'bottom'] as const)('can be at the %s', (labelPlacement) => {
    render(
      <>
        <Radio value="a" labelPlacement={labelPlacement}>Matte</Radio>
        <RadioV2 label="Gloss" labelPlacement={labelPlacement} />
      </>
    );
    expect(radio('Matte').parentElement).toHaveClass(`superui-radio--label-${labelPlacement}`);
    expect(radio('Gloss').parentElement).toHaveClass(`superui-radio-v2--label-${labelPlacement}`);
  });
});
