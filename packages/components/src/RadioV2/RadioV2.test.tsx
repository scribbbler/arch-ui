import React, { useState } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { createStyleResolver } from '../test-utils/cascade';
import { RadioGroup } from '../RadioGroup';
import { RadioV2 } from './RadioV2';

/* ─── Rendering ──────────────────────────────────────────────────────────────── */

describe('RadioV2 — rendering', () => {
  it('renders without crashing', () => {
    render(<RadioV2 label="Option A" />);
    expect(screen.getByRole('radio')).toBeInTheDocument();
  });

  it('renders the label text', () => {
    render(<RadioV2 label="Option A" />);
    expect(screen.getByText('Option A')).toBeInTheDocument();
  });

  it('renders description text when provided', () => {
    render(<RadioV2 label="Option A" description="Some description" />);
    expect(screen.getByText('Some description')).toBeInTheDocument();
  });

  it('does not render description when not provided', () => {
    const { container } = render(<RadioV2 label="Option A" />);
    expect(container.querySelector('.superui-radio-v2__description')).toBeNull();
  });

  it('applies a custom className', () => {
    const { container } = render(<RadioV2 label="Option A" className="custom" />);
    expect(container.firstChild).toHaveClass('custom');
  });

  it('forwards a ref to the native input', () => {
    const ref = React.createRef<HTMLInputElement>();
    render(<RadioV2 ref={ref} label="Option A" />);
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('INPUT');
  });
});

/* ─── States ─────────────────────────────────────────────────────────────────── */

describe('RadioV2 — states', () => {
  it('applies checked state class', () => {
    const { container } = render(<RadioV2 label="A" checked onChange={vi.fn()} />);
    expect(container.firstChild).toHaveClass('superui-radio-v2--selected');
  });

  it('does not apply checked class when unchecked', () => {
    const { container } = render(<RadioV2 label="A" checked={false} />);
    expect(container.firstChild).not.toHaveClass('superui-radio-v2--selected');
  });

  it('applies disabled state class and disables the input', () => {
    const { container } = render(<RadioV2 label="A" disabled />);
    expect(container.firstChild).toHaveClass('superui-radio-v2--disabled');
    expect(screen.getByRole('radio')).toBeDisabled();
  });

  it('applies error state class', () => {
    const { container } = render(<RadioV2 label="A" error />);
    expect(container.firstChild).toHaveClass('superui-radio-v2--error');
  });

  it('sets aria-invalid when error is true', () => {
    render(<RadioV2 label="A" error />);
    expect(screen.getByRole('radio')).toHaveAttribute('aria-invalid', 'true');
  });
});

/* ─── Interactivity ──────────────────────────────────────────────────────────── */

describe('RadioV2 — interactivity', () => {
  it('calls onChange when clicked', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<RadioV2 label="A" onChange={onChange} />);
    await user.click(screen.getByRole('radio'));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it('does not call onChange when disabled', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<RadioV2 label="A" disabled onChange={onChange} />);
    await user.click(screen.getByRole('radio'));
    expect(onChange).not.toHaveBeenCalled();
  });
});

/* ─── Selected by the browser ────────────────────────────────────────────────── */

describe('RadioV2 — defaultChecked', () => {
  const resolveStyle = createStyleResolver(['RadioV2/RadioV2.css']);
  const dot = (radio: HTMLElement) =>
    resolveStyle(radio.nextElementSibling as Element, 'transform', [], '::after');

  it('starts selected and then keeps track by itself', async () => {
    const user = userEvent.setup();
    render(
      <>
        <RadioV2 name="size" value="small" label="Small" defaultChecked />
        <RadioV2 name="size" value="large" label="Large" />
      </>
    );
    const [small, large] = screen.getAllByRole('radio');
    expect(small).toBeChecked();
    expect(dot(small)).toBe('scale(1)');
    await user.click(large);
    expect(large).toBeChecked();
    expect(small).not.toBeChecked();
    expect([dot(small), dot(large)]).toEqual(['scale(0)', 'scale(1)']);
  });

  it('stays unselected with checked={false}', async () => {
    const user = userEvent.setup();
    render(<RadioV2 label="A" checked={false} />);
    await user.click(screen.getByRole('radio'));
    expect(screen.getByRole('radio')).not.toBeChecked();
  });
});

/* ─── Inside a RadioGroup ────────────────────────────────────────────────────── */

describe('RadioV2 — inside a RadioGroup', () => {
  const onChange = vi.fn();
  function Example({ disabled = false }) {
    const [plan, setPlan] = useState('free');
    return (
      <RadioGroup
        legend="Plan"
        name="plan"
        value={plan}
        disabled={disabled}
        onChange={(value) => {
          onChange(value);
          setPlan(value);
        }}
      >
        <RadioV2 value="free" label="Free" />
        <RadioV2 value="pro" label="Pro" name="other" checked />
        <RadioV2 value="team" label="Team" disabled />
        <RadioV2 value="max" label="Max" defaultChecked />
      </RadioGroup>
    );
  }
  const radios = () => screen.getAllByRole<HTMLInputElement>('radio');
  const selected = () => radios().filter((radio) => radio.checked).map((radio) => radio.value);

  beforeEach(() => onChange.mockClear());

  it('takes the name and the selection from the group', () => {
    render(<Example />);
    expect(selected()).toEqual(['free']);
    expect(radios()[0].closest('label')).toHaveClass('superui-radio-v2--selected');
    expect(radios().map((radio) => radio.name)).toEqual(['plan', 'plan', 'plan', 'plan']);
  });

  it('tells the group once when it is clicked', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByText('Pro'));
    expect(onChange.mock.calls).toEqual([['pro']]);
    expect(selected()).toEqual(['pro']);
  });

  it('moves with the arrow keys, past a disabled radio and round the ends', async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.tab();
    expect(radios()[0]).toHaveFocus();
    for (const value of ['pro', 'max', 'free']) {
      await user.keyboard('{ArrowDown}');
      expect(selected()).toEqual([value]);
      expect(document.activeElement).toHaveAttribute('value', value);
    }
    await user.keyboard('{ArrowUp}');
    expect(onChange.mock.calls).toEqual([['pro'], ['max'], ['free'], ['max']]);
  });

  it('is disabled when the group is', async () => {
    const user = userEvent.setup();
    render(<Example disabled />);
    radios().forEach((radio) => expect(radio).toBeDisabled());
    expect(radios()[0].closest('label')).toHaveClass('superui-radio-v2--disabled');
    await user.click(screen.getByText('Pro'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('keeps following checked when it has no value', () => {
    render(
      <RadioGroup legend="Plan" name="plan" value="" onChange={onChange}>
        <RadioV2 label="Free" checked onChange={vi.fn()} />
      </RadioGroup>
    );
    expect(radios()[0]).toBeChecked();
  });

  it('passes axe', async () => {
    const { container } = render(<Example />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

/* ─── Accessibility ──────────────────────────────────────────────────────────── */

describe('RadioV2 — accessibility', () => {
  it('links description via aria-describedby', () => {
    render(<RadioV2 label="A" description="Help text" />);
    const radio = screen.getByRole('radio');
    const descId = radio.getAttribute('aria-describedby');
    expect(descId).toBeTruthy();
    expect(document.getElementById(descId!)).toHaveTextContent('Help text');
  });

  it('passes axe with default props', async () => {
    const { container } = render(<RadioV2 label="Option A" />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
