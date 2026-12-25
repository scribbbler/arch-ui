import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStyleResolver } from '../test-utils/cascade';
import { PinCode } from './PinCode';

/** Style regression tests. See src/test-utils/cascade.ts for how styles are resolved. */

const resolveStyle = createStyleResolver(['PinCode/PinCode.css']);
const thick = 'var(--border-width-strong) solid var(--color-field-border-typing)';

function Pin(props: Partial<React.ComponentProps<typeof PinCode>>) {
  const [value, setValue] = React.useState('');
  return <PinCode value={value} onChange={setValue} {...props} />;
}

describe('PinCode styles', () => {
  it('shows the ring on a field reached with Tab, and the thick outline on the next one after typing', async () => {
    const user = userEvent.setup();
    render(<Pin />);
    const [first, second] = screen.getAllByRole('textbox');
    await user.tab();
    expect(first).toHaveFocus();
    expect(resolveStyle(first, 'outline')).toBe(
      'var(--border-width-focus) solid var(--color-border-focus)'
    );
    await user.keyboard('1');
    expect(second).toHaveFocus();
    expect(resolveStyle(second, 'outline')).toBe(thick);
    expect(resolveStyle(first, 'outline')).toBe('none');
  });

  it('reads left to right in right-to-left pages, for typing, arrows, Backspace and paste', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <div dir="rtl">
        <Pin />
      </div>
    );
    const digits = container.querySelector('.superui-pincode__digits');
    expect(digits).toHaveAttribute('dir', 'ltr');
    const fields = screen.getAllByRole('textbox') as HTMLInputElement[];
    expect(fields.every((field) => field.parentElement === digits)).toBe(true);
    const values = () => fields.map((field) => field.value);

    await user.click(fields[0]);
    await user.keyboard('123');
    expect(values()).toEqual(['1', '2', '3', '']);
    expect(fields[3]).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(fields[2]).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(fields[3]).toHaveFocus();
    await user.keyboard('{Backspace}');
    expect(values()).toEqual(['1', '2', '', '']);
    expect(fields[2]).toHaveFocus();
    await user.paste('9876');
    expect(values()).toEqual(['9', '8', '7', '6']);
  });

  it('has a red outline in every field when there is an error', () => {
    render(<PinCode value="12" onChange={vi.fn()} error />);
    for (const field of screen.getAllByRole('textbox')) {
      expect(resolveStyle(field, 'border-color')).toBe('var(--color-field-border-danger)');
    }
  });

  it('hides the outline when disabled, with an error too', () => {
    render(<PinCode value="12" onChange={vi.fn()} error disabled />);
    expect(resolveStyle(screen.getAllByRole('textbox')[0], 'border-color')).toBe(
      'var(--color-field-border-disabled)'
    );
  });
});
