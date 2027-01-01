import React, { useRef, useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { trackFieldFocus, useFieldFocus } from './fieldFocus';

/** Any field that calls the hook, with the props a test needs. */
function Field(props: React.ComponentProps<'input'>) {
  const ref = useRef<HTMLInputElement>(null);
  useFieldFocus(ref);
  return <input ref={ref} {...props} />;
}

function Choice(props: React.ComponentProps<'select'>) {
  const ref = useRef<HTMLSelectElement>(null);
  useFieldFocus(ref);
  return (
    <select ref={ref} {...props}>
      <option>One</option>
      <option>Two</option>
    </select>
  );
}

const field = (name: string) => screen.getByLabelText(name);
const isTyping = (element: Element) => element.hasAttribute('data-typing');

/* The listeners stay on the document, so each test starts as a page nobody has touched. */
afterEach(() => {
  cleanup();
  fireEvent.blur(window);
});

describe('A field', () => {
  it('shows the ring when reached with Tab', async () => {
    render(<Field aria-label="Name" />);
    await userEvent.tab();
    expect(field('Name')).toHaveFocus();
    expect(isTyping(field('Name'))).toBe(false);
  });

  it('shows the typing look when clicked', async () => {
    render(<Field aria-label="Name" />);
    await userEvent.click(field('Name'));
    expect(isTyping(field('Name'))).toBe(true);
  });

  it('shows the typing look when its label is clicked', async () => {
    render(<label>Name<Field /></label>);
    await userEvent.click(screen.getByText('Name'));
    expect(field('Name')).toHaveFocus();
    expect(isTyping(field('Name'))).toBe(true);
  });

  it('changes from the ring to the typing look at the first edit, not at a key that moves', async () => {
    render(<Field aria-label="Name" defaultValue="Ada" />);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    expect(isTyping(field('Name'))).toBe(false);
    await userEvent.keyboard('b');
    expect(isTyping(field('Name'))).toBe(true);
  });

  it.each([
    ['delete', () => userEvent.keyboard('{Backspace}')],
    ['paste', () => userEvent.paste('text')],
  ])('counts %s as an edit', async (_name, edit) => {
    render(<Field aria-label="Name" defaultValue="Ada" />);
    await userEvent.tab();
    await edit();
    expect(isTyping(field('Name'))).toBe(true);
  });

  it('keeps the typing look when someone moves the caret with the keys', async () => {
    render(<Field aria-label="Name" defaultValue="Ada" />);
    await userEvent.click(field('Name'));
    await userEvent.keyboard('{ArrowLeft}{Home}');
    expect(isTyping(field('Name'))).toBe(true);
  });

  it('gives the next field the ring after Tab, and clears the one before', async () => {
    render(<><Field aria-label="First" /><Field aria-label="Second" /></>);
    await userEvent.click(field('First'));
    await userEvent.keyboard('a');
    await userEvent.tab();
    expect(isTyping(field('First'))).toBe(false);
    expect(field('Second')).toHaveFocus();
    expect(isTyping(field('Second'))).toBe(false);
  });

  it('changes from the ring to the typing look when clicked while it has focus', async () => {
    render(<Field aria-label="Name" />);
    await userEvent.tab();
    await userEvent.click(field('Name'));
    expect(isTyping(field('Name'))).toBe(true);
  });

  it('ignores a value set by code', async () => {
    function Filled() {
      const [value, setValue] = useState('');
      return (
        <>
          <Field aria-label="Name" value={value} onChange={() => undefined} />
          <button onClick={() => setValue('Ada')}>Fill</button>
        </>
      );
    }
    render(<Filled />);
    await userEvent.tab();
    fireEvent.click(screen.getByRole('button'));
    fireEvent.input(field('Name'));
    expect(isTyping(field('Name'))).toBe(false);
  });
});

describe('Focus moved by code', () => {
  it('gives the ring before anyone has touched the page', () => {
    render(<Field aria-label="Name" />);
    field('Name').focus();
    expect(isTyping(field('Name'))).toBe(false);
  });

  it.each([
    ['the ring after a key', () => userEvent.keyboard('{Escape}'), false],
    ['the typing look after a click', () => userEvent.click(document.body), true],
  ])('gives %s', async (_name, act, expected) => {
    render(<Field aria-label="Name" />);
    await act();
    field('Name').focus();
    expect(isTyping(field('Name'))).toBe(expected);
  });
});

describe('A read-only field', () => {
  it('has no ring when clicked itself, and shows it in every other case', async () => {
    render(<><Field aria-label="Code" readOnly /><button>Go</button></>);
    await userEvent.click(field('Code'));
    expect(isTyping(field('Code'))).toBe(true);

    await userEvent.click(screen.getByRole('button'));
    field('Code').focus();
    expect(isTyping(field('Code'))).toBe(false);
  });
});

describe('A select', () => {
  it('has no ring when clicked, and gets it back with the next key', async () => {
    render(<Choice aria-label="Size" />);
    await userEvent.click(field('Size'));
    expect(isTyping(field('Size'))).toBe(true);
    await userEvent.keyboard('{ArrowDown}');
    expect(isTyping(field('Size'))).toBe(false);
  });
});

describe('Leaving the window', () => {
  it('leaves the field as it was', async () => {
    render(<Field aria-label="Name" />);
    const name = field('Name');
    await userEvent.click(name);

    /* The browser sends focusout while the field is still the active element. */
    fireEvent.focusOut(name);
    fireEvent.blur(window);
    expect(isTyping(name)).toBe(true);
    fireEvent.focusIn(name);
    expect(isTyping(name)).toBe(true);
  });
});

describe('A shadow root', () => {
  it('has its own fields tracked', () => {
    const host = document.body.appendChild(document.createElement('div'));
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = '<input id="one"><input id="two">';
    const [one, two] = root.querySelectorAll('input');
    trackFieldFocus(one);

    fireEvent.pointerDown(one, { composed: true });
    one.focus();
    expect(isTyping(one)).toBe(true);
    fireEvent.keyDown(one, { key: 'Tab', composed: true });
    two.focus();
    expect(isTyping(one)).toBe(false);
    expect(isTyping(two)).toBe(false);
    host.remove();
  });
});
