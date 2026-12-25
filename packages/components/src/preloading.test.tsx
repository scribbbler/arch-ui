import React from 'react';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Combobox, Datepicker, Textarea, Timepicker, TimezonePicker } from './index';

const fields = {
  Combobox: (preloading: boolean) => <Combobox options={[]} preloading={preloading} />,
  Datepicker: (preloading: boolean) => <Datepicker preloading={preloading} />,
  Timepicker: (preloading: boolean) => <Timepicker preloading={preloading} />,
  TimezonePicker: (preloading: boolean) => <TimezonePicker preloading={preloading} />,
};

describe('preloading', () => {
  afterEach(() => vi.restoreAllMocks());

  /* Returning the skeleton before the hooks made React skip their cleanup, so an
     open field kept listening for clicks on the page, even after it was gone. */
  it.each(Object.entries(fields))('%s stops listening to the page', async (_name, renderField) => {
    const user = userEvent.setup();
    const { container, rerender } = render(renderField(false));
    const added = vi.spyOn(document, 'addEventListener');
    const removed = vi.spyOn(document, 'removeEventListener');
    const listeners = (spy: typeof added | typeof removed) =>
      spy.mock.calls.filter(([type]) => type === 'mousedown').map(([, listener]) => listener);

    await user.click(container.querySelector('input') as HTMLElement);
    expect(listeners(added)).not.toHaveLength(0);
    rerender(renderField(true));
    expect(container.querySelector('.superui-skeleton')).toBeInTheDocument();
    expect(listeners(removed)).toEqual(expect.arrayContaining(listeners(added)));
  });

  it('resets what depends on the field it replaced', async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<Textarea clearable />);
    await user.type(screen.getByRole('textbox'), 'Hello');
    const clearButton = () => container.querySelector('button');
    expect(clearButton()).toBeInTheDocument();
    rerender(<Textarea clearable preloading />);
    rerender(<Textarea clearable />);
    expect(screen.getByRole('textbox')).toHaveValue('');
    expect(clearButton()).not.toBeInTheDocument();
  });

  it('closes an open list', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Combobox options={[]} />);
    await user.click(screen.getByRole('combobox'));
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true');
    rerender(<Combobox options={[]} preloading />);
    rerender(<Combobox options={[]} />);
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false');
  });
});
