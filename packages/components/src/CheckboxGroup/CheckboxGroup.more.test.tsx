import { StrictMode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { axe } from 'vitest-axe';
import { Checkbox, CheckboxGroup, CheckboxV2, FormControl, Radio, RadioGroup, RadioV2 } from '..';

const box = (name: string) => screen.getByRole('checkbox', { name }) as HTMLInputElement;
const all = () => box('All');

describe('CheckboxGroup with a value', () => {
  it('keeps what is checked, for both kinds of checkbox', async () => {
    const onChange = vi.fn();
    render(
      <CheckboxGroup legend="Days" name="day" defaultValue={['mon']} onChange={onChange}>
        <Checkbox value="mon">Mon</Checkbox>
        <CheckboxV2 value="tue" label="Tue" />
      </CheckboxGroup>
    );
    expect(box('Mon')).toBeChecked();
    expect(box('Tue').name).toBe('day');
    await userEvent.click(box('Tue'));
    expect(onChange).toHaveBeenLastCalledWith(['mon', 'tue']);
    await userEvent.click(box('Mon'));
    expect(onChange).toHaveBeenLastCalledWith(['tue']);
    expect(box('Mon')).not.toBeChecked();
  });

  it('leaves each checkbox alone without a value', () => {
    render(<CheckboxGroup legend="Days"><Checkbox value="mon" checked onChange={() => {}}>Mon</Checkbox></CheckboxGroup>);
    expect(box('Mon')).toBeChecked();
  });
});

describe('Select all', () => {
  const group = (defaultValue: string[], onChange?: (value: string[]) => void) => (
    <CheckboxGroup legend="Days" selectAllLabel="All" defaultValue={defaultValue} onChange={onChange}>
      <Checkbox value="mon">Mon</Checkbox>
      <Checkbox value="tue">Tue</Checkbox>
      <Checkbox value="wed" disabled>Wed</Checkbox>
    </CheckboxGroup>
  );

  it('shows none, some and all, and skips disabled ones', async () => {
    const onChange = vi.fn();
    render(<StrictMode>{group([], onChange)}</StrictMode>);
    expect(all()).not.toBeChecked();
    await userEvent.click(box('Mon'));
    expect(all()).toBePartiallyChecked();
    await userEvent.click(all());
    expect(onChange).toHaveBeenLastCalledWith(['mon', 'tue']);
    expect(all()).toBeChecked();
    expect(all().indeterminate).toBe(false);
    expect(box('Wed')).not.toBeChecked();
    await userEvent.click(all());
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  it('keeps a disabled one that is checked', async () => {
    const onChange = vi.fn();
    render(group(['wed'], onChange));
    expect(all()).toBePartiallyChecked();
    await userEvent.click(all());
    expect(onChange).toHaveBeenLastCalledWith(['wed', 'mon', 'tue']);
    await userEvent.click(all());
    expect(onChange).toHaveBeenLastCalledWith(['wed']);
  });

  it('passes axe and works on a server', async () => {
    const { container } = render(group(['mon']));
    expect(await axe(container)).toHaveNoViolations();
    expect(renderToString(group(['mon']))).toContain('All');
  });
});

describe('Group errors', () => {
  it('belong to the checkbox group and to each checkbox', async () => {
    const { container } = render(
      <CheckboxGroup legend="Days" required errorMessage="Pick a day.">
        <Checkbox value="mon">Mon</Checkbox>
        <CheckboxV2 value="tue" label="Tue" />
      </CheckboxGroup>
    );
    expect(screen.getByRole('group')).toHaveAccessibleDescription('Pick a day.');
    expect(screen.getByRole('alert')).toHaveTextContent('Pick a day.');
    screen.getAllByRole('checkbox').forEach((input) => expect(input).toBeInvalid());
    expect(screen.getByText('Days')).toHaveAttribute('data-required', 'true');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('belong to the radio group, and turn each radio red', async () => {
    const { container } = render(
      <RadioGroup legend="Day" name="day" value="" onChange={() => {}} required errorMessage="Pick a day.">
        <Radio value="mon">Mon</Radio>
        <RadioV2 value="tue" label="Tue" />
      </RadioGroup>
    );
    const group = screen.getByRole('radiogroup');
    expect(group).toBeInvalid();
    expect(group).toBeRequired();
    expect(group).toHaveAccessibleDescription('Pick a day.');
    expect(container.querySelector('.superui-radio')).toHaveClass('superui-radio--error');
    expect(container.querySelector('.superui-radio-v2')).toHaveClass('superui-radio-v2--error');
    screen.getAllByRole('radio').forEach((input) => expect(input).toBeRequired());
    expect(await axe(container)).toHaveNoViolations();
  });

  it('come from FormControl too, inside a group and on their own', () => {
    const { container } = render(
      <FormControl invalid disabled>
        <Checkbox>Alone</Checkbox>
        <CheckboxGroup legend="A"><Checkbox>In a group</Checkbox></CheckboxGroup>
        <Radio value="a">Alone</Radio>
        <RadioGroup legend="B" name="b" value="" onChange={() => {}}><Radio value="b">In a group</Radio></RadioGroup>
      </FormControl>
    );
    expect(container.querySelectorAll('.superui-checkbox--error, .superui-radio--error')).toHaveLength(4);
    container.querySelectorAll('input').forEach((input) => expect(input).toBeDisabled());
  });
});
