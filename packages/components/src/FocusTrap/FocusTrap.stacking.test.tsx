import React, { StrictMode, useCallback, useRef, useState } from 'react';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { flushSync } from 'react-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Combobox } from '../Combobox';
import { Datepicker } from '../Datepicker';
import { Dialog } from '../Dialog';
import { Drawer } from '../Drawer';
import { Modal, ModalBody } from '../Modal';
import { Popover } from '../Popover';
import { Sheet } from '../Sheet';
import { FocusTrap } from './FocusTrap';
import { useOutsidePress } from './overlay';

/** How the overlays built on FocusTrap behave together, and with what's inside them. */

interface OverlayProps {
  isOpen: boolean;
  onClose: () => void;
  children?: React.ReactNode;
}

const overlays: { name: string; Overlay: (props: OverlayProps) => React.ReactElement }[] = [
  { name: 'Dialog', Overlay: (props) => <Dialog {...props} title="Title" onConfirm={() => undefined} /> },
  { name: 'Drawer', Overlay: (props) => <Drawer {...props} aria-label="Title" /> },
  { name: 'Modal', Overlay: (props) => <Modal {...props} /> },
  { name: 'Sheet', Overlay: (props) => <Sheet {...props} title="Title" /> },
];

/** A button that opens an overlay. */
function Opener({ name, Overlay, children }: {
  name: string;
  Overlay: (props: OverlayProps) => React.ReactElement;
  children?: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button onClick={() => setIsOpen(true)}>{name}</button>
      <Overlay isOpen={isOpen} onClose={() => setIsOpen(false)}>{children}</Overlay>
    </>
  );
}

/** A button that opens a popover. */
function PopoverOpener({ children }: { children: React.ReactElement }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Popover isOpen={isOpen} onClose={() => setIsOpen(false)} content={children}>
      <button onClick={() => setIsOpen(true)}>Popover</button>
    </Popover>
  );
}

const DialogOverlay = overlays[0].Overlay;
const ModalOverlay = overlays[2].Overlay;

const button = (name: string) => screen.getByRole('button', { name });
const panels = () => Array.from(document.querySelectorAll('[aria-modal="true"]'));
const topPanel = () => panels()[panels().length - 1];

async function open(user: ReturnType<typeof userEvent.setup>, name: string) {
  const count = panels().length;
  await user.click(button(name));
  await waitFor(() => {
    expect(panels()).toHaveLength(count + 1);
    expect(topPanel().contains(document.activeElement)).toBe(true);
  });
  /* The trap moves focus on the next tick. */
  await new Promise((resolve) => setTimeout(resolve, 5));
}

describe.each([
  { mode: 'normal mode', Wrapper: React.Fragment },
  { mode: 'StrictMode', Wrapper: StrictMode },
])('Overlays with autoFocus inside, in $mode', ({ Wrapper }) => {
  it.each(overlays)('$name returns focus to its trigger', async ({ Overlay }) => {
    const user = userEvent.setup();
    render(
      <Wrapper>
        <Opener name="Open" Overlay={Overlay}><input autoFocus aria-label="Name" /></Opener>
      </Wrapper>
    );
    await open(user, 'Open');
    await user.keyboard('{Escape}');
    expect(button('Open')).toHaveFocus();
  });

  it('returns focus one overlay at a time when nested', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper>
        <Opener name="Outer" Overlay={ModalOverlay}>
          <input autoFocus aria-label="Name" />
          <Opener name="Inner" Overlay={DialogOverlay}><input autoFocus aria-label="Reason" /></Opener>
        </Opener>
      </Wrapper>
    );
    await open(user, 'Outer');
    await open(user, 'Inner');
    await user.keyboard('{Escape}');
    expect(button('Inner')).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(button('Outer')).toHaveFocus();
  });

  it('leaves focus alone when it has moved elsewhere', async () => {
    const user = userEvent.setup();
    render(
      <Wrapper>
        <button>Elsewhere</button>
        <Opener name="Open" Overlay={ModalOverlay}><input autoFocus aria-label="Name" /></Opener>
      </Wrapper>
    );
    await open(user, 'Open');
    button('Elsewhere').focus();
    await user.keyboard('{Escape}');
    expect(panels()).toHaveLength(0);
    expect(button('Elsewhere')).toHaveFocus();
  });
});

describe('Overlays and Escape', () => {
  it.each(overlays)('closes only a $name that is above a Modal', async ({ Overlay }) => {
    const user = userEvent.setup();
    render(
      <Opener name="Outer" Overlay={ModalOverlay}>
        <Opener name="Inner" Overlay={Overlay}><button>Inside</button></Opener>
      </Opener>
    );
    await open(user, 'Outer');
    await open(user, 'Inner');
    await user.keyboard('{Escape}');
    expect(panels()).toHaveLength(1);
    await user.keyboard('{Escape}');
    expect(panels()).toHaveLength(0);
  });

  it('closes only a Popover that is above a Modal', async () => {
    const user = userEvent.setup();
    render(
      <Opener name="Outer" Overlay={ModalOverlay}>
        <PopoverOpener><button>Inside</button></PopoverOpener>
      </Opener>
    );
    await open(user, 'Outer');
    await open(user, 'Popover');
    await user.keyboard('{Escape}');
    expect(panels()).toHaveLength(1);
    expect(panels()[0]).toHaveClass('superui-modal');
  });

  it('closes only a Dialog that is above a Popover', async () => {
    const user = userEvent.setup();
    render(<PopoverOpener><Opener name="Inner" Overlay={DialogOverlay} /></PopoverOpener>);
    await open(user, 'Popover');
    await open(user, 'Inner');
    await user.keyboard('{Escape}');
    expect(panels()).toHaveLength(1);
    expect(panels()[0]).toHaveClass('superui-popover');
  });

  it('closes nothing when the topmost Modal ignores Escape', async () => {
    const user = userEvent.setup();
    render(
      <Opener name="Outer" Overlay={ModalOverlay}>
        <Opener name="Inner" Overlay={(props) => <Modal {...props} closeOnEscape={false} />}>
          <button>Inside</button>
        </Opener>
      </Opener>
    );
    await open(user, 'Outer');
    await open(user, 'Inner');
    await user.keyboard('{Escape}');
    expect(panels()).toHaveLength(2);
  });

  it('still closes a Modal that has a FocusTrap in its content', async () => {
    const user = userEvent.setup();
    render(
      <Opener name="Open" Overlay={ModalOverlay}>
        <FocusTrap active><button>Inside</button></FocusTrap>
      </Opener>
    );
    await open(user, 'Open');
    await user.keyboard('{Escape}');
    expect(panels()).toHaveLength(0);
  });

  it.each(overlays)('leaves a $name open when something inside used the key', ({ Overlay }) => {
    const onClose = vi.fn();
    render(
      <Overlay isOpen onClose={onClose}>
        <input aria-label="Prevents" onKeyDown={(event) => event.preventDefault()} />
        <input aria-label="Stops" onKeyDown={(event) => event.stopPropagation()} />
        <input aria-label="Ignores" />
      </Overlay>
    );
    fireEvent.keyDown(screen.getByLabelText('Prevents'), { key: 'Escape' });
    fireEvent.keyDown(screen.getByLabelText('Stops'), { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByLabelText('Ignores'), { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('Overlays and Tab', () => {
  it.each(overlays)('Shift+Tab stays in a $name after a click on its text', async ({ Overlay }) => {
    const user = userEvent.setup();
    render(
      <Opener name="Open" Overlay={Overlay}><p>Some text</p><button>Inside</button></Opener>
    );
    await open(user, 'Open');
    await user.click(screen.getByText('Some text'));
    await user.keyboard('{Shift>}{Tab}{/Shift}');
    expect(topPanel()).toContainElement(document.activeElement as HTMLElement);
    /* The browser would have moved to the last element before the overlay. */
    expect(button('Open')).not.toHaveFocus();
  });

  it('wraps from the last field when a tabindex="-1" button follows it', async () => {
    const user = userEvent.setup();
    render(
      <Opener name="Open" Overlay={ModalOverlay}>
        <button>First</button>
        <Combobox options={[{ id: 'a', label: 'Apple' }]} value="a" clearable={false} />
        <button tabIndex={-1}>Not a Tab stop</button>
      </Opener>
    );
    await open(user, 'Open');
    screen.getByRole('combobox').focus();
    await user.keyboard('{Tab}');
    expect(button('First')).toHaveFocus();
    await user.keyboard('{Shift>}{Tab}{/Shift}');
    expect(screen.getByRole('combobox')).toHaveFocus();
  });
});

describe('Overlays with long content', () => {
  afterEach(() => vi.restoreAllMocks());

  /* jsdom has no layout, so the sizes come from here. */
  function mockHeights(scrollHeight: number) {
    vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(scrollHeight);
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(100);
  }

  const cases = [
    { name: 'Drawer', selector: '.superui-drawer', ui: () => <Drawer isOpen onClose={() => undefined} aria-label="Title">Text</Drawer> },
    { name: 'Modal', selector: '.superui-modal', ui: () => <Modal isOpen onClose={() => undefined}>Text</Modal> },
    { name: 'ModalBody', selector: '.superui-modal__body', ui: () => <Modal isOpen onClose={() => undefined}><ModalBody>Text</ModalBody></Modal> },
    { name: 'Dialog', selector: '.superui-dialog__body', ui: () => <Dialog isOpen onClose={() => undefined} onConfirm={() => undefined} title="Title">Text</Dialog> },
    { name: 'Sheet', selector: '.superui-sheet__body', ui: () => <Sheet isOpen onClose={() => undefined} title="Title">Text</Sheet> },
  ];

  it.each(cases)('$name text is a tab stop only while it is cut off', ({ ui, selector }) => {
    mockHeights(500);
    const { rerender } = render(ui());
    expect(document.querySelector(selector)).toHaveAttribute('tabindex', '0');
    vi.restoreAllMocks();
    mockHeights(100);
    rerender(ui());
    expect(document.querySelector(selector)).toHaveAttribute('tabindex', '-1');
  });

  it('moves focus to a text-only Drawer, so keys scroll it', async () => {
    mockHeights(500);
    render(cases[0].ui());
    await waitFor(() => expect(screen.getByRole('dialog')).toHaveFocus());
  });

  it('is not a tab stop when something inside can take focus', () => {
    mockHeights(500);
    render(<Drawer isOpen onClose={() => undefined} aria-label="Title"><button>Inside</button></Drawer>);
    expect(screen.getByRole('dialog')).toHaveAttribute('tabindex', '-1');
  });
});

describe('Clicks outside the panel', () => {
  const cases = [
    { name: 'Dialog', Overlay: DialogOverlay },
    { name: 'Modal', Overlay: ModalOverlay },
  ];
  /* In a browser the wrapper and the trap cover the backdrop and get the click. */
  const trap = () => topPanel().parentElement as HTMLElement;

  it.each(cases)('close a $name', async ({ Overlay }) => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Overlay isOpen onClose={onClose}>Text</Overlay>);
    await user.click(trap());
    await user.click(trap().parentElement as HTMLElement);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it.each(cases)('do not close a $name when a drag starts or ends inside', async ({ Overlay }) => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Overlay isOpen onClose={onClose}>Text</Overlay>);
    await user.click(screen.getByText('Text'));
    [[screen.getByText('Text'), trap()], [trap(), screen.getByText('Text')]].forEach(([from, to]) => {
      fireEvent.mouseDown(from);
      fireEvent.mouseUp(to);
      /* The browser sends the click to the closest element around both. */
      fireEvent.click(trap());
    });
    expect(onClose).not.toHaveBeenCalled();
  });

  it('do not close a Modal when closeOnOverlayClick is false', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Modal isOpen onClose={onClose} closeOnOverlayClick={false}>Text</Modal>);
    await user.click(trap());
    expect(onClose).not.toHaveBeenCalled();
  });

  it('close only the topmost overlay', async () => {
    const user = userEvent.setup();
    render(
      <Opener name="Outer" Overlay={ModalOverlay}>
        <Opener name="Inner" Overlay={DialogOverlay} />
      </Opener>
    );
    await open(user, 'Outer');
    await open(user, 'Inner');
    await user.click(trap());
    expect(panels()).toHaveLength(1);
  });

  /* A Drawer, Sheet or Popover draws its backdrop below a Dialog or Modal, so the
     wrapper of the lower overlay gets the click. */
  const lowerWrapper = () => panels()[0].parentElement?.parentElement as HTMLElement;

  describe.each(cases)('with a $name below', ({ Overlay: Lower }) => {
    it.each([overlays[1], overlays[3]])('close only the $name', async ({ Overlay }) => {
      const user = userEvent.setup();
      render(
        <Opener name="Outer" Overlay={Lower}>
          <Opener name="Inner" Overlay={Overlay}><button>Inside</button></Opener>
        </Opener>
      );
      await open(user, 'Outer');
      const lower = topPanel();
      await open(user, 'Inner');
      await user.click(lowerWrapper());
      expect(panels()).toEqual([lower]);
      await user.click(lowerWrapper());
      expect(panels()).toHaveLength(0);
    });

    it('close only the Popover', async () => {
      const user = userEvent.setup();
      render(
        <Opener name="Outer" Overlay={Lower}>
          <PopoverOpener><button>Inside</button></PopoverOpener>
        </Opener>
      );
      await open(user, 'Outer');
      const lower = topPanel();
      await open(user, 'Popover');
      await user.click(lowerWrapper());
      expect(panels()).toEqual([lower]);
    });

    it('keep focus in the overlay above, then return it to the trigger', async () => {
      const user = userEvent.setup();
      render(
        <Opener name="Outer" Overlay={Lower}>
          <input aria-label="Below" />
          <Opener name="Inner" Overlay={overlays[1].Overlay}><button>Inside</button></Opener>
        </Opener>
      );
      await open(user, 'Outer');
      const lower = topPanel();
      const trigger = button('Inner');
      await open(user, 'Inner');
      await user.pointer({ keys: '[MouseLeft>]', target: lower.parentElement as HTMLElement });
      expect(button('Inside')).toHaveFocus();
      await user.pointer('[/MouseLeft]');
      expect(panels()).toEqual([lower]);
      expect(trigger).toHaveFocus();
      await user.click(screen.getByLabelText('Below'));
      expect(screen.getByLabelText('Below')).toHaveFocus();
    });

    it('close nothing when the topmost Modal has closeOnOverlayClick={false}', async () => {
      const user = userEvent.setup();
      render(
        <Opener name="Outer" Overlay={Lower}>
          <Opener name="Inner" Overlay={(props) => <Modal {...props} closeOnOverlayClick={false} />}>
            <button>Inside</button>
          </Opener>
        </Opener>
      );
      await open(user, 'Outer');
      await open(user, 'Inner');
      await user.click(trap());
      await user.click(lowerWrapper());
      expect(panels()).toHaveLength(2);
    });
  });
});

describe('Overlays with a calendar open inside', () => {
  const calendar = () => screen.queryByRole('dialog', { name: 'Calendar' });

  /* Browsers show the calendar in the top layer, but it stays inside the overlay in the DOM. */
  it.each(overlays)('a $name treats the calendar as part of itself', async ({ Overlay }) => {
    const user = userEvent.setup();
    render(<Opener name="Open" Overlay={Overlay}><Datepicker aria-label="Date" /></Opener>);
    await open(user, 'Open');
    await user.click(screen.getByLabelText('Date'));
    await user.click(calendar() as HTMLElement);
    expect(panels()).toHaveLength(1);
    expect(calendar()).toBeInTheDocument();

    screen.getByRole('button', { name: 'Previous month' }).focus();
    await user.keyboard('{Escape}');
    expect(calendar()).not.toBeInTheDocument();
    expect(panels()).toHaveLength(1);
    await user.keyboard('{Escape}');
    expect(panels()).toHaveLength(0);
  });
});

describe('A press outside overlays without a backdrop', () => {
  /** Closes at once, as a browser does between two listeners of one click. */
  function Panel({ name, children }: { name: string; children?: React.ReactNode }) {
    const [isOpen, setIsOpen] = useState(true);
    const trapRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef(null);
    const close = useCallback(() => flushSync(() => setIsOpen(false)), []);
    useOutsidePress(trapRef, triggerRef, isOpen ? close : undefined);
    if (!isOpen) return null;
    return <><FocusTrap ref={trapRef} active isBlocking={false}><button>{name}</button></FocusTrap>{children}</>;
  }
  /* Not with user.click, which saves the work of React until the click is over. */
  const press = () => {
    screen.getByText('Page').dispatchEvent(new Event('pointerdown', { bubbles: true }));
    screen.getByText('Page').click();
  };

  /* Here the lower panel hears the click last, when the upper one is gone. */
  it('closes only the topmost one', () => {
    render(<><button>Page</button><Panel name="Lower"><Panel name="Upper" /></Panel></>);
    press();
    expect(screen.queryByText('Upper')).toBeNull();
    expect(screen.getByText('Lower')).toBeInTheDocument();
    press();
    expect(screen.queryByText('Lower')).toBeNull();
  });

  it('leaves a covered Popover open when people use the Dialog above it', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Popover isOpen onClose={onClose} isBlocking={false} content={<Opener name="Ask" Overlay={DialogOverlay}>Inside</Opener>}>
        <button>Filter</button>
      </Popover>
    );
    await open(user, 'Ask');
    await user.click(screen.getByText('Inside'));
    await user.click(topPanel().parentElement as HTMLElement);
    await waitFor(() => expect(panels()).toHaveLength(0));
    expect(onClose).not.toHaveBeenCalled();
  });
});
