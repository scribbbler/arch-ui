import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { ErrorIcon } from '@superuikit/icons/ErrorIcon';
import { WarningIcon } from '@superuikit/icons/WarningIcon';
import { axe } from 'vitest-axe';
import { Snackbar, SnackbarProvider, useSnackbar } from './Snackbar';

/* The exit lasts as long as this token says. Tests have no stylesheet, so set it here. */
const exitTime = document.createElement('style');
exitTime.textContent = '* { --motion-semantic-duration-normal: 200ms; }';
beforeEach(() => document.head.append(exitTime));
afterEach(() => exitTime.remove());

/* ─── Snackbar (standalone) — rendering ──────────────────────────────────────── */

describe('Snackbar — rendering', () => {
  it('renders without crashing', () => {
    render(<Snackbar message="Hello" onClose={vi.fn()} autoHideDuration={0} />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  it('renders the message text', () => {
    render(<Snackbar message="Item saved" onClose={vi.fn()} autoHideDuration={0} />);
    expect(screen.getByText('Item saved')).toBeInTheDocument();
  });

  it('renders action button when actionLabel and onAction provided', () => {
    const onAction = vi.fn();
    render(
      <Snackbar
        message="Deleted"
        actionLabel="Undo"
        onAction={onAction}
        onClose={vi.fn()}
        autoHideDuration={0}
      />
    );
    expect(screen.getByText('Undo')).toBeInTheDocument();
  });

  it('does not render action button when actionLabel is absent', () => {
    render(<Snackbar message="Hello" onClose={vi.fn()} autoHideDuration={0} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('applies variant class for error', () => {
    const { container } = render(
      <Snackbar message="Error" variant="error" onClose={vi.fn()} autoHideDuration={0} />
    );
    expect(container.firstChild).toHaveClass('superui-snackbar--error');
  });

  it('applies variant class for success', () => {
    const { container } = render(
      <Snackbar message="Done" variant="success" onClose={vi.fn()} autoHideDuration={0} />
    );
    expect(container.firstChild).toHaveClass('superui-snackbar--success');
  });

  it('uses role="alert" for error variant', () => {
    render(<Snackbar message="Err" variant="error" onClose={vi.fn()} autoHideDuration={0} />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('uses role="status" for default variant', () => {
    render(<Snackbar message="Info" onClose={vi.fn()} autoHideDuration={0} />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('applies a custom className', () => {
    const { container } = render(
      <Snackbar message="Hi" onClose={vi.fn()} autoHideDuration={0} className="custom" />
    );
    expect(container.firstChild).toHaveClass('custom');
  });

  it('forwards a ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Snackbar ref={ref} message="Hi" onClose={vi.fn()} autoHideDuration={0} />);
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('DIV');
  });
});

/* ─── SnackbarProvider + useSnackbar ─────────────────────────────────────────── */

function TestConsumer() {
  const { snackbar } = useSnackbar();
  return (
    <button onClick={() => snackbar({ message: 'Hook message', autoHideDuration: 0 })}>
      Show
    </button>
  );
}

describe('SnackbarProvider + useSnackbar', () => {
  it('renders children without issue', () => {
    render(
      <SnackbarProvider>
        <div>App Content</div>
      </SnackbarProvider>
    );
    expect(screen.getByText('App Content')).toBeInTheDocument();
  });

  it('shows a snackbar via useSnackbar hook', async () => {
    const user = userEvent.setup();
    render(
      <SnackbarProvider>
        <TestConsumer />
      </SnackbarProvider>
    );
    await user.click(screen.getByText('Show'));
    expect(screen.getByText('Hook message')).toBeInTheDocument();
  });

  it('throws if useSnackbar is used outside provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<TestConsumer />)).toThrow(
      'useSnackbar must be used within a SnackbarProvider'
    );
    spy.mockRestore();
  });
});

/* ─── Timers ─────────────────────────────────────────────────────────────────── */

describe('Snackbar — timers', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const advance = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
  const click = (name: string) => act(() => { screen.getByRole('button', { name }).click(); });
  const getSnackbar = (message: string) =>
    screen.queryByText(message)?.closest('.superui-snackbar') ?? null;

  function Triggers({ onAction }: { onAction?: () => void }) {
    const { snackbar } = useSnackbar();
    return (
      <>
        <button type="button" onClick={() => snackbar({ message: 'First', autoHideDuration: 1000, actionLabel: 'Undo', onAction })}>Add first</button>
        <button type="button" onClick={() => snackbar({ message: 'Second', autoHideDuration: 1000 })}>Add second</button>
        <button type="button" onClick={() => snackbar({ message: 'Fixed', autoHideDuration: 0 })}>Add fixed</button>
      </>
    );
  }

  const renderSnackbars = (onAction?: () => void) =>
    render(
      <SnackbarProvider>
        <Triggers onAction={onAction} />
      </SnackbarProvider>
    );

  it('keeps the time of a snackbar when another is added, and gives that one its full time', () => {
    renderSnackbars();
    click('Add first');
    advance(700);
    click('Add second');
    expect(getSnackbar('Second')).toBeNull();
    advance(299);
    expect(getSnackbar('First')).not.toHaveClass('superui-snackbar--exiting');
    advance(1);
    expect(getSnackbar('First')).toHaveClass('superui-snackbar--exiting');
    advance(200);
    expect(getSnackbar('First')).toBeNull();
    expect(getSnackbar('Second')).not.toHaveClass('superui-snackbar--exiting');
    advance(999);
    expect(getSnackbar('Second')).not.toHaveClass('superui-snackbar--exiting');
    advance(1);
    expect(getSnackbar('Second')).toHaveClass('superui-snackbar--exiting');
    advance(200);
    expect(getSnackbar('Second')).toBeNull();
  });

  it('removes a closing snackbar on time when another is added during its exit', () => {
    renderSnackbars();
    click('Add first');
    advance(1100);
    expect(getSnackbar('First')).toHaveClass('superui-snackbar--exiting');
    click('Add second');
    advance(100);
    expect(getSnackbar('First')).toBeNull();
    expect(getSnackbar('Second')).not.toBeNull();
  });

  it('calls the latest onClose once when it re-renders during its exit', () => {
    const first = vi.fn();
    const latest = vi.fn();
    const { rerender } = render(<Snackbar message="M" autoHideDuration={1000} onClose={first} />);
    advance(1100);
    rerender(<Snackbar message="M" autoHideDuration={2000} onClose={latest} />);
    advance(99);
    expect(latest).not.toHaveBeenCalled();
    advance(1);
    expect(latest).toHaveBeenCalledOnce();
    advance(5000);
    expect(latest).toHaveBeenCalledOnce();
    expect(first).not.toHaveBeenCalled();
  });

  it('does not call onClose after it is removed', () => {
    const onClose = vi.fn();
    const { unmount } = render(<Snackbar message="M" autoHideDuration={1000} onClose={onClose} />);
    advance(1100);
    unmount();
    advance(1000);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('works in StrictMode', () => {
    const onClose = vi.fn();
    render(
      <React.StrictMode>
        <Snackbar message="M" autoHideDuration={1000} onClose={onClose} />
      </React.StrictMode>
    );
    advance(1200);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('runs the action without closing or changing the schedule', () => {
    const onAction = vi.fn();
    renderSnackbars(onAction);
    click('Add first');
    advance(500);
    click('Undo');
    expect(onAction).toHaveBeenCalledOnce();
    advance(499);
    expect(getSnackbar('First')).not.toHaveClass('superui-snackbar--exiting');
    advance(201);
    expect(getSnackbar('First')).toBeNull();
  });

  it('keeps a snackbar with autoHideDuration 0 when others come and go', () => {
    renderSnackbars();
    click('Add fixed');
    click('Add first');
    advance(30000);
    expect(getSnackbar('First')).toBeNull();
    expect(getSnackbar('Fixed')).not.toHaveClass('superui-snackbar--exiting');
  });
});

/* ─── Accessibility ──────────────────────────────────────────────────────────── */

describe('Snackbar — accessibility', () => {
  it('has aria-live polite for default variant', () => {
    render(<Snackbar message="Info" onClose={vi.fn()} autoHideDuration={0} />);
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
  });

  it('has aria-live assertive for error variant', () => {
    render(<Snackbar message="Err" variant="error" onClose={vi.fn()} autoHideDuration={0} />);
    expect(screen.getByRole('alert')).toHaveAttribute('aria-live', 'assertive');
  });

  it('passes axe', async () => {
    const { container } = render(
      <Snackbar message="Accessible snackbar" onClose={vi.fn()} autoHideDuration={0} />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

/* ─── Unmounting ─────────────────────────────────────────────────────────────── */

describe('Snackbar — unmounting', () => {
  afterEach(() => vi.useRealTimers());

  it.each([
    { when: 'before the hide time', wait: 500 },
    { when: 'while it is closing', wait: 1100 },
  ])('does not call onClose after it unmounts $when', ({ wait }) => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const { unmount } = render(
      <Snackbar message="Saved" autoHideDuration={1000} onClose={onClose} />
    );
    act(() => vi.advanceTimersByTime(wait));
    unmount();
    expect(vi.getTimerCount()).toBe(0);
    act(() => vi.advanceTimersByTime(5000));
    expect(onClose).not.toHaveBeenCalled();
  });
});

/* ─── Icon ───────────────────────────────────────────────────────────────────── */

describe('Snackbar — icon', () => {
  it.each([
    ['success', CheckCircleIcon],
    ['warning', WarningIcon],
    ['error', ErrorIcon],
  ] as const)('shows a filled %s icon that screen readers skip', (variant, StatusIcon) => {
    const pathOf = (element: Element | null) => element?.querySelector('path')?.getAttribute('d');
    const expected = render(<StatusIcon filled />).container;
    const { container } = render(<Snackbar message="M" autoHideDuration={0} onClose={vi.fn()} variant={variant} />);
    const icon = container.querySelector('.superui-snackbar__icon');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(pathOf(icon)).toBeTruthy();
    expect(pathOf(icon)).toBe(pathOf(expected));
  });

  it('shows no icon in the default variant', () => {
    const { container } = render(<Snackbar message="M" autoHideDuration={0} onClose={vi.fn()} variant="default" />);
    expect(container.querySelector('.superui-snackbar__icon')).not.toBeInTheDocument();
  });

  it('shows your own icon instead', () => {
    const { container } = render(<Snackbar message="M" autoHideDuration={0} onClose={vi.fn()} variant="success" icon={<i data-testid="own" />} />);
    expect(screen.getByTestId('own')).toBeInTheDocument();
    expect(container.querySelector('svg.superui-snackbar__status-icon')).not.toBeInTheDocument();
  });

  it('hides the icon when it is null', () => {
    const { container } = render(<Snackbar message="M" autoHideDuration={0} onClose={vi.fn()} variant="success" icon={null} />);
    expect(container.querySelector('.superui-snackbar__icon')).not.toBeInTheDocument();
  });
});

/* ─── Section settings ───────────────────────────────────────────────────────── */

describe('SnackbarProvider — in a section with its own look', () => {
  it('keeps the theme, accent and density of the section', () => {
    function Trigger() {
      const { snackbar } = useSnackbar();
      return <button type="button" onClick={() => snackbar({ message: 'Saved', autoHideDuration: 0 })}>Show</button>;
    }
    const { container } = render(
      <div data-theme="dark" data-accent="purple" data-density="compact">
        <SnackbarProvider>
          <Trigger />
        </SnackbarProvider>
      </div>
    );
    act(() => screen.getByRole('button', { name: 'Show' }).click());
    const message = screen.getByRole('status');
    expect(container).not.toContainElement(message);
    const section = message.closest('[data-theme]');
    expect(section).toHaveAttribute('data-theme', 'dark');
    expect(section).toHaveAttribute('data-accent', 'purple');
    expect(section).toHaveAttribute('data-density', 'compact');
  });
});

describe('SnackbarProvider — labels', () => {
  it('can name its place in another language', () => {
    const Show = () => {
      const { snackbar } = useSnackbar();
      return <button type="button" onClick={() => snackbar({ message: 'Saved' })}>Show</button>;
    };
    render(<SnackbarProvider labels={{ notifications: 'Avis' }}><Show /></SnackbarProvider>);
    /* An empty place would only be in the way. */
    expect(screen.queryByRole('region')).toBeNull();
    act(() => screen.getByRole('button', { name: 'Show' }).click());
    expect(screen.getByRole('region', { name: 'Avis' })).toBeInTheDocument();
  });
});
