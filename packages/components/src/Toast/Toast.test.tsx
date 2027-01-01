import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { ErrorIcon } from '@superuikit/icons/ErrorIcon';
import { WarningIcon } from '@superuikit/icons/WarningIcon';
import { axe } from 'vitest-axe';
import { Toast, ToastProvider, useToast } from './Toast';

/* The exit lasts as long as this token says. Tests have no stylesheet, so set it here. */
const exitTime = document.createElement('style');
exitTime.textContent = '* { --motion-semantic-duration-normal: 200ms; }';
beforeEach(() => document.head.append(exitTime));
afterEach(() => exitTime.remove());

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

/** Renders a component that can trigger toasts for testing. */
function ToastTrigger({
  variant = 'default' as const,
  duration = 5000,
  title = 'Test toast',
  description,
}: {
  variant?: 'default' | 'success' | 'warning' | 'danger';
  duration?: number;
  title?: string;
  description?: string;
}) {
  const { toast } = useToast();
  return (
    <button
      type="button"
      onClick={() => toast({ title, description, variant, duration })}
    >
      Add toast
    </button>
  );
}

/* ─── Individual Toast ───────────────────────────────────────────────────────── */

describe('Toast — individual component', () => {
  it('renders title', () => {
    render(<Toast title="Hello" onClose={vi.fn()} />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });

  it('renders description', () => {
    render(<Toast title="T" description="Details here." onClose={vi.fn()} />);
    expect(screen.getByText('Details here.')).toBeInTheDocument();
  });

  it('renders a close button', () => {
    render(<Toast title="T" onClose={vi.fn()} />);
    expect(
      screen.getByRole('button', { name: 'Close' })
    ).toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', async () => {
    vi.useFakeTimers();
    const handler = vi.fn();
    render(<Toast title="T" onClose={handler} duration={0} />);
    const btn = screen.getByRole('button', { name: 'Close' });
    await act(async () => { btn.click(); });
    act(() => { vi.advanceTimersByTime(300); });
    expect(handler).toHaveBeenCalled();
    vi.useRealTimers();
  });

  it('forwards ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<Toast ref={ref} title="T" onClose={vi.fn()} duration={0} />);
    expect(ref.current).not.toBeNull();
  });
});

/* ─── aria-live per variant ──────────────────────────────────────────────────── */

describe('Toast — aria-live per variant', () => {
  it('uses aria-live="polite" for default variant', () => {
    render(<Toast title="T" onClose={vi.fn()} duration={0} />);
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
  });

  it('uses aria-live="polite" for success variant', () => {
    render(<Toast title="T" variant="success" onClose={vi.fn()} duration={0} />);
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
  });

  it('uses aria-live="polite" for warning variant', () => {
    render(<Toast title="T" variant="warning" onClose={vi.fn()} duration={0} />);
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
  });

  it('uses aria-live="assertive" for danger variant', () => {
    render(<Toast title="T" variant="danger" onClose={vi.fn()} duration={0} />);
    expect(screen.getByRole('alert')).toHaveAttribute('aria-live', 'assertive');
  });
});

/* ─── useToast — adds toast ──────────────────────────────────────────────────── */

describe('useToast — adds toast', () => {
  it('adds a toast to the DOM when toast() is called', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ToastTrigger title="Imperative toast" />
      </ToastProvider>
    );
    await user.click(screen.getByRole('button', { name: 'Add toast' }));
    expect(screen.getByText('Imperative toast')).toBeInTheDocument();
  });

  it('adds multiple toasts', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ToastTrigger title="Notification" />
      </ToastProvider>
    );
    await user.click(screen.getByRole('button', { name: 'Add toast' }));
    await user.click(screen.getByRole('button', { name: 'Add toast' }));
    expect(screen.getAllByText('Notification')).toHaveLength(2);
  });

  it('renders description when provided', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ToastTrigger title="T" description="Extra detail" />
      </ToastProvider>
    );
    await user.click(screen.getByRole('button', { name: 'Add toast' }));
    expect(screen.getByText('Extra detail')).toBeInTheDocument();
  });
});

/* ─── Auto-dismiss ───────────────────────────────────────────────────────────── */

describe('useToast — auto-dismiss', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('removes the toast after the duration elapses', async () => {
    render(
      <ToastProvider>
        <ToastTrigger title="Auto dismiss" duration={1000} />
      </ToastProvider>
    );
    const btn = screen.getByRole('button', { name: 'Add toast' });
    await act(async () => { btn.click(); });
    expect(screen.getByText('Auto dismiss')).toBeInTheDocument();

    act(() => { vi.advanceTimersByTime(1500); });

    expect(screen.queryByText('Auto dismiss')).not.toBeInTheDocument();
  });

  it('does not auto-dismiss when duration=0', async () => {
    render(
      <ToastProvider>
        <ToastTrigger title="Persistent" duration={0} />
      </ToastProvider>
    );
    const btn = screen.getByRole('button', { name: 'Add toast' });
    await act(async () => { btn.click(); });

    act(() => { vi.advanceTimersByTime(30000); });

    expect(screen.getByText('Persistent')).toBeInTheDocument();
  });
});

/* ─── Timers ─────────────────────────────────────────────────────────────────── */

describe('Toast — timers', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const advance = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
  const getToast = (title: string) => screen.queryByText(title)?.closest('.superui-toast') ?? null;

  function renderToasts() {
    render(
      <ToastProvider>
        <Triggers />
      </ToastProvider>
    );
    return (name: string) => act(() => { screen.getByRole('button', { name }).click(); });
  }

  function Triggers() {
    const { toast } = useToast();
    return (
      <>
        <button type="button" onClick={() => toast({ title: 'First', duration: 1000 })}>Add first</button>
        <button type="button" onClick={() => toast({ title: 'Second', duration: 1000 })}>Add second</button>
        <button type="button" onClick={() => toast({ title: 'Fixed', duration: 0 })}>Add fixed</button>
      </>
    );
  }

  it('closes each toast on its own schedule when another is added', () => {
    const click = renderToasts();
    click('Add first');
    advance(800);
    click('Add second');
    advance(199);
    expect(getToast('First')).not.toHaveClass('superui-toast--exiting');
    advance(1);
    expect(getToast('First')).toHaveClass('superui-toast--exiting');
    advance(200);
    expect(getToast('First')).toBeNull();
    expect(getToast('Second')).not.toHaveClass('superui-toast--exiting');
    advance(600);
    expect(getToast('Second')).toHaveClass('superui-toast--exiting');
    advance(200);
    expect(getToast('Second')).toBeNull();
  });

  it('removes a closing toast when another is added during its exit', () => {
    const click = renderToasts();
    click('Add first');
    advance(1100);
    expect(getToast('First')).toHaveClass('superui-toast--exiting');
    click('Add second');
    advance(100);
    expect(getToast('First')).toBeNull();
    expect(getToast('Second')).not.toBeNull();
  });

  it('removes a manually closed toast when another is added during its exit', () => {
    const click = renderToasts();
    click('Add first');
    click('Close');
    advance(100);
    click('Add second');
    advance(100);
    expect(getToast('First')).toBeNull();
  });

  it('removes a closing toast when the pointer enters and leaves during its exit', () => {
    const click = renderToasts();
    click('Add first');
    advance(1100);
    const toast = getToast('First') as Element;
    fireEvent.mouseEnter(toast);
    fireEvent.mouseLeave(toast);
    advance(100);
    expect(getToast('First')).toBeNull();
  });

  it('stays paused on hover when another toast is added, then finishes its time', () => {
    const click = renderToasts();
    click('Add first');
    advance(400);
    fireEvent.mouseEnter(getToast('First') as Element);
    click('Add fixed');
    advance(5000);
    expect(getToast('First')).not.toHaveClass('superui-toast--exiting');
    fireEvent.mouseLeave(getToast('First') as Element);
    advance(599);
    expect(getToast('First')).not.toHaveClass('superui-toast--exiting');
    advance(1);
    expect(getToast('First')).toHaveClass('superui-toast--exiting');
    advance(200);
    expect(getToast('First')).toBeNull();
    expect(getToast('Fixed')).not.toBeNull();
  });

  it('calls the latest onClose, once', () => {
    const first = vi.fn();
    const latest = vi.fn();
    const { rerender } = render(<Toast title="T" duration={1000} onClose={first} />);
    advance(1100);
    rerender(<Toast title="T" duration={1000} onClose={latest} />);
    act(() => { screen.getByRole('button', { name: 'Close' }).click(); });
    advance(2000);
    expect(first).not.toHaveBeenCalled();
    expect(latest).toHaveBeenCalledOnce();
  });

  it('does not call onClose after it is removed', () => {
    const onClose = vi.fn();
    const { unmount } = render(<Toast title="T" duration={0} onClose={onClose} />);
    act(() => { screen.getByRole('button', { name: 'Close' }).click(); });
    unmount();
    advance(1000);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('works in StrictMode', () => {
    const onClose = vi.fn();
    render(
      <React.StrictMode>
        <Toast title="T" duration={1000} onClose={onClose} />
      </React.StrictMode>
    );
    advance(1200);
    expect(onClose).toHaveBeenCalledOnce();
  });
});

/* ─── useToast — throws without provider ────────────────────────────────────── */

describe('useToast — error without provider', () => {
  it('throws when used outside ToastProvider', () => {
    function Broken() {
      useToast();
      return null;
    }

    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Broken />)).toThrow(
      'useToast must be used within a ToastProvider'
    );
    spy.mockRestore();
  });
});

/* ─── Labels (i18n) ─────────────────────────────────────────────────────────── */

describe('Toast — labels (i18n)', () => {
  it('uses default dismiss label', () => {
    render(<Toast title="T" onClose={vi.fn()} duration={0} />);
    expect(
      screen.getByRole('button', { name: 'Close' })
    ).toBeInTheDocument();
  });

  it('accepts a custom dismiss label', () => {
    render(
      <Toast
        title="T"
        onClose={vi.fn()}
        duration={0}
        labels={{ dismiss: 'Ignorer' }}
      />
    );
    expect(
      screen.getByRole('button', { name: 'Ignorer' })
    ).toBeInTheDocument();
  });

  it('accepts a custom notifications label on ToastProvider', async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider labels={{ notifications: 'Avis' }}>
        <ToastTrigger title="T" />
      </ToastProvider>
    );
    /* An empty place would only be in the way. */
    expect(screen.queryByRole('region')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Add toast' }));
    expect(screen.getByRole('region', { name: 'Avis' })).toContainElement(screen.getByRole('status'));
  });
});

/* ─── Accessibility ──────────────────────────────────────────────────────────── */

describe('Toast — accessibility', () => {
  it('passes axe for default variant', async () => {
    const { container } = render(
      <Toast title="Notification" onClose={vi.fn()} duration={0} />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe for success variant', async () => {
    const { container } = render(
      <Toast title="Saved" variant="success" onClose={vi.fn()} duration={0} />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe for warning variant', async () => {
    const { container } = render(
      <Toast title="Caution" variant="warning" onClose={vi.fn()} duration={0} />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe for danger variant', async () => {
    const { container } = render(
      <Toast title="Error occurred" variant="danger" onClose={vi.fn()} duration={0} />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe for Toast with description', async () => {
    const { container } = render(
      <Toast
        title="Saved"
        description="Your changes have been saved."
        variant="success"
        onClose={vi.fn()}
        duration={0}
      />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

/* ─── Icon ───────────────────────────────────────────────────────────────────── */

describe('Toast — icon', () => {
  it.each([
    ['success', CheckCircleIcon],
    ['warning', WarningIcon],
    ['danger', ErrorIcon],
  ] as const)('shows a filled %s icon that screen readers skip', (variant, StatusIcon) => {
    const pathOf = (element: Element | null) => element?.querySelector('path')?.getAttribute('d');
    const expected = render(<StatusIcon filled />).container;
    const { container } = render(<Toast title="T" duration={0} onClose={vi.fn()} variant={variant} />);
    const icon = container.querySelector('.superui-toast__icon');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(pathOf(icon)).toBeTruthy();
    expect(pathOf(icon)).toBe(pathOf(expected));
  });

  it('shows no icon in the default variant', () => {
    const { container } = render(<Toast title="T" duration={0} onClose={vi.fn()} variant="default" />);
    expect(container.querySelector('.superui-toast__icon')).not.toBeInTheDocument();
  });

  it('shows your own icon instead', () => {
    const { container } = render(<Toast title="T" duration={0} onClose={vi.fn()} variant="success" icon={<i data-testid="own" />} />);
    expect(screen.getByTestId('own')).toBeInTheDocument();
    expect(container.querySelector('svg.superui-toast__status-icon')).not.toBeInTheDocument();
  });

  it('hides the icon when it is null', () => {
    const { container } = render(<Toast title="T" duration={0} onClose={vi.fn()} variant="success" icon={null} />);
    expect(container.querySelector('.superui-toast__icon')).not.toBeInTheDocument();
  });
});

/* ─── Section settings ───────────────────────────────────────────────────────── */

describe('ToastProvider — in a section with its own look', () => {
  it('keeps the theme, accent and density of the section', () => {
    function Trigger() {
      const { toast } = useToast();
      return <button type="button" onClick={() => toast({ title: 'Saved', duration: 0 })}>Show</button>;
    }
    const { container } = render(
      <div data-theme="dark" data-accent="purple" data-density="compact">
        <ToastProvider>
          <Trigger />
        </ToastProvider>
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
