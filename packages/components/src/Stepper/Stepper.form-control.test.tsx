import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { FormControl, FormErrorMessage, FormHelperText, FormLabel } from '../FormControl';
import { Rating } from '../Rating';
import { createStyleResolver } from '../test-utils/cascade';
import { Stepper } from './Stepper';

const onChange = vi.fn();
beforeEach(() => onChange.mockClear());
const plain = <Stepper value={3} onChange={onChange} />;
const editable = <Stepper isEditable value={3} onChange={onChange} />;
const rating = <Rating value={3} onChange={onChange} />;
const all: Array<[string, React.ReactElement, 'group' | 'spinbutton' | 'radiogroup']> = [
  ['Stepper', plain, 'group'],
  ['Stepper with typing', editable, 'spinbutton'],
  ['Rating', rating, 'radiogroup'],
];

describe('Stepper and Rating in a FormControl', () => {
  it.each(all)('%s takes its label, messages and states', async (_, field, role) => {
    const { container, rerender } = render(
      <FormControl id="f" required invalid>
        <FormLabel>Copies</FormLabel>
        {field}
        <FormErrorMessage>Wrong</FormErrorMessage>
        <FormHelperText>Help</FormHelperText>
      </FormControl>
    );
    const element = screen.getByRole(role, { name: /^Copies/ });
    expect(element.id).toBe('f');
    expect(element).toHaveAccessibleDescription('Wrong Help');
    if (role !== 'group') {
      expect(element).toHaveAttribute('aria-required', 'true');
      expect(element).toHaveAttribute('aria-invalid', 'true');
    } else {
      expect(element).toHaveClass('superui-stepper--invalid');
    }
    expect(await axe(container)).toHaveNoViolations();

    for (const state of [{ disabled: true }, { readOnly: true }]) {
      rerender(<FormControl id="f" {...state}><FormLabel>Copies</FormLabel>{field}</FormControl>);
      screen.queryAllByRole('button').concat(screen.queryAllByRole('radio')).forEach((button) => expect(button).toBeDisabled());
      fireEvent.keyDown(role === 'radiogroup' ? screen.getAllByRole('radio')[2] : screen.getByRole(role), { key: 'ArrowUp' });
      fireEvent.click(screen.getByText('Copies'));
      expect(onChange).not.toHaveBeenCalled();
      expect(await axe(container)).toHaveNoViolations();
    }
  });

  it('lets their own props win', () => {
    render(
      <FormControl id="f" disabled readOnly invalid>
        <FormLabel>Copies</FormLabel>
        <Stepper id="own" isEditable disabled={false} readOnly={false} aria-invalid={false} aria-label="Plates" value={3} onChange={onChange} />
        <Rating id="stars" disabled={false} readOnly={false} aria-invalid={false} aria-label="Delivery" value={3} onChange={onChange} />
      </FormControl>
    );
    const field = screen.getByRole('spinbutton', { name: 'Plates' });
    expect(field).toBeEnabled();
    expect(field).not.toHaveAttribute('readonly');
    expect(field).not.toHaveAttribute('aria-invalid');
    expect(document.getElementById('own')).toBe(screen.getByRole('group', { name: 'Plates' }));
    const stars = screen.getByRole('radiogroup', { name: 'Delivery' });
    expect(stars.id).toBe('stars');
    expect(stars).not.toHaveAttribute('aria-disabled');
    expect(stars).not.toHaveAttribute('aria-readonly');
    expect(stars).not.toHaveAttribute('aria-invalid');
    expect(screen.getByRole('radio', { checked: true })).toBeEnabled();
  });

  it('has a name of its own without one', () => {
    render(<><h2 id="heading">Pages</h2><Stepper aria-label="Copies" value={1} onChange={onChange} /><Stepper aria-labelledby="heading" isEditable value={1} onChange={onChange} /><Stepper labels={{ group: 'Aantal' }} value={1} onChange={onChange} /></>);
    for (const name of ['Copies', 'Pages', 'Aantal']) expect(screen.getByRole('group', { name })).toBeInTheDocument();
    expect(screen.getByRole('spinbutton', { name: 'Pages' })).toBeInTheDocument();
  });

  it('leaves a compact rating alone', () => {
    render(<FormControl id="f" disabled><FormLabel>Delivery</FormLabel><Rating isCompact value={4.7} /></FormControl>);
    expect(screen.getByRole('img', { name: '4.7 out of 5' })).not.toHaveAttribute('id');
  });
});

it('shows its number in gray when disabled, also without typing', () => {
  const resolveStyle = createStyleResolver(['Stepper/Stepper.css']);
  const { container, rerender } = render(<Stepper value={2} onChange={() => undefined} />);
  const number = () => container.querySelector('.superui-stepper__value') as HTMLElement;
  expect(resolveStyle(number(), 'color')).toBe('var(--color-text-default)');
  rerender(<Stepper disabled value={2} onChange={() => undefined} />);
  expect(resolveStyle(number(), 'color')).toBe('var(--color-field-text-disabled)');
});
