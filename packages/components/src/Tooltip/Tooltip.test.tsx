import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, waitFor, fireEvent } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Tooltip } from './Tooltip';

/* ─── Setup ──────────────────────────────────────────────────────────────────── */

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
});

/* ─── Tooltip — rendering ────────────────────────────────────────────────────── */

describe('Tooltip — rendering', () => {
  it('renders the trigger child', () => {
    render(
      <Tooltip content="Save">
        <button>Save</button>
      </Tooltip>
    );
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
  });

  it('renders the tooltip element with role=tooltip', () => {
    render(
      <Tooltip content="Tooltip text">
        <button>Trigger</button>
      </Tooltip>
    );
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
  });

  it('renders tooltip with hidden class initially', () => {
    render(
      <Tooltip content="Hidden">
        <button>Trigger</button>
      </Tooltip>
    );
    expect(screen.getByRole('tooltip')).toHaveClass('superui-tooltip--hidden');
  });

  it('sets aria-describedby on trigger pointing to tooltip id', () => {
    render(
      <Tooltip content="Description">
        <button>Trigger</button>
      </Tooltip>
    );
    const trigger = screen.getByRole('button', { name: 'Trigger' });
    const tooltip = screen.getByRole('tooltip');
    expect(trigger).toHaveAttribute('aria-describedby', tooltip.id);
  });
});

/* ─── Tooltip — hover behaviour ──────────────────────────────────────────────── */

describe('Tooltip — hover behaviour', () => {
  it('shows the tooltip after the delay on mouseenter', () => {
    render(
      <Tooltip content="Hover tooltip" delay={300}>
        <button>Hover me</button>
      </Tooltip>
    );

    const trigger = screen.getByRole('button', { name: 'Hover me' });
    const tooltip = screen.getByRole('tooltip');

    fireEvent.mouseEnter(trigger);
    expect(tooltip).toHaveClass('superui-tooltip--hidden');

    act(() => { vi.advanceTimersByTime(300); });
    expect(tooltip).toHaveClass('superui-tooltip--visible');
  });

  it('hides the tooltip immediately on mouseleave', () => {
    render(
      <Tooltip content="Hover tooltip" delay={300}>
        <button>Hover me</button>
      </Tooltip>
    );

    const trigger = screen.getByRole('button', { name: 'Hover me' });
    const tooltip = screen.getByRole('tooltip');

    fireEvent.mouseEnter(trigger);
    act(() => { vi.advanceTimersByTime(300); });
    expect(tooltip).toHaveClass('superui-tooltip--visible');

    fireEvent.mouseLeave(trigger);
    expect(tooltip).toHaveClass('superui-tooltip--hidden');
  });

  it('does not show tooltip if mouseleave before delay', () => {
    render(
      <Tooltip content="Hover tooltip" delay={300}>
        <button>Quick hover</button>
      </Tooltip>
    );

    const trigger = screen.getByRole('button', { name: 'Quick hover' });
    const tooltip = screen.getByRole('tooltip');

    fireEvent.mouseEnter(trigger);
    act(() => { vi.advanceTimersByTime(100); });
    fireEvent.mouseLeave(trigger);
    act(() => { vi.advanceTimersByTime(300); });

    expect(tooltip).toHaveClass('superui-tooltip--hidden');
  });
});

/* ─── Tooltip — focus behaviour ──────────────────────────────────────────────── */

describe('Tooltip — focus behaviour', () => {
  it('shows the tooltip on focus after delay', () => {
    render(
      <Tooltip content="Focus tooltip" delay={300}>
        <button>Focus me</button>
      </Tooltip>
    );

    const trigger = screen.getByRole('button', { name: 'Focus me' });
    const tooltip = screen.getByRole('tooltip');

    fireEvent.focus(trigger);
    act(() => { vi.advanceTimersByTime(300); });
    expect(tooltip).toHaveClass('superui-tooltip--visible');
  });

  it('hides the tooltip on blur', () => {
    render(
      <Tooltip content="Focus tooltip" delay={300}>
        <button>Focus me</button>
      </Tooltip>
    );

    const trigger = screen.getByRole('button', { name: 'Focus me' });
    const tooltip = screen.getByRole('tooltip');

    fireEvent.focus(trigger);
    act(() => { vi.advanceTimersByTime(300); });
    expect(tooltip).toHaveClass('superui-tooltip--visible');

    fireEvent.blur(trigger);
    expect(tooltip).toHaveClass('superui-tooltip--hidden');
  });
});

/* ─── Tooltip — accessibility ────────────────────────────────────────────────── */

describe('Tooltip — accessibility', () => {
  it('passes axe when hidden', async () => {
    vi.useRealTimers();
    const { container } = render(
      <Tooltip content="Accessible tooltip">
        <button>Trigger</button>
      </Tooltip>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
    vi.useFakeTimers();
  });

  it('passes axe when visible', async () => {
    vi.useRealTimers();

    const { container } = render(
      <Tooltip content="Visible tooltip" delay={0}>
        <button>Trigger</button>
      </Tooltip>
    );

    const trigger = screen.getByRole('button', { name: 'Trigger' });
    fireEvent.mouseEnter(trigger);

    await waitFor(() => {
      expect(screen.getByRole('tooltip')).toHaveClass('superui-tooltip--visible');
    });

    const results = await axe(container);
    expect(results).toHaveNoViolations();
    vi.useFakeTimers();
  });
});

/* ─── Closing and staying ────────────────────────────────────────────────────── */

const isShown = () =>
  screen.getByRole('tooltip', { hidden: true }).classList.contains('superui-tooltip--visible');
const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

function renderShown(trigger: React.ReactElement = <button>Save</button>) {
  render(<><Tooltip content="Save document" delay={0}>{trigger}</Tooltip><button>Other</button></>);
  fireEvent.mouseEnter(screen.getByRole('button', { name: 'Save' }));
  wait(0);
  expect(isShown()).toBe(true);
}

describe('Tooltip — closing and staying', () => {
  it('closes on Escape, and keeps the key from a dialog around it', () => {
    const onKeyDown = vi.fn();
    document.documentElement.addEventListener('keydown', onKeyDown);
    renderShown();
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(isShown()).toBe(false);
    expect(onKeyDown).not.toHaveBeenCalled();
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(onKeyDown).toHaveBeenCalledOnce();
    document.documentElement.removeEventListener('keydown', onKeyDown);
  });

  it('leaves other keys alone', () => {
    renderShown();
    expect(fireEvent.keyDown(document.body, { key: 'a' })).toBe(true);
    expect(isShown()).toBe(true);
  });

  it('stays while the pointer moves onto it, and goes when the pointer leaves', () => {
    renderShown();
    const tooltip = screen.getByRole('tooltip');
    fireEvent.mouseLeave(screen.getByRole('button', { name: 'Save' }), { relatedTarget: tooltip });
    expect(isShown()).toBe(true);
    fireEvent.mouseLeave(tooltip, { relatedTarget: document.body });
    expect(isShown()).toBe(false);
  });

  it('keeps the description the trigger already has', () => {
    render(<Tooltip content="More"><button aria-describedby="mine">Save</button></Tooltip>);
    expect(screen.getByRole('button').getAttribute('aria-describedby')).toMatch(/^mine .+/);
  });

  it('shows an arrow only if you ask', () => {
    const { rerender } = render(<Tooltip content="More"><button>Save</button></Tooltip>);
    expect(document.querySelector('.superui-tooltip__arrow')).toBeNull();
    rerender(<Tooltip content="More" showArrow><button>Save</button></Tooltip>);
    /* A tooltip that has no place yet is in the corner, where its arrow would make the page scroll. */
    expect(document.querySelector('.superui-tooltip__arrow')).toBeNull();
    /* Room for the tooltip, which the test page has none of. */
    const root = document.documentElement;
    vi.spyOn(root, 'clientWidth', 'get').mockReturnValue(1000);
    vi.spyOn(root, 'clientHeight', 'get').mockReturnValue(800);
    vi.spyOn(screen.getByRole('button'), 'getBoundingClientRect').mockReturnValue(new DOMRect(400, 300, 100, 40));
    fireEvent.mouseEnter(screen.getByRole('button'));
    act(() => { vi.advanceTimersByTime(1000); });
    expect(document.querySelector('.superui-tooltip__arrow')).not.toBeNull();
    vi.restoreAllMocks();
  });
});

/* ─── Touch ──────────────────────────────────────────────────────────────────── */

describe('Tooltip — touch', () => {
  const touch = { pointerType: 'touch' };

  it('shows after a hold, without pressing the trigger', () => {
    const onClick = vi.fn();
    const onPointerDown = vi.fn();
    render(<Tooltip content="More"><button onClick={onClick} onPointerDown={onPointerDown}>Save</button></Tooltip>);
    const trigger = screen.getByRole('button');
    fireEvent.pointerDown(trigger, touch);
    wait(500);
    expect(isShown()).toBe(true);
    fireEvent.pointerUp(trigger, touch);
    fireEvent.click(trigger, { detail: 1 });
    expect(isShown()).toBe(true);
    expect(onClick).not.toHaveBeenCalled();
    expect(onPointerDown).toHaveBeenCalledOnce();
    fireEvent.click(trigger, { detail: 1 });
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('never swallows a press from the keyboard', () => {
    const onClick = vi.fn();
    render(<Tooltip content="More"><button onClick={onClick}>Save</button></Tooltip>);
    const trigger = screen.getByRole('button');
    fireEvent.pointerDown(trigger, touch);
    wait(500);
    fireEvent.click(trigger, { detail: 0 });
    expect(onClick).toHaveBeenCalledOnce();
  });

  it.each(['pointerUp', 'pointerCancel'] as const)('shows nothing if the hold is cut short by %s', (event) => {
    const tokens = document.createElement('style');
    tokens.textContent = '* { --motion-semantic-delay-hold: 500ms; }';
    document.head.append(tokens);
    render(<Tooltip content="More"><button>Save</button></Tooltip>);
    fireEvent.pointerDown(screen.getByRole('button'), touch);
    wait(400);
    fireEvent[event](screen.getByRole('button'), touch);
    wait(1000);
    expect(isShown()).toBe(false);
    tokens.remove();
  });

  it('closes on a press anywhere else', () => {
    renderShown();
    fireEvent.pointerDown(screen.getByRole('tooltip'), touch);
    expect(isShown()).toBe(true);
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Other' }), touch);
    expect(isShown()).toBe(false);
  });
});

/* ─── Default delay ──────────────────────────────────────────────────────────── */

describe('Tooltip — default delay', () => {
  it('waits as long as the token says', () => {
    const tokens = document.createElement('style');
    tokens.textContent = '* { --motion-semantic-delay-long: 300ms; }';
    document.head.append(tokens);
    render(
      <Tooltip content="Save document">
        <button>Save</button>
      </Tooltip>
    );
    const tooltip = screen.getByRole('tooltip', { hidden: true });
    act(() => { fireEvent.mouseEnter(screen.getByRole('button')); });
    act(() => { vi.advanceTimersByTime(299); });
    expect(tooltip).toHaveClass('superui-tooltip--hidden');
    act(() => { vi.advanceTimersByTime(1); });
    expect(tooltip).toHaveClass('superui-tooltip--visible');
    tokens.remove();
  });
});

/* ─── Tooltip — opened by the app ────────────────────────────────────────────── */

describe('Tooltip — opened by the app', () => {
  const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
  const isShown = () => screen.getByRole('tooltip', { hidden: true }).closest('.superui-tooltip')?.classList.contains('superui-tooltip--visible');

  it('follows isOpen, and tells the app about Escape', () => {
    const onOpenChange = vi.fn();
    const ui = (isOpen: boolean) => <Tooltip content="New" isOpen={isOpen} onOpenChange={onOpenChange}><button>Share</button></Tooltip>;
    const { rerender } = render(ui(false));
    fireEvent.mouseEnter(screen.getByRole('button'));
    wait(1000);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(isShown()).toBe(false);
    rerender(ui(true));
    expect(isShown()).toBe(true);
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(isShown()).toBe(true);
  });

  it('stays when the pointer passes by, and goes with a press elsewhere', () => {
    render(<><Tooltip content="New" defaultIsOpen><button>Share</button></Tooltip><p>Page</p></>);
    fireEvent.mouseEnter(screen.getByRole('button'));
    fireEvent.mouseLeave(screen.getByRole('button'));
    wait(1000);
    expect(isShown()).toBe(true);
    fireEvent.pointerDown(screen.getByText('Page'));
    expect(isShown()).toBe(false);
    /* From now on it is a usual tooltip. */
    fireEvent.mouseEnter(screen.getByRole('button'));
    wait(1000);
    expect(isShown()).toBe(true);
    fireEvent.mouseLeave(screen.getByRole('button'));
    expect(isShown()).toBe(false);
  });

  it('closes after its time, but not while people point at it', () => {
    render(<Tooltip content="New" defaultIsOpen hideAfter={5000}><button>Share</button></Tooltip>);
    wait(4000);
    fireEvent.mouseEnter(screen.getByRole('tooltip'));
    wait(20000);
    expect(isShown()).toBe(true);
    fireEvent.mouseLeave(screen.getByRole('tooltip'));
    wait(4999);
    expect(isShown()).toBe(true);
    wait(1);
    expect(isShown()).toBe(false);
  });

  it('never takes away a tooltip that people opened themselves', () => {
    render(<Tooltip content="New" delay={0} hideAfter={1000}><button>Share</button></Tooltip>);
    fireEvent.mouseEnter(screen.getByRole('button'));
    wait(20000);
    expect(isShown()).toBe(true);
  });

  it('has a close button that the Tab key reaches next', () => {
    render(<><Tooltip content="New" defaultIsOpen hasCloseButton><button>Share</button></Tooltip><p>Page</p></>);
    const trigger = screen.getByRole('button', { name: 'Share' });
    const close = screen.getByRole('button', { name: 'Close tip' });
    expect(trigger).toHaveAccessibleDescription('New');
    fireEvent.pointerDown(screen.getByText('Page'));
    expect(isShown()).toBe(true);
    act(() => trigger.focus());
    fireEvent.keyDown(trigger, { key: 'Tab' });
    expect(close).toHaveFocus();
    fireEvent.keyDown(close, { key: 'Tab', shiftKey: true });
    expect(trigger).toHaveFocus();
    act(() => close.focus());
    fireEvent.click(close);
    wait(1000);
    expect(trigger).toHaveFocus();
    expect(isShown()).toBe(false);
    expect(screen.queryByRole('button', { name: 'Close tip' })).toBeNull();
  });

  it('takes other words, and passes axe', async () => {
    vi.useRealTimers();
    const { baseElement } = render(<Tooltip content="Neu" defaultIsOpen hasCloseButton labels={{ close: 'Tipp schließen' }}><button>Ofen</button></Tooltip>);
    expect(screen.getByRole('button', { name: 'Tipp schließen' })).toBeInTheDocument();
    expect(await axe(baseElement, { rules: { region: { enabled: false } } })).toHaveNoViolations();
    vi.useFakeTimers();
  });
});

describe('Tooltip — lines up with an end', () => {
  const box = (el: Element, rect: Partial<DOMRect>) => { el.getBoundingClientRect = () => ({ ...rect } as DOMRect); };
  const place = (props: object, dir = 'ltr') => {
    Object.defineProperty(document.documentElement, 'clientWidth', { value: 1000, configurable: true });
    Object.defineProperty(document.documentElement, 'clientHeight', { value: 800, configurable: true });
    render(<Tooltip content="Tip" showArrow {...props}><button>Share</button></Tooltip>);
    box(screen.getByRole('button'), { left: 400, right: 500, width: 100, top: 300, bottom: 348, height: 48 });
    const tip = screen.getByRole('tooltip');
    tip.style.direction = dir;
    box(tip, { width: 60, height: 20 });
    fireEvent.mouseEnter(screen.getByRole('button'));
    act(() => { vi.advanceTimersByTime(1000); });
    return tip;
  };

  it.each([
    [{ position: 'bottom', align: 'start' }, 'ltr', 'left', 400],
    [{ position: 'bottom', align: 'end' }, 'ltr', 'left', 440],
    [{ position: 'top', align: 'start' }, 'rtl', 'left', 440],
    [{ position: 'end', align: 'start' }, 'ltr', 'top', 300],
    [{ position: 'end', align: 'center' }, 'ltr', 'top', 314],
    [{ position: 'start', align: 'end' }, 'ltr', 'top', 328],
  ] as const)('%o in %s', (props, dir, side, at) => {
    const tip = place(props, dir);
    expect(tip.style[side]).toBe(`${at}px`);
    expect(tip.querySelector('.superui-tooltip__arrow')).not.toBeNull();
  });
});

describe('Tooltip — when its trigger is hidden', () => {
  /* What watches the size of the trigger. */
  let watchers: { target: Element; callback: (entries: { target: Element }[]) => void }[] = [];
  const setRects = (count: number) => {
    const trigger = screen.getByRole('button', { hidden: true });
    trigger.getClientRects = () => ({ length: count }) as DOMRectList;
    act(() => watchers.filter(({ target }) => target === trigger).forEach(({ callback }) => callback([{ target: trigger }])));
  };
  beforeEach(() => {
    watchers = [];
    vi.stubGlobal('ResizeObserver', class {
      constructor(private callback: () => void) {}
      observe(target: Element) { watchers.push({ target, callback: this.callback }); }
      disconnect() { watchers = watchers.filter(({ callback }) => callback !== this.callback); }
    });
  });
  afterEach(() => { vi.unstubAllGlobals(); });

  it('closes when people opened it', () => {
    const onOpenChange = vi.fn();
    render(<Tooltip content="Tip" onOpenChange={onOpenChange}><button>Share</button></Tooltip>);
    fireEvent.mouseEnter(screen.getByRole('button'));
    act(() => { vi.advanceTimersByTime(1000); });
    setRects(1);
    expect(screen.getByRole('tooltip')).toHaveClass('superui-tooltip--visible');
    setRects(0);
    expect(screen.getByRole('tooltip')).toHaveClass('superui-tooltip--hidden');
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('hides when the app opened it, and comes back with the trigger', () => {
    const onOpenChange = vi.fn();
    render(<Tooltip content="Tip" isOpen onOpenChange={onOpenChange}><button>Share</button></Tooltip>);
    setRects(0);
    expect(screen.getByRole('tooltip')).toHaveClass('superui-tooltip--hidden');
    expect(onOpenChange).not.toHaveBeenCalled();
    setRects(1);
    expect(screen.getByRole('tooltip')).toHaveClass('superui-tooltip--visible');
  });
});
