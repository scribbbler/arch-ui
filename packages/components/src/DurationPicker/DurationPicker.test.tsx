import { createRef, useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { FormControl, FormHelperText, FormLabel } from '../FormControl';
import { clearAnnouncer, heard } from '../test-utils/announcements';
import { createStyleResolver } from '../test-utils/cascade';
import { DurationPicker, formatDuration, type DurationPickerProps } from '.';

const part = (name: string) => screen.getByRole('spinbutton', { name });
const texts = () => screen.getAllByRole('spinbutton').map((input) => (input as HTMLInputElement).value);
const setup = (props: Partial<DurationPickerProps> = {}) => {
  const onChange = vi.fn();
  const view = render(<DurationPicker aria-label="Class length" onChange={onChange} {...props} />);
  return { onChange, ...view };
};
beforeEach(clearAnnouncer);

describe('Disabled', () => {
  it('says so for the whole field, with the units in it', () => {
    const { rerender } = setup({ disabled: true });
    expect(screen.getByRole('group')).toHaveAttribute('aria-disabled', 'true');
    rerender(<DurationPicker aria-label="Class length" />);
    expect(screen.getByRole('group')).not.toHaveAttribute('aria-disabled');
  });
});

describe('formatDuration', () => {
  it.each([
    [90, {}, '1 hr 30 min'],
    [60, {}, '1 hr'],
    [0, {}, '0 min'],
    [90, { units: ['hours' as const] }, '1.5 hr'],
    [90, { units: ['hours' as const], locale: 'de' }, '1,5 Std.'],
    [3000, { units: ['minutes' as const, 'days' as const, 'hours' as const] }, '2 days 2 hr'],
    [90, { units: ['minutes' as const] }, '90 min'],
  ])('writes %s minutes with %o', (minutes, options, written) => {
    expect(formatDuration(minutes, options)).toBe(written);
  });
});

describe('DurationPicker', () => {
  it('is a named group with a number for each unit', async () => {
    const ref = createRef<HTMLDivElement>();
    const { container } = render(<DurationPicker ref={ref} aria-label="Class length" className="mine" defaultValue={90} />);
    expect(screen.getByRole('group', { name: 'Class length' })).toBe(ref.current);
    expect(ref.current).toHaveClass('mine');
    expect(part('hours')).toHaveValue('1');
    expect(part('minutes')).toHaveAttribute('aria-valuenow', '30');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('adds up what people type, and tells the app when they are done', async () => {
    const { onChange } = setup();
    await userEvent.type(part('minutes'), '90');
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.tab();
    expect(onChange.mock.calls).toEqual([[90]]);
    expect(texts()).toEqual(['1', '30']);
  });

  it('waits until people leave the whole field', async () => {
    const { onChange } = setup();
    await userEvent.type(part('hours'), '1');
    await userEvent.tab();
    expect(part('minutes')).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.keyboard('15{Enter}');
    expect(onChange.mock.calls).toEqual([[75]]);
  });

  it('reads 1:30 and 1,5, and no letters', async () => {
    const { onChange } = setup();
    await userEvent.type(part('hours'), '1:30{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(90);
    await userEvent.clear(part('minutes'));
    await userEvent.clear(part('hours'));
    await userEvent.type(part('hours'), '2,5h{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(150);
    expect(texts()).toEqual(['2', '30']);
  });

  it('moves with the arrows, over the hour and up to the limits', async () => {
    const { onChange } = setup({ defaultValue: 55, step: 15, min: 30, max: 120 });
    part('minutes').focus();
    await userEvent.keyboard('{ArrowUp}');
    expect(texts()).toEqual(['1', '10']);
    part('hours').focus();
    await userEvent.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenLastCalledWith(120);
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(onChange).toHaveBeenLastCalledWith(30);
  });

  it.each([
    ['5', 'Choose 30 min or more'],
    ['500', 'Choose 8 hr or less'],
  ])('explains why %s minutes do not work', async (typed, message) => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    const onChange = vi.fn();
    render(<form onSubmit={onSubmit}><DurationPicker aria-label="A" min={30} max={480} onChange={onChange} /></form>);
    await userEvent.type(part('minutes'), `${typed}{Enter}`);
    expect(part('hours')).toBeInvalid();
    expect(part('minutes')).toHaveAccessibleDescription(message);
    expect(part('minutes')).toHaveValue(typed);
    expect(onChange).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
    await waitFor(() => expect(heard()).toContain(message));
    await userEvent.keyboard('{Escape}');
    expect(part('minutes')).toHaveValue('');
    expect(part('minutes')).not.toBeInvalid();
  });

  it('can be emptied, with the button and by hand', async () => {
    const { onChange } = setup({ defaultValue: 90, clearable: true });
    await userEvent.click(screen.getByRole('button', { name: 'Clear the length' }));
    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(texts()).toEqual(['', '']);
    expect(part('hours')).toHaveFocus();
    expect(screen.queryByRole('button')).toBeNull();
    await userEvent.keyboard('0{Enter}');
    expect(onChange).toHaveBeenLastCalledWith(0);
  });

  it('is kept by the app, and empties when the app takes the value away', () => {
    const { rerender } = render(<DurationPicker aria-label="A" value={90} />);
    fireEvent.change(part('hours'), { target: { value: '3' } });
    fireEvent.blur(part('hours'));
    expect(texts()).toEqual(['1', '30']);
    rerender(<DurationPicker aria-label="A" value={60} />);
    expect(texts()).toEqual(['1', '0']);
    rerender(<DurationPicker aria-label="A" />);
    expect(texts()).toEqual(['', '']);
  });

  it('asks for the units you choose, in the language of the page', () => {
    const { container, rerender } = render(<DurationPicker aria-label="A" locale="fr" units={['minutes', 'days', 'hours']} defaultValue={3000} />);
    expect(screen.getAllByRole('spinbutton').map((input) => input.getAttribute('aria-label'))).toEqual(['jours', 'heures', 'minutes']);
    expect(texts()).toEqual(['2', '2', '0']);
    expect(container).toHaveTextContent('jhmin');
    rerender(<DurationPicker aria-label="A" units={['hours']} defaultValue={3000} labels={{ units: { hours: { name: 'Work hours', short: 'h' } } }} />);
    expect(part('Work hours')).toHaveValue('50');
  });

  it('works in a FormControl, and in a form', async () => {
    const { container } = render(
      <form>
        <FormControl id="length" required positive>
          <FormLabel>Class length</FormLabel>
          <DurationPicker name="length" defaultValue={90} />
          <FormHelperText>At most a day</FormHelperText>
        </FormControl>
      </form>
    );
    const form = container.querySelector('form') as HTMLFormElement;
    expect(screen.getByRole('group', { name: /Class length/ })).toBeInTheDocument();
    expect(document.getElementById('length')).toBe(part('hours'));
    expect(part('minutes')).toHaveAccessibleDescription('At most a day');
    expect(part('hours')).toBeRequired();
    expect(container.querySelector('.superui-duration-picker')).toHaveClass('superui-duration-picker--positive');
    await userEvent.click(screen.getByText('Class length'));
    expect(part('hours')).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(new FormData(form).get('length')).toBe('150');
    form.reset();
    await waitFor(() => expect(new FormData(form).get('length')).toBe('90'));
  });

  it.each([{ disabled: true }, { readOnly: true }])('can not be changed with %o', async (props) => {
    const { onChange } = setup({ defaultValue: 90, clearable: true, ...props });
    expect(screen.queryByRole('button')).toBeNull();
    part('hours').focus();
    await userEvent.keyboard('{ArrowUp}');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('shows how it is going', () => {
    const { container, rerender } = render(<DurationPicker aria-label="A" loading />);
    expect(part('hours')).toHaveAccessibleDescription('Loading');
    rerender(<DurationPicker aria-label="A" preloading />);
    expect(screen.queryByRole('spinbutton')).toBeNull();
    expect(container.firstChild).not.toBeNull();
    expect(renderToString(<DurationPicker aria-label="A" defaultValue={90} />)).toContain('value="30"');
  });

  it('puts a press beside the numbers in the first one', async () => {
    const App = () => {
      const [value, setValue] = useState<number | null>(90);
      return <DurationPicker aria-label="A" value={value} onChange={setValue} />;
    };
    render(<App />);
    await userEvent.click(screen.getByText('min'));
    expect(part('hours')).toHaveFocus();
  });

  it('has a ring with Tab, and a thick outline with a click', async () => {
    const resolveStyle = createStyleResolver(['DurationPicker/DurationPicker.css']);
    const { container } = setup();
    const box = container.querySelector('.superui-duration-picker__box') as HTMLElement;
    await userEvent.tab();
    expect(resolveStyle(box, 'outline')).toBe('var(--border-width-focus) solid var(--color-border-focus)');
    await userEvent.click(part('minutes'));
    expect(resolveStyle(box, 'outline')).toBe('var(--border-width-strong) solid var(--color-field-border-typing)');
  });
});

describe('text that is no number', () => {
  const App = ({ onChange }: { onChange: (value: number | null) => void }) => {
    const [value, setValue] = useState<number | null>(90);
    return (
      <form>
        <DurationPicker
          aria-label="Class length"
          name="length"
          value={value}
          onChange={(next) => {
            onChange(next);
            setValue(next);
          }}
        />
      </form>
    );
  };
  const typeHours = async (text: string) => {
    await userEvent.clear(part('hours'));
    await userEvent.type(part('hours'), text);
  };

  it.each(['.', '1.5.', '1,2,3', '9'.repeat(400)])('says what is wrong with "%s", and keeps it', async (text) => {
    const onChange = vi.fn();
    render(<App onChange={onChange} />);
    await typeHours(text);
    await userEvent.tab();
    await userEvent.tab();
    expect(onChange).not.toHaveBeenCalled();
    expect(part('hours')).toHaveValue(text);
    expect(part('hours')).toHaveAccessibleDescription('Write a number, such as 30');
    await waitFor(() => expect(heard()).toContain('Write a number, such as 30'));
    expect(new FormData(document.querySelector('form') as HTMLFormElement).get('length')).toBe('90');
  });

  it('gives an arrow the last good length', async () => {
    const { onChange } = setup({ defaultValue: 90 });
    await typeHours('.');
    await userEvent.keyboard('{ArrowUp}');
    expect(onChange).toHaveBeenLastCalledWith(150);
  });

  it('is empty when a sum of the app went wrong', () => {
    setup({ value: NaN });
    expect(texts()).toEqual(['', '']);
  });
});
