import { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import axe from 'axe-core';
import { AccessibilityChecker } from './AccessibilityChecker';
import { getRuleIds } from './check';
import { reveal } from './place';
import { describeRule, WORDS } from './words';

const LONG = { timeout: 12000 };
const tool = () => screen.findByRole('region', { name: 'Accessibility checker' }, LONG);
const heading = (name: string | RegExp) => screen.findByRole('heading', { name }, LONG);

beforeEach(() => {
  vi.stubEnv('NODE_ENV', 'development');
  document.title = 'Bookings';
  document.documentElement.lang = 'en';
});
afterEach(() => {
  sessionStorage.clear();
  vi.unstubAllEnvs();
});

/* These need a layout, which jsdom doesn't have, so the check can't tell. */
const UNSURE = ['color-contrast', 'landmark-one-main', 'page-has-heading-one'];

const page = (extra?: React.ReactNode) => (
  <main>
    <h1>Bookings</h1>
    {extra}
  </main>
);

describe('AccessibilityChecker', () => {
  it.each(['production', 'test'])('does nothing in %s', async (mode) => {
    vi.stubEnv('NODE_ENV', mode);
    const { container } = render(<AccessibilityChecker />);
    await act(() => new Promise((resolve) => { setTimeout(resolve, 100); }));
    expect(container).toBeEmptyDOMElement();
    expect(document.querySelector('[data-superui-checker]')).toBeNull();
  });

  it('renders nothing on a server', () => {
    expect(renderToString(<AccessibilityChecker />)).toBe('');
  });

  it('says what is wrong, for whom, how to fix it and where', async () => {
    render(<>{page(<button id="empty" />)}<AccessibilityChecker defaultIsOpen /></>);
    const item = (await heading(/A button has no words/)).closest('li') as HTMLElement;
    expect(item).toHaveTextContent('People who listen to the page with a screen reader or control it with their voice.');
    expect(item).toHaveTextContent('Write text in it');
    expect(item).toHaveTextContent('<button aria-label="Close">');
    expect(item).toHaveTextContent('notes in the code for screen readers');
    expect(item).toHaveTextContent('#empty');
    expect(screen.getByText(/finds only some problems/)).toBeInTheDocument();
  });

  it('does not report on itself, open or closed', async () => {
    render(<StrictMode>{page()}<AccessibilityChecker defaultIsOpen ignore={UNSURE} /></StrictMode>);
    expect(await heading('Nothing found')).toBeInTheDocument();
  });

  it('checks again after a change, and leaves out rules', async () => {
    const { rerender } = render(<>{page()}<AccessibilityChecker defaultIsOpen ignore={['image-alt', ...UNSURE]} /></>);
    await heading('Nothing found');
    rerender(<>{page(<><img src="data:," /><input /></>)}<AccessibilityChecker defaultIsOpen ignore={['image-alt', ...UNSURE]} /></>);
    expect(await heading(/A field has no label/)).toBeInTheDocument();
    expect(screen.queryByText('image-alt', { exact: false })).toBeNull();
  });

  it('shows an element without changing it', async () => {
    render(<>{page(<button id="empty" />)}<AccessibilityChecker defaultIsOpen /></>);
    const button = await screen.findByRole('button', { name: 'Show on the page: #empty' }, LONG);
    const before = document.querySelector('main')?.outerHTML;
    await userEvent.click(button);
    expect(button).toHaveAccessibleName('Hide the frame: #empty');
    expect(document.querySelector('.superui-checker__highlight')).not.toBeNull();
    expect(document.querySelector('main')?.outerHTML).toBe(before);
    await userEvent.click(button);
    expect(document.querySelector('.superui-checker__highlight')).toBeNull();
  });

  it('opens the first problem, and one at a time', async () => {
    render(<>{page(<><button /><img src="data:," /></>)}<AccessibilityChecker defaultIsOpen /></>);
    const button = await screen.findByRole('button', { name: /A button has no words/ }, LONG);
    const picture = screen.getByRole('button', { name: /A picture has no words/ });
    const state = () => [button, picture].map((one) => one.getAttribute('aria-expanded'));
    expect(state()).toEqual(['true', 'false']);
    await userEvent.click(picture);
    expect(state()).toEqual(['false', 'true']);
    await userEvent.click(picture);
    expect(state()).toEqual(['false', 'false']);
  });

  it('says what to try when it finds nothing', async () => {
    render(<>{page()}<AccessibilityChecker defaultIsOpen ignore={UNSURE} /></>);
    await heading('Nothing found');
    expect(within(await tool()).getAllByRole('listitem')).toHaveLength(3);
  });

  it('moves to another corner, and stays there after the page loads again', async () => {
    const { unmount } = render(<>{page()}<AccessibilityChecker defaultIsOpen ignore={UNSURE} /></>);
    const region = await tool();
    const move = within(region).getByRole('button', { name: 'Move the list to another corner' });
    const seen = [region.className];
    for (let i = 0; i < 4; i += 1) {
      await userEvent.click(move);
      seen.push(region.className);
    }
    expect(seen.map((name) => name.split('--')[1])).toEqual(['bottom-start', 'top-start', 'top-end', 'bottom-end', 'bottom-start']);
    await userEvent.click(move);
    unmount();
    render(<>{page()}<AccessibilityChecker corner="bottom-end" /></>);
    expect(await tool()).toHaveClass('superui-checker--top-start');
  });

  it('works with the keyboard and lets the focus out', async () => {
    const onEscape = vi.fn();
    document.addEventListener('keydown', onEscape);
    render(<>{page()}<AccessibilityChecker /><a href="#after">After</a></>);
    const region = await tool();
    const toggle = within(region).getByRole('button');
    expect(document.body).toHaveFocus();
    act(() => toggle.focus());
    await userEvent.keyboard('{Enter}');
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    onEscape.mockClear();
    await userEvent.keyboard('{Escape}');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
    expect(onEscape).not.toHaveBeenCalled();
    await userEvent.tab();
    expect(region).not.toContainElement(document.activeElement as HTMLElement);
    document.removeEventListener('keydown', onEscape);
  });

  it('waits while people type', async () => {
    const run = vi.spyOn(axe, 'run');
    render(<>{page(<input aria-label="Name" />)}<AccessibilityChecker /></>);
    await waitFor(() => expect(run).toHaveBeenCalled(), LONG);
    await waitFor(async () => expect((await tool()).textContent).not.toContain('Checking'), LONG);
    run.mockClear();
    const field = screen.getByLabelText('Name');
    for (let i = 0; i < 8; i += 1) {
      await userEvent.type(field, 'a');
      field.setAttribute('title', String(i));
      await act(() => new Promise((resolve) => { setTimeout(resolve, 250); }));
    }
    expect(run).not.toHaveBeenCalled();
    await waitFor(() => expect(run).toHaveBeenCalled(), LONG);
    run.mockRestore();
  });

  it('asks axe-core to load nothing and to leave frames alone', async () => {
    const run = vi.spyOn(axe, 'run');
    render(<>{page()}<AccessibilityChecker /></>);
    await waitFor(() => expect(run).toHaveBeenCalled(), LONG);
    for (const call of run.mock.calls) expect(call[1]).toMatchObject({ preload: false, iframes: false });
    run.mockRestore();
  });
});

describe('reveal', () => {
  const at = (x: number, y: number, width: number, height: number) => {
    const element = document.createElement('div');
    element.getBoundingClientRect = () => new DOMRect(x, y, width, height);
    return element;
  };

  it('stays when the element is free, and else goes where it covers the least', () => {
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1000);
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(800);
    const tool = at(12, 400, 320, 388);
    expect(reveal(at(600, 500, 100, 40), tool, 'bottom-start')).toBe('bottom-start');
    expect(reveal(at(20, 500, 100, 40), tool, 'bottom-start')).toBe('top-start');
    expect(reveal(at(20, 100, 100, 600), tool, 'bottom-start')).toBe('top-end');
    vi.restoreAllMocks();
  });
});

describe('AccessibilityChecker words', () => {
  it('has its own words for every rule it runs, and no others', () => {
    expect(Object.keys(WORDS).sort()).toEqual(getRuleIds().sort());
  });

  it('falls back to the words of axe-core for a new rule', () => {
    expect(describeRule({ id: 'new', help: 'Help', description: 'Do this', tags: ['cat.keyboard'] })).toEqual({
      problem: 'Help', fix: 'Do this', hints: [], who: 'People who use only a keyboard',
    });
  });
});
