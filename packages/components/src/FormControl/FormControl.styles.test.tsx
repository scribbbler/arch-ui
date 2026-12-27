import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createStyleResolver } from '../test-utils/cascade';
import { Input } from '../Input';
import { FormControl, FormLabel } from '.';

const resolveStyle = createStyleResolver(['FormControl/FormControl.css']);

describe('FormControl styles', () => {
  it('has more space above the next label than above a button', () => {
    render(
      <form>
        <FormControl><FormLabel>Name</FormLabel><Input /></FormControl>
        <FormControl><FormLabel>Email</FormLabel><Input /></FormControl>
        <button type="submit">Sign up</button>
      </form>
    );
    const [name, email] = ['Name', 'Email'].map((label) => screen.getByLabelText(label).closest('.superui-form-control') as HTMLElement);
    expect(resolveStyle(name, 'margin-block-end')).toBe('calc(var(--form-control-gap) + var(--form-control-label-gap))');
    expect(resolveStyle(email, 'margin-block-end')).toBe('var(--form-control-gap)');
    /* Space above would push the second of two fields side by side down. */
    expect(resolveStyle(email, 'margin-block-start')).toBe('');
  });
});
