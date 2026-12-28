import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import userEvent from '@testing-library/user-event';
import { createStyleResolver } from '../test-utils/cascade';
import { AppNavBar, type NavItem } from './AppNavBar';

const resolveStyle = createStyleResolver(['AppNavBar/AppNavBar.css'], { queries: { '(max-width: 768px)': false, '(hover: hover)': true } });
const ITEMS: NavItem[] = [{ label: 'Home', href: '/' }, { label: 'Files', href: '/files' }, { label: 'Team', href: '/team' }];

/** Each item is 100px wide. Items that are put away have no width, as in the browser. */
let room = 300;
let observers: Array<() => void> = [];
const resize = () => observers.forEach((call) => call());

beforeEach(() => {
  room = 300;
  observers = [];
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback: () => void) { observers.push(callback); }
    observe() {}
    disconnect() {}
  });
  const isAway = (list: Element) => list.parentElement?.classList.contains('superui-app-nav-bar--no-room');
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(function (this: Element) { return isAway(this) ? 0 : room; });
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockImplementation(function (this: Element) {
    return isAway(this) ? 0 : Math.max(room, this.children.length * 100);
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const bar = () => screen.getAllByRole('navigation')[0];
const button = () => document.querySelector('.superui-app-nav-bar__side-menu-btn') as HTMLButtonElement;
const list = () => document.querySelector('.superui-app-nav-bar__items') as HTMLElement;

describe('AppNavBar with little room', () => {
  it('moves the items into the menu when they do not fit, on a wide screen too', () => {
    room = 200;
    render(<AppNavBar title="Workspace" items={ITEMS} hasPhoneMenu />);
    expect(resolveStyle(list(), 'display')).toBe('none');
    expect(resolveStyle(button(), 'display')).toBe('flex');
  });

  it('keeps them in the bar when they fit', () => {
    render(<AppNavBar title="Workspace" items={ITEMS} hasPhoneMenu />);
    expect(resolveStyle(list(), 'display')).toBe('flex');
    expect(resolveStyle(button(), 'display')).toBe('none');
  });

  it('follows the width of the bar, both ways', () => {
    render(<AppNavBar title="Workspace" items={ITEMS} hasPhoneMenu />);
    room = 200;
    act(() => resize());
    expect(resolveStyle(list(), 'display')).toBe('none');
    room = 400;
    act(() => resize());
    expect(resolveStyle(list(), 'display')).toBe('flex');
  });

  it('looks again when the items change', () => {
    const { rerender } = render(<AppNavBar items={ITEMS} hasPhoneMenu />);
    rerender(<AppNavBar items={[...ITEMS, { label: 'Reports', href: '/reports' }]} hasPhoneMenu />);
    expect(resolveStyle(list(), 'display')).toBe('none');
    rerender(<AppNavBar items={ITEMS} hasPhoneMenu />);
    expect(resolveStyle(list(), 'display')).toBe('flex');
  });

  it('closes the menu when the items are back in the bar', async () => {
    room = 200;
    render(<AppNavBar title="Workspace" items={ITEMS} hasPhoneMenu />);
    await userEvent.click(button());
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    /* What the stylesheet does when there is room. */
    button().style.display = 'none';
    room = 400;
    act(() => resize());
    expect(button()).toHaveAttribute('aria-expanded', 'false');
  });

  it('scrolls sideways without a menu', () => {
    room = 100;
    render(<AppNavBar title="Workspace" items={ITEMS} />);
    expect(bar()).not.toHaveClass('superui-app-nav-bar--no-room');
    expect(resolveStyle(list(), 'overflow-x')).toBe('auto');
  });

  it('renders the items on a server', () => {
    expect(renderToString(<AppNavBar items={ITEMS} hasPhoneMenu />)).toContain('Team');
  });

  it('has a menu button that is large enough for a thumb', () => {
    render(<AppNavBar title="Workspace" items={ITEMS} hasPhoneMenu />);
    expect(resolveStyle(button(), 'inline-size')).toBe('var(--size-target-minimum)');
    expect(resolveStyle(button(), 'block-size')).toBe('var(--size-target-minimum)');
  });
});
