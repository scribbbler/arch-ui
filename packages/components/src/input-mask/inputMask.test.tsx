import React, { StrictMode, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { Input } from '../Input';
import { applyMask, isMaskComplete, removeMask, useInputMask } from '.';
import type { InputMask } from '.';

const DATE = '00/00/0000';

describe('applyMask and removeMask', () => {
  it.each([
    ['', DATE, ''],
    ['1', DATE, '1'],
    ['12', DATE, '12'],
    ['120', DATE, '12/0'],
    ['12032027', DATE, '12/03/2027'],
    ['12/03/2027', DATE, '12/03/2027'],
    ['12-03-2027', DATE, '12/03/2027'],
    ['120320279', DATE, '12/03/2027'],
    ['ks42', 'aa-00', 'ks-42'],
    ['4k', '0a', '4k'],
    ['x7', '**', 'x7'],
    ['é1', 'a0', 'é1'],
  ])('%s with %s is "%s"', (text, mask, expected) => {
    expect(applyMask(text, mask)).toBe(expected);
  });

  it('leaves out what does not fit', () => {
    expect(removeMask('a1b2', '00')).toBe('12');
  });

  it('keeps an escaped character as it is', () => {
    expect(applyMask('5', '\\00')).toBe('05');
    expect(removeMask('05', '\\00')).toBe('5');
  });

  it('does not count digits of the mask as typed', () => {
    expect(removeMask('+1 555', '+1 000')).toBe('555');
    expect(applyMask('555', '+1 000')).toBe('+1 555');
  });

  it.each(['١٢٠٣', '۱۲۰۳', '१२०३', '１２０３'])('reads the digits %s', (text) => {
    expect(applyMask(text, DATE)).toBe('12/03');
  });

  it('can choose the mask by what was typed', () => {
    const mask: InputMask = (plain) => (plain.startsWith('3') ? '00-00' : '0000');
    expect(applyMask('3456', mask)).toBe('34-56');
    expect(applyMask('34-56', mask)).toBe('34-56');
    expect(applyMask('4456', mask)).toBe('4456');
  });

  it('knows when it is complete', () => {
    expect(isMaskComplete('12/03/202', DATE)).toBe(false);
    expect(isMaskComplete('12/03/2027', DATE)).toBe(true);
  });
});

function Field({ mask = DATE, start = '', onChange }: { mask?: InputMask; start?: string; onChange?: (v: string) => void }) {
  const [value, setValue] = useState(start);
  const { field, isComplete } = useInputMask({
    mask,
    value,
    onChange: (next) => {
      setValue(next);
      onChange?.(next);
    },
  });
  return <Input aria-label="Date" clearable data-complete={isComplete} {...field} />;
}

const getInput = () => screen.getByRole<HTMLInputElement>('textbox');

const putCaret = (at: number) => {
  getInput().focus();
  getInput().setSelectionRange(at, at);
};

describe('useInputMask', () => {
  it('formats while typing and reports plain text', async () => {
    const onChange = vi.fn();
    render(<StrictMode><Field onChange={onChange} /></StrictMode>);
    await userEvent.type(getInput(), '12032027');
    expect(getInput()).toHaveValue('12/03/2027');
    expect(onChange).toHaveBeenLastCalledWith('12032027');
    expect(onChange).toHaveBeenCalledTimes(8);
    expect(getInput()).toHaveAttribute('data-complete', 'true');
  });

  it('keeps the cursor when typing in the middle', async () => {
    render(<Field start="1303" />);
    putCaret(1);
    await userEvent.keyboard('2');
    expect(getInput()).toHaveValue('12/30/3');
    expect(getInput().selectionStart).toBe(2);
    await userEvent.keyboard('9');
    expect(getInput()).toHaveValue('12/93/03');
    expect(getInput().selectionStart).toBe(4);
  });

  it('steps over what the mask added, then deletes', async () => {
    render(<Field start="1203" />);
    putCaret(3);
    await userEvent.keyboard('{Backspace}');
    expect(getInput()).toHaveValue('12/03');
    expect(getInput().selectionStart).toBe(2);
    await userEvent.keyboard('{Backspace}');
    expect(getInput()).toHaveValue('10/3');
    expect(getInput().selectionStart).toBe(1);
  });

  it('steps over it with Delete too', async () => {
    render(<Field start="1203" />);
    putCaret(2);
    await userEvent.keyboard('{Delete}');
    expect(getInput()).toHaveValue('12/03');
    expect(getInput().selectionStart).toBe(3);
    await userEvent.keyboard('{Delete}');
    expect(getInput()).toHaveValue('12/3');
    expect(getInput().selectionStart).toBe(3);
  });

  it('does not push out the last character of a full field', async () => {
    const onChange = vi.fn();
    render(<Field start="12032027" onChange={onChange} />);
    putCaret(1);
    await userEvent.keyboard('9');
    expect(getInput()).toHaveValue('12/03/2027');
    expect(getInput().selectionStart).toBe(1);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('ignores what does not fit', async () => {
    render(<Field start="1203" />);
    putCaret(2);
    await userEvent.keyboard('x');
    expect(getInput()).toHaveValue('12/03');
    expect(getInput().selectionStart).toBe(2);
  });

  it('takes a pasted text in another format', async () => {
    render(<Field />);
    getInput().focus();
    await userEvent.paste('12.03.2027');
    expect(getInput()).toHaveValue('12/03/2027');
  });

  it('works with the clear button', async () => {
    const onChange = vi.fn();
    render(<Field start="1203" onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Clear input' }));
    expect(getInput()).toHaveValue('');
    expect(onChange).toHaveBeenCalledExactlyOnceWith('');
  });

  it('shows number keys only when the mask has nothing but digits', () => {
    const { rerender } = render(<Field />);
    expect(getInput()).toHaveAttribute('inputmode', 'numeric');
    rerender(<Field mask="aa-00" />);
    expect(getInput()).not.toHaveAttribute('inputmode');
  });

  it('can keep the text itself', async () => {
    function Own() {
      return <Input aria-label="Code" {...useInputMask({ mask: 'aa-00', defaultValue: 'ks4' }).field} />;
    }
    render(<Own />);
    expect(getInput()).toHaveValue('ks-4');
    await userEvent.type(getInput(), '2');
    expect(getInput()).toHaveValue('ks-42');
  });

  it('renders on a server', () => {
    expect(renderToString(<Field start="1203" />)).toContain('value="12/03"');
  });
});
