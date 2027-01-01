import React, { useState } from 'react';
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Modal } from '../Modal';
import { Popover } from './Popover';

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

function PopoverFixture({
  initialOpen = false,
  content = <div><button>Action</button></div>,
}: {
  initialOpen?: boolean;
  content?: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  return (
    <div>
      <Popover
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        content={content}
      >
        <button data-testid="trigger" onClick={() => setIsOpen((o) => !o)}>
          Toggle
        </button>
      </Popover>
    </div>
  );
}

/* ─── Popover — rendering ────────────────────────────────────────────────────── */

describe('Popover — rendering', () => {
  it('renders the trigger', () => {
    render(<PopoverFixture />);
    expect(screen.getByTestId('trigger')).toBeInTheDocument();
  });

  it('does not render popover content when closed', () => {
    render(<PopoverFixture />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders popover content when open', () => {
    render(<PopoverFixture initialOpen />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('sets aria-modal on the dialog', () => {
    render(<PopoverFixture initialOpen />);
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
  });
});

/* ─── Popover — open/close ───────────────────────────────────────────────────── */

describe('Popover — open/close', () => {
  it('opens when trigger is clicked', async () => {
    const user = userEvent.setup();
    render(<PopoverFixture />);

    await user.click(screen.getByTestId('trigger'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('trigger has aria-expanded=true when open', () => {
    render(<PopoverFixture initialOpen />);
    expect(screen.getByTestId('trigger')).toHaveAttribute('aria-expanded', 'true');
  });

  it('trigger has aria-expanded=false when closed', () => {
    render(<PopoverFixture />);
    expect(screen.getByTestId('trigger')).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes on Escape key', async () => {
    const user = userEvent.setup();
    render(<PopoverFixture initialOpen />);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('closes on outside click (overlay click)', async () => {
    const user = userEvent.setup();
    render(<PopoverFixture initialOpen />);

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    const overlay = document.querySelector('.superui-overlay');
    if (overlay) {
      await user.click(overlay as HTMLElement);
    }

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});

/* ─── Popover — focus management ─────────────────────────────────────────────── */

describe('Popover — focus management', () => {
  it('moves focus inside popover on open', async () => {
    render(<PopoverFixture initialOpen content={<button data-testid="popover-btn">Inner</button>} />);

    await waitFor(() => {
      expect(document.activeElement).toBe(screen.getByTestId('popover-btn'));
    });
  });

  it('returns focus to trigger on close', async () => {
    const user = userEvent.setup();

    function FocusRestoreFixture() {
      const [isOpen, setIsOpen] = useState(false);
      return (
        <Popover
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          content={<button>Inner</button>}
        >
          <button data-testid="focus-trigger" onClick={() => setIsOpen(true)}>Open</button>
        </Popover>
      );
    }

    render(<FocusRestoreFixture />);
    const trigger = screen.getByTestId('focus-trigger');
    trigger.focus();
    await user.click(trigger);

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    await user.keyboard('{Escape}');

    await waitFor(() => {
      expect(document.activeElement).toBe(trigger);
    });
  });
});

/* ─── Popover — placement ────────────────────────────────────────────────────── */

describe('Popover — placement', () => {
  /* The space around the panel comes from a token, and tests have no stylesheet. */
  const tokens = document.createElement('style');
  tokens.textContent = '* { --spacing-component-small: 8px; }';
  beforeEach(() => document.head.append(tokens));
  afterEach(() => {
    tokens.remove();
    vi.restoreAllMocks();
  });

  /* jsdom has no layout, so the sizes come from here. */
  function mockLayout(triggerLeft: number) {
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(400);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      return this.getAttribute('role') === 'dialog'
        ? new DOMRect(0, 0, 200, 100)
        : new DOMRect(triggerLeft, 200, 40, 40);
    });
  }

  it.each([
    { place: 'the left edge', triggerLeft: 0, left: '8px', arrows: 0 },
    { place: 'the middle', triggerLeft: 180, left: '100px', arrows: 1 },
    { place: 'the right edge', triggerLeft: 360, left: '192px', arrows: 0 },
  ])('stays in the window with a trigger at $place', async ({ triggerLeft, left, arrows }) => {
    mockLayout(triggerLeft);
    render(
      <Popover isOpen onClose={() => undefined} content="Details" showArrow>
        <button>Open</button>
      </Popover>
    );
    const panel = screen.getByRole('dialog');
    await waitFor(() => expect(panel).toHaveClass('superui-popover--visible'));
    expect(panel.style.left).toBe(left);
    expect(panel.querySelectorAll('.superui-popover__arrow')).toHaveLength(arrows);
  });
});

/* ─── Popover — hover delays ─────────────────────────────────────────────────── */

describe('Popover — hover delays', () => {
  const tokens = document.createElement('style');
  tokens.textContent = '* { --motion-semantic-delay-short: 200ms; }';

  beforeEach(() => {
    vi.useFakeTimers();
    document.head.append(tokens);
  });
  afterEach(() => {
    tokens.remove();
    vi.useRealTimers();
  });

  const hover = (enterDelay?: number) => {
    const onOpen = vi.fn();
    render(
      <Popover
        isOpen={false}
        onOpen={onOpen}
        onClose={() => undefined}
        triggerType="hover"
        onMouseEnterDelay={enterDelay}
        content="Details"
      >
        <button>Open</button>
      </Popover>
    );
    fireEvent.mouseEnter(screen.getByRole('button'));
    return onOpen;
  };

  it('waits as long as the token says', () => {
    const onOpen = hover();
    vi.advanceTimersByTime(199);
    expect(onOpen).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it('uses your own delay instead', () => {
    const onOpen = hover(50);
    vi.advanceTimersByTime(50);
    expect(onOpen).toHaveBeenCalledOnce();
  });
});

/* ─── Popover — placing the panel ────────────────────────────────────────────── */

describe('Popover — placing the panel', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const popover = (isOpen: boolean, position: 'top' | 'bottom' = 'bottom') => (
    <Popover isOpen={isOpen} position={position} onClose={() => undefined} content="Details">
      <button>Open</button>
    </Popover>
  );

  /* The panel arrives a moment late, so a fixed wait can miss it and leave it invisible. */
  it('shows a panel that starts open, without waiting for a timer', () => {
    render(popover(true));
    expect(screen.getByRole('dialog')).toHaveClass('superui-popover--visible');
  });

  it('shows a panel that opens later, and places it again for a new position', () => {
    const { rerender } = render(popover(false));
    rerender(popover(true));
    expect(screen.getByRole('dialog')).toHaveClass('superui-popover--visible');
    rerender(popover(true, 'top'));
    expect(screen.getByRole('dialog')).toHaveClass('superui-popover--visible');
  });
});

/* ─── Popover — hover trigger ────────────────────────────────────────────────── */

describe('Popover — hover trigger', () => {
  /* jsdom guesses :focus-visible from earlier events, also from other tests. Here every
     focus comes from the keyboard. */
  const { matches } = Element.prototype;
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, selector) {
      return selector === ':focus-visible'
        ? this === document.activeElement
        : matches.call(this, selector);
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
  const trigger = () => screen.getByRole('button', { name: 'Trigger' });
  const panel = () => document.querySelector('.superui-popover');

  function HoverFixture({ content = <button>Inside</button> }: { content?: React.ReactNode }) {
    const [isOpen, setIsOpen] = useState(false);
    return (
      <Popover
        isOpen={isOpen}
        onOpen={() => setIsOpen(true)}
        onClose={() => setIsOpen(false)}
        triggerType="hover"
        onMouseEnterDelay={100}
        onMouseLeaveDelay={100}
        content={content}
      >
        <button>Trigger</button>
      </Popover>
    );
  }

  const openByPointer = () => {
    fireEvent.mouseEnter(trigger());
    wait(100);
  };
  const openByKeyboard = () => {
    act(() => trigger().focus());
    wait(100);
  };

  it('opens without taking focus, and is not modal', () => {
    render(<HoverFixture />);
    openByPointer();
    wait(1000);
    expect(panel()).toHaveClass('superui-popover--visible');
    expect(panel()).not.toHaveAttribute('aria-modal');
    expect(document.body).toHaveFocus();
  });

  it('stays open while the pointer travels to the panel, and closes after it leaves', () => {
    render(<HoverFixture />);
    openByPointer();
    fireEvent.mouseLeave(trigger());
    wait(99);
    fireEvent.mouseEnter(panel() as Element);
    wait(1000);
    expect(panel()).toBeInTheDocument();
    fireEvent.mouseLeave(panel() as Element);
    wait(100);
    expect(panel()).not.toBeInTheDocument();
  });

  it('does not open if the pointer only passes by', () => {
    render(<HoverFixture />);
    fireEvent.mouseEnter(trigger());
    wait(99);
    fireEvent.mouseLeave(trigger());
    wait(1000);
    expect(panel()).not.toBeInTheDocument();
  });

  it('opens on keyboard focus, and closes when focus moves on', () => {
    render(<><HoverFixture content="Text" /><button>Next</button></>);
    openByKeyboard();
    expect(panel()).toBeInTheDocument();
    expect(trigger()).toHaveFocus();
    act(() => screen.getByRole('button', { name: 'Next' }).focus());
    wait(100);
    expect(panel()).not.toBeInTheDocument();
  });

  it('lets Tab go into the panel, and Shift+Tab come back', () => {
    render(<HoverFixture />);
    openByKeyboard();
    fireEvent.keyDown(trigger(), { key: 'Tab' });
    const inside = screen.getByRole('button', { name: 'Inside' });
    expect(inside).toHaveFocus();
    wait(1000);
    expect(panel()).toBeInTheDocument();
    fireEvent.keyDown(inside, { key: 'Tab', shiftKey: true });
    expect(trigger()).toHaveFocus();
  });

  it('closes on Escape, returns focus, and stays closed', () => {
    render(<HoverFixture />);
    openByKeyboard();
    fireEvent.keyDown(trigger(), { key: 'Tab' });
    fireEvent.keyDown(screen.getByRole('button', { name: 'Inside' }), { key: 'Escape' });
    expect(panel()).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
    wait(1000);
    expect(panel()).not.toBeInTheDocument();
  });

  it('closes alone when it is inside a dialog', () => {
    const onClose = vi.fn();
    render(<Modal isOpen onClose={onClose}><HoverFixture /></Modal>);
    openByPointer();
    const inside = screen.getByRole('button', { name: 'Inside' });
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(inside).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledOnce();
  });
});

/* ─── Popover — accessibility ─────────────────────────────────────────────────── */

describe('Popover — accessibility', () => {
  it('passes axe when closed', async () => {
    const { container } = render(<PopoverFixture />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe when open', async () => {
    const { container } = render(
      <PopoverFixture initialOpen content={<button>Action</button>} />
    );
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument());
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
