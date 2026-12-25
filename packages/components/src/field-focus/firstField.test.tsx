import React, { useEffect, useRef, useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { flushSync } from 'react-dom';
import { cleanup, render, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider, createTheme } from '../Theme';
import { trackFieldFocus, useFieldFocus } from './fieldFocus';

/**
 * The first field on a page appears after a click, for example in a dialog, so nothing
 * was listening when the click happened. Each test gets a page of its own, in a frame,
 * because the listeners stay on a page once added.
 */

function Field({ focus, ...rest }: { focus: 'auto' | 'effect' }) {
  const ref = useRef<HTMLInputElement>(null);
  useFieldFocus(ref);
  useEffect(() => {
    if (focus === 'effect') ref.current?.focus();
  }, [focus]);
  return <input ref={ref} autoFocus={focus === 'auto'} aria-label="Name" {...rest} />;
}

function Page({ focus, wait }: { focus: 'auto' | 'effect'; wait?: boolean }) {
  const [open, setOpen] = useState(false);
  /* A browser renders before the click ends. The test library waits, so this does it by hand. */
  const show = () =>
    wait ? setTimeout(() => setOpen(true), 5) : flushSync(() => setOpen(true));
  return (
    <>
      <button onClick={show}>Open</button>
      {open && <Field focus={focus} />}
    </>
  );
}

const frames: HTMLIFrameElement[] = [];
afterEach(() => {
  cleanup();
  frames.splice(0).forEach((frame) => frame.remove());
});

function newPage(ui: React.ReactElement) {
  const frame = document.body.appendChild(document.createElement('iframe'));
  frames.push(frame);
  const page = frame.contentDocument as Document;
  render(ui, { container: page.body.appendChild(page.createElement('div')) });
  return { page, screen: within(page.body), user: userEvent.setup({ document: page }) };
}

describe('The first field on a page', () => {
  it.each(['auto', 'effect'] as const)(
    'has the typing look when a click opened it (focus: %s)',
    async (focus) => {
      const { page, screen, user } = newPage(<Page focus={focus} />);
      await user.click(screen.getByRole('button'));
      const field = screen.getByRole('textbox');
      expect(page.activeElement).toBe(field);
      expect(field).toHaveAttribute('data-typing');
    },
  );

  it.each(['auto', 'effect'] as const)(
    'has the ring when Enter opened it (focus: %s)',
    async (focus) => {
      const { page, screen, user } = newPage(<Page focus={focus} />);
      await user.tab();
      await user.keyboard('{Enter}');
      const field = screen.getByRole('textbox');
      expect(page.activeElement).toBe(field);
      expect(field).not.toHaveAttribute('data-typing');
    },
  );

  it.each([
    ['clicked', false],
    ['reached with Tab', true],
  ])('follows the button that still has focus, when %s', (_name, hasRing) => {
    const { page } = newPage(<button>Open</button>);
    const button = page.querySelector('button') as HTMLButtonElement;
    button.focus();
    /* jsdom doesn't know how focus got there */
    button.matches = (selector) => (selector === ':focus-visible' ? hasRing : false);
    const field = page.body.appendChild(page.createElement('input'));
    trackFieldFocus(field);
    field.focus();
    expect(field.hasAttribute('data-typing')).toBe(!hasRing);
  });

  it('has the ring when nobody has touched the page', () => {
    const { page } = newPage(<p>Text</p>);
    const field = page.body.appendChild(page.createElement('input'));
    field.focus();
    trackFieldFocus(field);
    expect(field).not.toHaveAttribute('data-typing');
  });
});

/* This one uses the main page, where the provider starts listening. */
describe('ThemeProvider', () => {
  it('knows about a click before the first field appears', async () => {
    const theme = createTheme({ colorScheme: 'light' });
    const { getByRole, findByRole } = render(
      <ThemeProvider theme={theme}><Page focus="auto" wait /></ThemeProvider>,
    );
    await userEvent.click(getByRole('button'));
    const field = await findByRole('textbox');
    await waitFor(() => expect(field).toHaveFocus());
    expect(field).toHaveAttribute('data-typing');
  });
});
