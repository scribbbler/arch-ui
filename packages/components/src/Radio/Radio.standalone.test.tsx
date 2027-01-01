import React, { useState } from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { createStyleResolver } from '../test-utils/cascade';
import { RadioGroup } from '../RadioGroup';
import { Radio } from './Radio';

const resolveStyle = createStyleResolver(['Radio/Radio.css']);
const radio = (name: string) => screen.getByRole('radio', { name });
const dot = (name: string) =>
  resolveStyle(radio(name).nextElementSibling as Element, 'transform', [], '::after');

/* React warns when an input switches between controlled and not, or has no onChange. */
const errors = vi.spyOn(console, 'error');
afterEach(() => {
  expect(errors).not.toHaveBeenCalled();
  errors.mockClear();
});

describe('Radio without a RadioGroup', () => {
  it('follows checked, and tells the parent through onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    function Example() {
      const [size, setSize] = useState('small');
      return ['small', 'large'].map((value) => (
        <Radio
          key={value}
          name="size"
          value={value}
          checked={size === value}
          onChange={(e) => {
            onChange(e.target.value);
            setSize(value);
          }}
        >
          {value}
        </Radio>
      ));
    }
    render(<Example />);
    expect(radio('small')).toBeChecked();
    await user.click(radio('large'));
    expect(onChange.mock.calls).toEqual([['large']]);
    expect(radio('large')).toBeChecked();
    expect(radio('large').closest('label')).toHaveClass('superui-radio--selected');
    expect(radio('small')).not.toBeChecked();
    expect(radio('small').closest('label')).not.toHaveClass('superui-radio--selected');
  });

  it('stays as checked says when the parent does nothing', async () => {
    const user = userEvent.setup();
    render(<Radio value="a" checked={false}>A</Radio>);
    await user.click(radio('A'));
    expect(radio('A')).not.toBeChecked();
  });

  it('starts with defaultChecked and then keeps track by itself', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Radio name="size" value="small" defaultChecked>Small</Radio>
        <Radio name="size" value="large">Large</Radio>
      </>
    );
    expect(radio('Small')).toBeChecked();
    expect(dot('Small')).toBe('scale(1)');
    expect(dot('Large')).toBe('scale(0)');
    await user.click(radio('Large'));
    expect(radio('Small')).not.toBeChecked();
    /* The first radio gets no event, so its look has to come from the browser. */
    expect(dot('Small')).toBe('scale(0)');
    expect(dot('Large')).toBe('scale(1)');
  });

  it('does not change or call onChange when disabled', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Radio value="a" disabled onChange={onChange}>A</Radio>);
    await user.click(radio('A'));
    expect(onChange).not.toHaveBeenCalled();
    expect(radio('A')).not.toBeChecked();
  });

  it('passes axe', async () => {
    const { container } = render(<Radio value="a" defaultChecked>A</Radio>);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('Radio inside a RadioGroup', () => {
  it('leaves everything to the group', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onOwnChange = vi.fn();
    render(
      <RadioGroup legend="Size" name="size" value="small" onChange={onChange}>
        <Radio value="small" checked={false}>Small</Radio>
        <Radio value="medium" checked onChange={onOwnChange}>Medium</Radio>
        <Radio value="large" defaultChecked name="other">Large</Radio>
      </RadioGroup>
    );
    expect(screen.getAllByRole('radio').map((item) => (item as HTMLInputElement).checked)).toEqual([true, false, false]);
    expect(radio('Large')).toHaveAttribute('name', 'size');
    await user.click(radio('Medium'));
    expect(onChange.mock.calls).toEqual([['medium']]);
    expect(onOwnChange).not.toHaveBeenCalled();
  });
});
