import React, { useRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Modal } from '../Modal';
import { Popover, type PopoverProps } from './Popover';

/* A panel that lets people use the page, its name, and where focus goes. */

type FixtureProps = Partial<PopoverProps> & { onClosed?: () => void };

function Fixture({ onClosed, ...props }: FixtureProps) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Popover
        content={
          <>
            <button>First</button>
            <button>Last</button>
          </>
        }
        {...props}
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
          onClosed?.();
        }}
      >
        <button onClick={() => setIsOpen((open) => !open)}>Filter</button>
      </Popover>
      <button>On the page</button>
    </>
  );
}

const button = (name: string) => screen.getByRole('button', { name });
const panel = () => screen.queryByRole('dialog');

async function open(props?: FixtureProps) {
  const user = userEvent.setup();
  const view = render(<Fixture {...props} />);
  await user.click(button('Filter'));
  await waitFor(() => expect(panel()).toBeInTheDocument());
  return { user, ...view };
}

describe('Popover — name', () => {
  it('has the name of its trigger', async () => {
    await open();
    expect(panel()).toHaveAccessibleName('Filter');
  });

  it('keeps the id of the trigger', () => {
    render(
      <Popover content="Text" isOpen onClose={() => {}}>
        <button id="mine">Filter</button>
      </Popover>
    );
    expect(button('Filter')).toHaveAttribute('id', 'mine');
    expect(panel()).toHaveAccessibleName('Filter');
  });

  it('takes a name of its own', async () => {
    await open({ 'aria-label': 'Choose a color' });
    expect(panel()).toHaveAccessibleName('Choose a color');
  });

  it('takes its name from a heading', async () => {
    await open({ 'aria-labelledby': 'heading', content: <h2 id="heading">Colors</h2> });
    expect(panel()).toHaveAccessibleName('Colors');
  });
});

describe('Popover — first focus', () => {
  it('goes to the first control', async () => {
    await open();
    await waitFor(() => expect(button('First')).toHaveFocus());
  });

  it('goes to the panel', async () => {
    await open({ initialFocus: 'panel' });
    await waitFor(() => expect(panel()).toHaveFocus());
  });

  it('goes to an element of your own', async () => {
    function OwnFocus() {
      const ref = useRef<HTMLButtonElement>(null);
      return (
        <Popover isOpen onClose={() => {}} initialFocus={ref} content={<><button>One</button><button ref={ref}>Two</button></>}>
          <button>Open</button>
        </Popover>
      );
    }
    render(<OwnFocus />);
    await waitFor(() => expect(button('Two')).toHaveFocus());
  });

  it("goes to the panel with 'none' when it blocks the page", async () => {
    await open({ initialFocus: 'none' });
    await waitFor(() => expect(panel()).toHaveFocus());
  });
});

describe('Popover — a panel that lets people use the page', () => {
  it('is not modal and has no backdrop', async () => {
    await open({ isBlocking: false });
    expect(panel()).not.toHaveAttribute('aria-modal');
    expect(document.querySelector('.superui-overlay')).toBeNull();
  });

  it('still blocks the page by default', async () => {
    await open();
    expect(panel()).toHaveAttribute('aria-modal', 'true');
    expect(document.querySelector('.superui-overlay')).not.toBeNull();
  });

  it('closes on a press outside, which also does its own work', async () => {
    const onClosed = vi.fn();
    const { user } = await open({ isBlocking: false, onClosed });
    await user.click(button('On the page'));
    expect(panel()).not.toBeInTheDocument();
    expect(onClosed).toHaveBeenCalledOnce();
    expect(button('On the page')).toHaveFocus();
  });

  it('stays open after a press inside', async () => {
    const { user } = await open({ isBlocking: false });
    await user.click(button('Last'));
    expect(panel()).toBeInTheDocument();
  });

  it('closes once with its trigger', async () => {
    const onClosed = vi.fn();
    const { user } = await open({ isBlocking: false, onClosed });
    await user.click(button('Filter'));
    expect(panel()).not.toBeInTheDocument();
    expect(onClosed).not.toHaveBeenCalled();
  });

  it.each([true, false])('can stay open after a press outside (isBlocking=%s)', async (isBlocking) => {
    const { user } = await open({ isBlocking, closeOnOutsideClick: false });
    await user.click(document.querySelector('.superui-overlay') ?? button('On the page'));
    expect(panel()).toBeInTheDocument();
  });

  it('lets Tab go in from the trigger, and past the end back to the page', async () => {
    const { user } = await open({ isBlocking: false, initialFocus: 'none' });
    expect(button('Filter')).toHaveFocus();
    await user.tab();
    expect(button('First')).toHaveFocus();
    await user.tab();
    /* The browser then moves on from the trigger by itself. */
    expect(fireEvent.keyDown(button('Last'), { key: 'Tab' })).toBe(true);
    expect(button('Filter')).toHaveFocus();
    expect(panel()).toBeInTheDocument();
  });

  it('lets Shift+Tab go back to the trigger', async () => {
    const { user } = await open({ isBlocking: false, initialFocus: 'panel' });
    await waitFor(() => expect(panel()).toHaveFocus());
    await user.tab({ shift: true });
    expect(button('Filter')).toHaveFocus();
  });

  it('leaves focus on the trigger when there is nothing to use inside', async () => {
    await open({ isBlocking: false, content: 'Only words' });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(button('Filter')).toHaveFocus();
  });

  it('closes on Escape from anywhere, and gives focus back only if it was inside', async () => {
    const { user } = await open({ isBlocking: false, closeOnOutsideClick: false });
    await waitFor(() => expect(button('First')).toHaveFocus());
    await user.keyboard('{Escape}');
    expect(panel()).not.toBeInTheDocument();
    expect(button('Filter')).toHaveFocus();

    await user.click(button('Filter'));
    await user.click(button('On the page'));
    await user.keyboard('{Escape}');
    expect(panel()).not.toBeInTheDocument();
    expect(button('On the page')).toHaveFocus();
  });

  it('closes alone when it is inside a dialog', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(<Modal isOpen onClose={onClose}><Fixture isBlocking={false} /></Modal>);
    await user.click(button('Filter'));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('button', { name: 'First' })).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('passes axe', async () => {
    const { baseElement } = await open({ isBlocking: false });
    const results = await axe(baseElement, { rules: { region: { enabled: false } } });
    expect(results).toHaveNoViolations();
  });
});

describe('Popover — lining up with an edge', () => {
  it('hides the arrow, which would miss the middle of the trigger', async () => {
    await open({ showArrow: true, align: 'start' });
    expect(document.querySelector('.superui-popover__arrow')).toBeNull();
  });
});
