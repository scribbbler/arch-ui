import React, { useRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { SnackbarProvider, useSnackbar, type SnackbarHandle, type SnackbarPosition } from '../Snackbar';
import { ToastProvider, useToast, type ToastHandle, type ToastOptions } from '../Toast';
import { createStyleResolver } from '../test-utils/cascade';

/* Changing an open Toast or Snackbar, and the time they stay. */

const exitTime = document.createElement('style');
exitTime.textContent = '* { --motion-semantic-duration-normal: 200ms; }';

beforeEach(() => {
  document.head.append(exitTime);
  vi.useFakeTimers();
});
afterEach(() => {
  exitTime.remove();
  vi.useRealTimers();
});

const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

let toast: (options: ToastOptions) => ToastHandle;
let snackbar: ReturnType<typeof useSnackbar>['snackbar'];

function Grab() {
  toast = useToast().toast;
  snackbar = useSnackbar().snackbar;
  return null;
}

const start = (position?: SnackbarPosition) =>
  render(<ToastProvider><SnackbarProvider position={position}><Grab /></SnackbarProvider></ToastProvider>);

const open = (options: ToastOptions) => {
  let handle: ToastHandle | undefined;
  act(() => { handle = toast(options); });
  return handle as ToastHandle;
};
const update = (handle: ToastHandle, options: Partial<ToastOptions>) => {
  let isDone: boolean | undefined;
  act(() => { isDone = handle.update(options); });
  return isDone;
};
const box = () => document.querySelector('.superui-toast');

describe('Changing an open toast', () => {
  it('goes from saving to saved in the same place, and keeps what you leave out', () => {
    start();
    const saving = open({ title: 'Saving', description: 'Sales report', isLoading: true });
    const before = box();
    expect(before?.querySelector('.superui-loading-mark--turning')).not.toBeNull();
    expect(update(saving, { title: 'Saved', variant: 'success', isLoading: false })).toBe(true);
    expect(box()).toBe(before);
    expect(screen.getByRole('status')).toHaveTextContent('SavedSales report');
    expect(before?.querySelector('.superui-loading-mark')).toBeNull();
    expect(before?.querySelector('.superui-toast__status-icon')).not.toBeNull();
  });

  it('stays while it loads, then closes after its usual time', () => {
    start();
    const saving = open({ title: 'Saving', isLoading: true });
    wait(60_000);
    expect(box()).not.toBeNull();
    update(saving, { title: 'Saved', isLoading: false });
    wait(4999);
    expect(box()).not.toHaveClass('superui-toast--exiting');
    wait(1);
    expect(box()).toHaveClass('superui-toast--exiting');
    wait(200);
    expect(box()).toBeNull();
  });

  it('becomes an alert when it went wrong', () => {
    start();
    update(open({ title: 'Saving', isLoading: true }), { title: "Couldn't save", variant: 'danger', isLoading: false });
    expect(screen.getByRole('alert')).toHaveTextContent("Couldn't save");
  });

  it('gives new words their full time, but not new progress', () => {
    start();
    const handle = open({ title: 'One', duration: 1000 });
    wait(900);
    update(handle, { title: 'Two' });
    wait(900);
    expect(box()).not.toHaveClass('superui-toast--exiting');
    update(handle, { progress: 50 });
    wait(100);
    expect(box()).toHaveClass('superui-toast--exiting');
  });

  it('stays when new words arrive while it closes', () => {
    start();
    const handle = open({ title: 'One', duration: 1000 });
    wait(1100);
    expect(update(handle, { title: 'Two' })).toBe(true);
    expect(box()).not.toHaveClass('superui-toast--exiting');
    wait(500);
    expect(box()).toHaveTextContent('Two');
  });

  it('tells you when it was already closed', () => {
    start();
    const handle = open({ title: 'One', duration: 1000 });
    wait(1200);
    expect(update(handle, { title: 'Two' })).toBe(false);
    expect(box()).toBeNull();
  });

  it('closes from code, with its animation', () => {
    start();
    const handle = open({ title: 'One', duration: 0 });
    act(() => handle.close());
    expect(box()).toHaveClass('superui-toast--exiting');
    expect(update(handle, { title: 'Two' })).toBe(false);
    wait(200);
    expect(box()).toBeNull();
    act(() => handle.close());
  });

  it('works in StrictMode', () => {
    render(<React.StrictMode><ToastProvider><SnackbarProvider><Grab /></SnackbarProvider></ToastProvider></React.StrictMode>);
    const handle = open({ title: 'One', duration: 1000 });
    update(handle, { title: 'Two' });
    wait(1000);
    wait(200);
    expect(box()).toBeNull();
  });
});

describe('The time stops', () => {
  it('while the keyboard is inside, and goes on after', () => {
    start();
    open({ title: 'One', duration: 1000 });
    wait(600);
    const close = screen.getByRole('button', { name: 'Close' });
    const matches = vi.spyOn(close, 'matches').mockReturnValue(true);
    act(() => close.focus());
    wait(5000);
    expect(box()).not.toHaveClass('superui-toast--exiting');
    act(() => close.blur());
    wait(399);
    expect(box()).not.toHaveClass('superui-toast--exiting');
    wait(1);
    expect(box()).toHaveClass('superui-toast--exiting');
    matches.mockRestore();
  });

  it('not for a click, which would keep it open for good', () => {
    start();
    open({ title: 'One', duration: 1000 });
    const close = screen.getByRole('button', { name: 'Close' });
    const matches = vi.spyOn(close, 'matches').mockReturnValue(false);
    act(() => close.focus());
    wait(1000);
    expect(box()).toHaveClass('superui-toast--exiting');
    matches.mockRestore();
  });

  it('under the mouse, also when the words change there', () => {
    start();
    const handle = open({ title: 'One', duration: 1000 });
    fireEvent.mouseEnter(box() as Element);
    update(handle, { title: 'Two' });
    wait(5000);
    expect(box()).not.toHaveClass('superui-toast--exiting');
    fireEvent.mouseLeave(box() as Element);
    wait(1000);
    expect(box()).toHaveClass('superui-toast--exiting');
  });

  it('for a snackbar too', () => {
    start();
    act(() => { snackbar({ message: 'File deleted', autoHideDuration: 1000 }); });
    const bar = screen.getByRole('status');
    fireEvent.mouseEnter(bar);
    wait(5000);
    expect(bar).not.toHaveClass('superui-snackbar--exiting');
    fireEvent.mouseLeave(bar);
    wait(1000);
    expect(bar).toHaveClass('superui-snackbar--exiting');
  });
});

describe('Snackbar', () => {
  it('shows progress, and can be changed and closed', async () => {
    start();
    let handle: SnackbarHandle | undefined;
    act(() => { handle = snackbar({ message: 'Uploading', isLoading: true, progress: 37 }); });
    const bar = screen.getByRole('status');
    const ring = () => bar.querySelector<HTMLElement>('.superui-loading-mark');
    expect(ring()?.style.getPropertyValue('--superui-progress-value')).toBe('37%');
    act(() => { handle?.update({ progress: 140 }); });
    expect(ring()?.style.getPropertyValue('--superui-progress-value')).toBe('100%');
    act(() => { handle?.update({ message: 'Uploaded', isLoading: false, variant: 'success' }); });
    expect(bar).toHaveTextContent('Uploaded');
    vi.useRealTimers();
    expect(await axe(document.body, { rules: { region: { enabled: false } } })).toHaveNoViolations();
    vi.useFakeTimers();
    act(() => handle?.close());
    wait(200);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  const resolve = createStyleResolver(['Snackbar/Snackbar.css']);
  it.each([
    [undefined, 'inset-block-end', 'center'],
    ['bottom-center', 'inset-block-end', 'center'],
    ['bottom-left', 'inset-block-end', 'flex-start'],
    ['bottom-right', 'inset-block-end', 'flex-end'],
    ['top-center', 'inset-block-start', 'center'],
    ['top-left', 'inset-block-start', 'flex-start'],
    ['top-right', 'inset-block-start', 'flex-end'],
  ] as const)('shows at %s', (position, edge, align) => {
    start(position);
    const container = document.querySelector('.superui-snackbar-container') as Element;
    expect(resolve(container, edge)).toMatch(/^0(px)?$/);
    expect(resolve(container, 'align-items')).toBe(align);
  });
});

describe('More messages than there is room for', () => {
  const bars = () => screen.queryAllByRole('status').map((bar) => bar.textContent);
  const send = (message: string, options = {}) => {
    let handle: SnackbarHandle | undefined;
    act(() => { handle = snackbar({ message, autoHideDuration: 1000, ...options }); });
    return handle as SnackbarHandle;
  };

  it('shows one snackbar at a time, in order, each for its full time', () => {
    start();
    const undo = vi.fn();
    send('One');
    wait(500);
    send('Two', { actionLabel: 'Undo', onAction: undo });
    send('Three');
    expect(bars()).toEqual(['One']);
    wait(500);
    /* The first one is on its way out, and nothing lies over it. */
    expect(bars()).toEqual(['One']);
    wait(200);
    expect(bars()).toEqual(['TwoUndo']);
    wait(999);
    expect(screen.getByRole('status')).not.toHaveClass('superui-snackbar--exiting');
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(undo).toHaveBeenCalledOnce();
    wait(1);
    wait(200);
    expect(bars()).toEqual(['Three']);
  });

  it('changes one that waits, and takes one that waits out of the line', () => {
    start();
    send('One');
    const second = send('Two');
    const third = send('Three');
    act(() => second.close());
    act(() => { expect(third.update({ message: 'Changed' })).toBe(true); });
    expect(second.update({ message: 'Too late' })).toBe(false);
    expect(bars()).toEqual(['One']);
    wait(1000);
    wait(200);
    expect(bars()).toEqual(['Changed']);
  });

  it('lets an error go before the others, but never cuts off the open one', () => {
    start();
    send('One');
    send('Two');
    send('Offline', { variant: 'error' });
    send('Not sent', { variant: 'error' });
    expect(bars()).toEqual(['One']);
    expect(screen.queryByRole('alert')).toBeNull();
    const next = () => { wait(1000); wait(200); };
    next();
    expect(screen.getByRole('alert')).toHaveTextContent('Offline');
    next();
    expect(screen.getByRole('alert')).toHaveTextContent('Not sent');
    next();
    expect(bars()).toEqual(['Two']);
  });

  it('shows an error beside a snackbar that stays open, and keeps the others waiting', () => {
    start();
    const saving = send('Saving', { isLoading: true, autoHideDuration: undefined });
    send('Two');
    expect(bars()).toEqual(['Saving']);
    send('Offline', { variant: 'error' });
    send('Not sent', { variant: 'error' });
    expect(bars()).toEqual(['Saving']);
    expect(screen.getAllByRole('alert').map((bar) => bar.textContent)).toEqual(['Offline']);
    wait(1000);
    wait(200);
    expect(screen.getAllByRole('alert').map((bar) => bar.textContent)).toEqual(['Not sent']);
    act(() => { saving.update({ message: 'Saved', isLoading: false, autoHideDuration: 3000 }); });
    wait(1000);
    wait(200);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(bars()).toEqual(['Saved']);
    wait(1800);
    wait(200);
    expect(bars()).toEqual(['Two']);
  });

  it('lets a message that waits go first when it turns into an error', () => {
    start();
    send('One');
    send('Two');
    const third = send('Three');
    act(() => { third.update({ message: 'Failed', variant: 'error' }); });
    wait(1000);
    wait(200);
    expect(screen.getByRole('alert')).toHaveTextContent('Failed');
  });

  it('shows an error as a fourth toast when three stay open, and not one more', () => {
    start();
    ['A', 'B', 'C'].forEach((title) => open({ title, duration: 0 }));
    open({ title: 'D' });
    open({ title: 'E', variant: 'danger', duration: 0 });
    open({ title: 'F', variant: 'danger', duration: 0 });
    expect(bars()).toEqual(['A', 'B', 'C']);
    expect(screen.getAllByRole('alert').map((toast) => toast.textContent)).toEqual(['E']);
  });

  it('shows three toasts', () => {
    start();
    ['A', 'B', 'C', 'D'].forEach((title) => open({ title, duration: title === 'B' ? 500 : 1000 }));
    expect(bars()).toEqual(['A', 'B', 'C']);
    wait(500);
    wait(200);
    expect(bars()).toEqual(['A', 'C', 'D']);
  });
});

it('keeps the ref of a toast that changes', () => {
  function Example() {
    const ref = useRef<ToastHandle>(null);
    const { toast: show } = useToast();
    return <button onClick={() => { ref.current ??= show({ title: 'One' }); ref.current.update({ title: 'Two' }); }}>Go</button>;
  }
  render(<ToastProvider><Example /></ToastProvider>);
  act(() => screen.getByRole('button', { name: 'Go' }).click());
  expect(screen.getByRole('status')).toHaveTextContent('Two');
});
