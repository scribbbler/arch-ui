import React, { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { RadioGroup } from './RadioGroup';
import type { RadioGroupProps } from './RadioGroup';
import { Radio } from '../Radio/Radio';

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

function ControlledRadioGroup({
  initialValue = '',
  disabled = false,
  direction = 'vertical' as 'vertical' | 'horizontal',
  onChangeSpy = vi.fn(),
}: {
  initialValue?: string;
  disabled?: boolean;
  direction?: 'vertical' | 'horizontal';
  onChangeSpy?: ReturnType<typeof vi.fn>;
}) {
  const [value, setValue] = useState(initialValue);

  function handleChange(v: string) {
    setValue(v);
    onChangeSpy(v);
  }

  return (
    <RadioGroup
      legend="Favourite fruit"
      name="fruit"
      value={value}
      onChange={handleChange}
      disabled={disabled}
      direction={direction}
    >
      <Radio value="apple">Apple</Radio>
      <Radio value="banana">Banana</Radio>
      <Radio value="cherry">Cherry</Radio>
    </RadioGroup>
  );
}

/* ─── Rendering ──────────────────────────────────────────────────────────────── */

describe('RadioGroup — rendering', () => {
  it('renders without crashing', () => {
    render(<ControlledRadioGroup />);
    expect(screen.getByRole('radiogroup')).toBeInTheDocument();
  });

  it('renders a <fieldset> element with role radiogroup', () => {
    render(<ControlledRadioGroup />);
    const fieldset = screen.getByRole('radiogroup');
    expect(fieldset.tagName).toBe('FIELDSET');
  });

  it('renders the legend text', () => {
    render(<ControlledRadioGroup />);
    expect(screen.getByText('Favourite fruit')).toBeInTheDocument();
  });

  it('renders all child Radio options', () => {
    render(<ControlledRadioGroup />);
    expect(screen.getByRole('radio', { name: 'Apple' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Banana' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Cherry' })).toBeInTheDocument();
  });

  it('applies a custom className to the fieldset', () => {
    render(
      <RadioGroup
        legend="Test"
        name="test"
        value=""
        onChange={vi.fn()}
        className="custom-group"
      />
    );
    expect(screen.getByRole('radiogroup')).toHaveClass('custom-group');
  });

  it('forwards a ref to the fieldset', () => {
    const ref = React.createRef<HTMLFieldSetElement>();
    render(
      <RadioGroup ref={ref} legend="Test" name="test" value="" onChange={vi.fn()} />
    );
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('FIELDSET');
  });
});

/* ─── Direction ──────────────────────────────────────────────────────────────── */

describe('RadioGroup — direction', () => {
  it('renders vertical layout by default', () => {
    const { container } = render(<ControlledRadioGroup />);
    const items = container.querySelector('.superui-radio-group__items');
    expect(items).not.toHaveClass('superui-radio-group__items--horizontal');
  });

  it('applies horizontal class when direction is horizontal', () => {
    const { container } = render(<ControlledRadioGroup direction="horizontal" />);
    const items = container.querySelector('.superui-radio-group__items');
    expect(items).toHaveClass('superui-radio-group__items--horizontal');
  });
});

/* ─── Value selection via click ──────────────────────────────────────────────── */

describe('RadioGroup — value selection', () => {
  it('calls onChange with the correct value when a radio is clicked', async () => {
    const user = userEvent.setup();
    const spy = vi.fn();
    render(<ControlledRadioGroup onChangeSpy={spy} />);
    await user.click(screen.getByRole('radio', { name: 'Banana' }));
    expect(spy).toHaveBeenCalledWith('banana');
  });

  it('marks the clicked radio as checked', async () => {
    const user = userEvent.setup();
    render(<ControlledRadioGroup />);
    await user.click(screen.getByRole('radio', { name: 'Cherry' }));
    expect(screen.getByRole('radio', { name: 'Cherry' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Apple' })).not.toBeChecked();
  });

  it('reflects the initial selected value', () => {
    render(<ControlledRadioGroup initialValue="apple" />);
    expect(screen.getByRole('radio', { name: 'Apple' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Banana' })).not.toBeChecked();
  });

  it('updates selected radio when value changes', async () => {
    const user = userEvent.setup();
    render(<ControlledRadioGroup initialValue="apple" />);
    expect(screen.getByRole('radio', { name: 'Apple' })).toBeChecked();
    await user.click(screen.getByRole('radio', { name: 'Banana' }));
    expect(screen.getByRole('radio', { name: 'Banana' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Apple' })).not.toBeChecked();
  });
});

/* ─── Arrow key navigation ───────────────────────────────────────────────────── */

describe('RadioGroup — arrow key navigation', () => {
  it('moves to the next radio on ArrowDown', async () => {
    const user = userEvent.setup();
    const spy = vi.fn();
    render(<ControlledRadioGroup initialValue="apple" onChangeSpy={spy} />);

    const appleRadio = screen.getByRole('radio', { name: 'Apple' });
    appleRadio.focus();
    await user.keyboard('{ArrowDown}');

    expect(spy).toHaveBeenCalledWith('banana');
  });

  it('moves to the previous radio on ArrowUp', async () => {
    const user = userEvent.setup();
    const spy = vi.fn();
    render(<ControlledRadioGroup initialValue="banana" onChangeSpy={spy} />);

    const bananaRadio = screen.getByRole('radio', { name: 'Banana' });
    bananaRadio.focus();
    await user.keyboard('{ArrowUp}');

    expect(spy).toHaveBeenCalledWith('apple');
  });

  it('moves to the next radio on ArrowRight', async () => {
    const user = userEvent.setup();
    const spy = vi.fn();
    render(<ControlledRadioGroup initialValue="apple" onChangeSpy={spy} />);

    const appleRadio = screen.getByRole('radio', { name: 'Apple' });
    appleRadio.focus();
    await user.keyboard('{ArrowRight}');

    expect(spy).toHaveBeenCalledWith('banana');
  });

  it('wraps from last to first on ArrowDown', async () => {
    const user = userEvent.setup();
    const spy = vi.fn();
    render(<ControlledRadioGroup initialValue="cherry" onChangeSpy={spy} />);

    const cherryRadio = screen.getByRole('radio', { name: 'Cherry' });
    cherryRadio.focus();
    await user.keyboard('{ArrowDown}');

    expect(spy).toHaveBeenCalledWith('apple');
  });

  it('wraps from first to last on ArrowUp', async () => {
    const user = userEvent.setup();
    const spy = vi.fn();
    render(<ControlledRadioGroup initialValue="apple" onChangeSpy={spy} />);

    const appleRadio = screen.getByRole('radio', { name: 'Apple' });
    appleRadio.focus();
    await user.keyboard('{ArrowUp}');

    expect(spy).toHaveBeenCalledWith('cherry');
  });
});

/* ─── Disabled ───────────────────────────────────────────────────────────────── */

describe('RadioGroup — disabled', () => {
  it('disables all radios when group is disabled', () => {
    render(<ControlledRadioGroup disabled />);
    const radios = screen.getAllByRole('radio');
    radios.forEach((r) => expect(r).toBeDisabled());
  });

  it('does not call onChange when a disabled group radio is clicked', async () => {
    const user = userEvent.setup();
    const spy = vi.fn();
    render(<ControlledRadioGroup disabled onChangeSpy={spy} />);
    await user.click(screen.getByRole('radio', { name: 'Apple' })).catch(() => {});
    expect(spy).not.toHaveBeenCalled();
  });
});

/* ─── Accessibility ──────────────────────────────────────────────────────────── */

describe('RadioGroup — accessibility', () => {
  it('passes axe with default props', async () => {
    const { container } = render(
      <RadioGroup legend="Favourite colour" name="colour" value="" onChange={vi.fn()}>
        <Radio value="red">Red</Radio>
        <Radio value="green">Green</Radio>
        <Radio value="blue">Blue</Radio>
      </RadioGroup>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe with a selected value', async () => {
    const { container } = render(
      <RadioGroup legend="Favourite colour" name="colour" value="red" onChange={vi.fn()}>
        <Radio value="red">Red</Radio>
        <Radio value="green">Green</Radio>
      </RadioGroup>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe when disabled', async () => {
    const { container } = render(
      <RadioGroup
        legend="Favourite colour"
        name="colour"
        value=""
        onChange={vi.fn()}
        disabled
      >
        <Radio value="red">Red</Radio>
        <Radio value="green">Green</Radio>
      </RadioGroup>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe in horizontal direction', async () => {
    const { container } = render(
      <RadioGroup
        legend="Favourite colour"
        name="colour"
        value=""
        onChange={vi.fn()}
        direction="horizontal"
      >
        <Radio value="red">Red</Radio>
        <Radio value="green">Green</Radio>
      </RadioGroup>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

/* ─── Refs and optional props ────────────────────────────────────────────────── */

describe('RadioGroup — arrow keys without a ref object or onChange', () => {
  const radios = [
    <Radio key="apple" value="apple">Apple</Radio>,
    <Radio key="banana" value="banana">Banana</Radio>,
  ];

  it('works with a callback ref', async () => {
    const user = userEvent.setup();
    const ref = vi.fn();
    const onChange = vi.fn();
    render(
      <RadioGroup ref={ref} legend="Fruit" name="fruit" value="apple" onChange={onChange}>
        {radios}
      </RadioGroup>
    );
    expect(ref).toHaveBeenCalledWith(screen.getByRole('radiogroup'));
    await user.tab();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: 'Banana' })).toHaveFocus();
    expect(onChange).toHaveBeenCalledWith('banana');
  });

  it('does not throw without onChange', () => {
    /* Plain JavaScript callers can leave it out. */
    const props = { legend: 'Fruit', name: 'fruit', value: 'apple' } as RadioGroupProps;
    const onError = vi.fn((event: ErrorEvent) => event.preventDefault());
    window.addEventListener('error', onError);
    render(<RadioGroup {...props}>{radios}</RadioGroup>);
    fireEvent.keyDown(screen.getByRole('radio', { name: 'Apple' }), { key: 'ArrowDown' });
    fireEvent.click(screen.getByRole('radio', { name: 'Banana' }));
    window.removeEventListener('error', onError);
    expect(onError).not.toHaveBeenCalled();
    expect(screen.getByRole('radio', { name: 'Banana' })).toHaveFocus();
  });
});

/* ─── Other controls in an option ────────────────────────────────────────────── */

describe('RadioGroup — arrow keys in other controls', () => {
  const ARROWS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

  it('leaves the arrow keys to a text field in an option', () => {
    const onChange = vi.fn();
    render(
      <RadioGroup legend="Reason" name="reason" value="other" onChange={onChange}>
        <Radio value="price">Price</Radio>
        <Radio value="other">Other</Radio>
        <input type="text" aria-label="Your reason" defaultValue="Too big" />
      </RadioGroup>
    );
    const field = screen.getByRole('textbox');
    field.focus();
    for (const key of ARROWS) {
      /* fireEvent returns false when something called preventDefault. */
      expect(fireEvent.keyDown(field, { key }), key).toBe(true);
    }
    expect(field).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
  });

  it('leaves them to radios that are not its own', () => {
    const onChange = vi.fn();
    render(
      <RadioGroup legend="Plan" name="plan" value="a" onChange={onChange}>
        <Radio value="a">A</Radio>
        <Radio value="b">B</Radio>
        <input type="radio" name="else" aria-label="Else" />
      </RadioGroup>
    );
    expect(fireEvent.keyDown(screen.getByRole('radio', { name: 'Else' }), { key: 'ArrowDown' })).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole('radio', { name: 'A' }), { key: 'ArrowUp' });
    expect(onChange).toHaveBeenLastCalledWith('b');
  });

  it('keeps a group inside an option apart', () => {
    const outer = vi.fn();
    const inner = vi.fn();
    render(
      <RadioGroup legend="Delivery" name="delivery" value="home" onChange={outer}>
        <Radio value="home">Home</Radio>
        <RadioGroup legend="Day" name="day" value="today" onChange={inner}>
          <Radio value="today">Today</Radio>
          <Radio value="tomorrow">Tomorrow</Radio>
        </RadioGroup>
        <Radio value="shop">Shop</Radio>
      </RadioGroup>
    );
    fireEvent.keyDown(screen.getByRole('radio', { name: 'Today' }), { key: 'ArrowDown' });
    expect(inner).toHaveBeenCalledWith('tomorrow');
    expect(outer).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole('radio', { name: 'Home' }), { key: 'ArrowDown' });
    expect(outer).toHaveBeenCalledWith('shop');
  });
});
