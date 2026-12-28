import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Radio } from './Radio';
import { RadioGroup } from '../RadioGroup/RadioGroup';
import { createStyleResolver } from '../test-utils/cascade';

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

function WrappedRadio({
  value = 'a',
  selectedValue = '',
  disabled = false,
  groupDisabled = false,
  onChange = vi.fn(),
  children = 'Option A',
}: {
  value?: string;
  selectedValue?: string;
  disabled?: boolean;
  groupDisabled?: boolean;
  onChange?: (v: string) => void;
  children?: React.ReactNode;
}) {
  return (
    <RadioGroup
      legend="Test group"
      name="test"
      value={selectedValue}
      onChange={onChange}
      disabled={groupDisabled}
    >
      <Radio value={value} disabled={disabled}>
        {children}
      </Radio>
    </RadioGroup>
  );
}

/* ─── Rendering ──────────────────────────────────────────────────────────────── */

describe('Radio — rendering', () => {
  it('renders without crashing', () => {
    render(<WrappedRadio />);
    expect(screen.getByRole('radio')).toBeInTheDocument();
  });

  it('renders a real <input type="radio">', () => {
    render(<WrappedRadio />);
    const input = screen.getByRole('radio');
    expect(input.tagName).toBe('INPUT');
    expect(input).toHaveAttribute('type', 'radio');
  });

  it('renders label text as children', () => {
    render(<WrappedRadio>My radio label</WrappedRadio>);
    expect(screen.getByText('My radio label')).toBeInTheDocument();
  });

  it('forwards a ref to the native input', () => {
    const ref = React.createRef<HTMLInputElement>();
    render(
      <RadioGroup legend="Test" name="test" value="" onChange={vi.fn()}>
        <Radio ref={ref} value="a">Option A</Radio>
      </RadioGroup>
    );
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('INPUT');
  });

  it('applies a custom className to the wrapper label', () => {
    render(
      <RadioGroup legend="Test" name="test" value="" onChange={vi.fn()}>
        <Radio value="a" className="my-radio">Option A</Radio>
      </RadioGroup>
    );
    const label = screen.getByRole('radio').closest('label');
    expect(label).toHaveClass('my-radio');
  });
});

/* ─── Selected state ─────────────────────────────────────────────────────────── */

describe('Radio — selected state', () => {
  it('applies superui-radio--selected class when its value matches group value', () => {
    render(<WrappedRadio value="a" selectedValue="a" />);
    const label = screen.getByRole('radio').closest('label');
    expect(label).toHaveClass('superui-radio--selected');
  });

  it('does not apply superui-radio--selected when value does not match', () => {
    render(<WrappedRadio value="a" selectedValue="b" />);
    const label = screen.getByRole('radio').closest('label');
    expect(label).not.toHaveClass('superui-radio--selected');
  });

  it('is checked when selected', () => {
    render(<WrappedRadio value="a" selectedValue="a" />);
    expect(screen.getByRole('radio')).toBeChecked();
  });

  it('is not checked when not selected', () => {
    render(<WrappedRadio value="a" selectedValue="b" />);
    expect(screen.getByRole('radio')).not.toBeChecked();
  });
});

/* ─── Disabled state ─────────────────────────────────────────────────────────── */

describe('Radio — disabled state', () => {
  it('is disabled when disabled prop is true', () => {
    render(<WrappedRadio disabled />);
    expect(screen.getByRole('radio')).toBeDisabled();
  });

  it('applies superui-radio--disabled class when disabled', () => {
    render(<WrappedRadio disabled />);
    const label = screen.getByRole('radio').closest('label');
    expect(label).toHaveClass('superui-radio--disabled');
  });

  it('is disabled when parent group is disabled', () => {
    render(<WrappedRadio groupDisabled />);
    expect(screen.getByRole('radio')).toBeDisabled();
  });
});

/* ─── Accessibility ──────────────────────────────────────────────────────────── */

describe('Radio — accessibility', () => {
  it('passes axe when unselected', async () => {
    const { container } = render(
      <RadioGroup legend="Colour" name="colour" value="" onChange={vi.fn()}>
        <Radio value="red">Red</Radio>
        <Radio value="blue">Blue</Radio>
      </RadioGroup>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe when one radio is selected', async () => {
    const { container } = render(
      <RadioGroup legend="Colour" name="colour" value="red" onChange={vi.fn()}>
        <Radio value="red">Red</Radio>
        <Radio value="blue">Blue</Radio>
      </RadioGroup>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe when disabled', async () => {
    const { container } = render(
      <RadioGroup legend="Colour" name="colour" value="" onChange={vi.fn()} disabled>
        <Radio value="red">Red</Radio>
      </RadioGroup>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

/* ─── Tab order ──────────────────────────────────────────────────────────────── */

describe('Radio — tab order', () => {
  const renderGroup = (value: string) =>
    render(
      <RadioGroup legend="Size" name="size" value={value} onChange={() => undefined}>
        <Radio value="small">Small</Radio>
        <Radio value="large">Large</Radio>
      </RadioGroup>
    );

  it('can be reached with Tab when nothing is selected', async () => {
    const user = userEvent.setup();
    renderGroup('');
    await user.tab();
    expect(screen.getByRole('radio', { name: 'Small' })).toHaveFocus();
  });

  it('goes to the selected radio with Tab', async () => {
    const user = userEvent.setup();
    renderGroup('large');
    await user.tab();
    expect(screen.getByRole('radio', { name: 'Large' })).toHaveFocus();
  });
});

describe('Radio — error', () => {
  it('says that it is wrong, and leaves it to its group in one', () => {
    render(<Radio name="size" value="a" error>Small</Radio>);
    expect(screen.getByRole('radio')).toHaveAttribute('aria-invalid', 'true');
  });

  it('has the circle on the first line of a long label', () => {
    const resolve = createStyleResolver(['Radio/Radio.css']);
    render(
      <>
        <Radio name="size" value="a">Beside</Radio>
        <Radio name="size" value="b" labelPlacement="top">Above</Radio>
      </>
    );
    const wrapper = (name: string) => screen.getByText(name).closest('label') as Element;
    expect(resolve(wrapper('Beside'), 'align-items')).toBe('flex-start');
    expect(resolve(wrapper('Above'), 'align-items')).toBe('center');
    const space = (name: string) => resolve(wrapper(name).querySelector('.superui-radio__circle') as Element, 'margin-block-start');
    expect(space('Beside')).toContain('line-height');
    expect(space('Above')).toBe('0px');
  });
});
