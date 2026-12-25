import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  Combobox,
  Datepicker,
  Dialog,
  Drawer,
  FocusTrap,
  Modal,
  Sheet,
  Timepicker,
  TimezonePicker,
} from './index';
import { createStyleResolver, readSource } from './test-utils/cascade';

/** How fields with a list or calendar close, on their own and inside overlays. */

const tokens: Record<string, { $value: string }> = JSON.parse(
  readSource('../../tokens/build/json/tokens.json')
);

const options = [
  { id: 'us', label: 'United States' },
  { id: 'ca', label: 'Canada' },
];

const fields = [
  ['Combobox', <Combobox key="field" options={options} />],
  ['Datepicker', <Datepicker key="field" aria-label="Date" />],
  ['Timepicker', <Timepicker key="field" aria-label="Time" />],
  ['TimezonePicker', <TimezonePicker key="field" aria-label="Timezone" />],
] as const;

const overlays: [string, (field: React.ReactNode, onClose: () => void) => React.ReactElement][] = [
  [
    'Dialog',
    (field, onClose) => (
      <Dialog isOpen onClose={onClose} onConfirm={vi.fn()} title="Trip">
        {field}
      </Dialog>
    ),
  ],
  ['Modal', (field, onClose) => <Modal isOpen onClose={onClose}>{field}</Modal>],
  ['Drawer', (field, onClose) => <Drawer isOpen onClose={onClose} aria-label="Trip">{field}</Drawer>],
  ['Sheet', (field, onClose) => <Sheet isOpen onClose={onClose} title="Trip">{field}</Sheet>],
];

const getInput = () => {
  const input = document.querySelector('input');
  if (!input) throw new Error('No input');
  return input;
};

const open = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(getInput());
  expect(getInput()).toHaveAttribute('aria-expanded', 'true');
};

describe('Leaving an open field', () => {
  it.each(fields)('%s closes when focus moves somewhere else', async (_name, field) => {
    const user = userEvent.setup();
    render(
      <>
        {field}
        <button type="button">Next field</button>
      </>
    );
    /* Found first, because looking up roles is slow while the calendar is open. */
    const next = screen.getByRole('button', { name: 'Next field' });
    await open(user);
    act(() => next.focus());
    expect(getInput()).toHaveAttribute('aria-expanded', 'false');
  });

  it.each(fields)('%s closes on Tab at the end of a focus trap', async (_name, field) => {
    const user = userEvent.setup();
    render(
      <FocusTrap active>
        <button type="button">First</button>
        {field}
      </FocusTrap>
    );
    const first = screen.getByRole('button', { name: 'First' });
    await vi.waitFor(() => expect(first).toHaveFocus());
    await open(user);
    await user.tab();
    expect(getInput()).toHaveAttribute('aria-expanded', 'false');
    expect(first).toHaveFocus();
  });

  it.each(fields.filter(([name]) => name !== 'Datepicker'))(
    '%s keeps its scrollable list out of the tab order',
    async (_name, field) => {
      const user = userEvent.setup();
      render(field);
      await open(user);
      expect(screen.getByRole('listbox')).toHaveAttribute('tabindex', '-1');
    }
  );
});

describe('Escape in an open field', () => {
  it.each(fields)('%s marks it as handled only while open', async (_name, field) => {
    const user = userEvent.setup();
    const handled: boolean[] = [];
    const onKeyDown = (event: KeyboardEvent) => {
      /* Read after every other handler has run */
      setTimeout(() => handled.push(event.defaultPrevented));
    };
    document.addEventListener('keydown', onKeyDown, true);
    render(field);
    await open(user);
    await user.keyboard('{Escape}{Escape}');
    await vi.waitFor(() => expect(handled).toEqual([true, false]));
    document.removeEventListener('keydown', onKeyDown, true);
  });
});

describe.each(overlays)('Fields in %s', (name, renderOverlay) => {
  it.each(fields)('%s closes first with Escape, then the overlay', async (_name, field) => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(renderOverlay(field, onClose));
    await open(user);
    await user.keyboard('{Escape}');
    expect(getInput()).toHaveAttribute('aria-expanded', 'false');
    expect(onClose).not.toHaveBeenCalled();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('shows the Combobox list on top', async () => {
    const user = userEvent.setup();
    render(renderOverlay(<Combobox options={options} />, vi.fn()));
    await open(user);
    const getStyle = createStyleResolver(['Combobox/Combobox.css', `${name}/${name}.css`]);
    const getLayer = (element: Element) => {
      const token = getStyle(element, 'z-index').match(/^var\(--(.+)\)$/)?.[1];
      return token ? Number(tokens[token].$value) : 0;
    };
    const layers = Array.from(
      document.querySelectorAll(`[class*="superui-${name.toLowerCase()}"]`),
      getLayer
    );
    expect(Math.max(...layers)).toBeGreaterThan(0);
    expect(getLayer(screen.getByRole('listbox'))).toBeGreaterThan(Math.max(...layers));
  });
});
