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
