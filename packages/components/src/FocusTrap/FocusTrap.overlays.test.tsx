import React, { useState } from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Dialog } from '../Dialog';
import { Drawer } from '../Drawer';
import { Modal } from '../Modal';
import { Popover } from '../Popover';
import { Sheet } from '../Sheet';
import { createStyleResolver } from '../test-utils/cascade';

/** Every overlay that uses FocusTrap gives focus back to its trigger on close. */

interface OverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const inside = <button type="button">Inside</button>;

const overlays: { name: string; Overlay: (props: OverlayProps) => React.ReactElement }[] = [
  {
    name: 'Dialog',
    Overlay: (props) => (
      <Dialog {...props} title="Title" onConfirm={() => undefined}>
        {inside}
      </Dialog>
    ),
  },
  { name: 'Drawer', Overlay: (props) => <Drawer {...props} aria-label="Title">{inside}</Drawer> },
  { name: 'Modal', Overlay: (props) => <Modal {...props}>{inside}</Modal> },
  { name: 'Sheet', Overlay: (props) => <Sheet {...props} title="Title">{inside}</Sheet> },
];

const trigger = () => screen.getByRole('button', { name: 'Open' });
const panel = () => document.querySelector('[role="dialog"], [role="alertdialog"]');

async function openThenEscape() {
  const user = userEvent.setup();
  trigger().focus();
  await user.keyboard('{Enter}');
  await waitFor(() => expect(panel()).toContainElement(document.activeElement as HTMLElement));
  await user.keyboard('{Escape}');
  expect(panel()).toBeNull();
}

describe('Overlays — focus on close', () => {
  it.each(overlays)('$name returns focus to its trigger', async ({ Overlay }) => {
    function Fixture() {
      const [isOpen, setIsOpen] = useState(false);
      return (
        <>
          <button onClick={() => setIsOpen(true)}>Open</button>
          <Overlay isOpen={isOpen} onClose={() => setIsOpen(false)} />
        </>
      );
    }
    render(<Fixture />);
    await openThenEscape();
    await waitFor(() => expect(trigger()).toHaveFocus());
  });

  it('Popover returns focus to its trigger', async () => {
    function Fixture() {
      const [isOpen, setIsOpen] = useState(false);
      return (
        <Popover isOpen={isOpen} onClose={() => setIsOpen(false)} content={inside}>
          <button onClick={() => setIsOpen(true)}>Open</button>
        </Popover>
      );
    }
    render(<Fixture />);
    await openThenEscape();
    await waitFor(() => expect(trigger()).toHaveFocus());
  });
});

describe('Overlays — one on top of another', () => {
  const resolveStyle = createStyleResolver([
    'Overlay/Overlay.css',
    'Dialog/Dialog.css',
    'Drawer/Drawer.css',
    'Modal/Modal.css',
    'Sheet/Sheet.css',
  ]);
  /* The part of an overlay that is ordered against other overlays. */
  const getLayer = (dialog: Element) => dialog.closest('.superui-modal-wrapper, .superui-dialog-wrapper') ?? dialog;
  const pairs = overlays.flatMap((first) => overlays.map((second) => [second.name, first.name, first, second] as const));

  it.each(pairs)('%s dims an open %s, and stays above its own backdrop', (_second, _first, { Overlay: First }, { Overlay: Second }) => {
    const close = () => undefined;
    const { rerender } = render(<><First isOpen onClose={close} /><Second isOpen={false} onClose={close} /></>);
    rerender(<><First isOpen onClose={close} /><Second isOpen onClose={close} /></>);
    const [below, above] = Array.from(document.querySelectorAll('[role="dialog"], [role="alertdialog"]'), getLayer);
    const backdrop = document.querySelectorAll('.superui-overlay')[1];
    /* On the same level, what comes later is on top. */
    const levels = [below, backdrop, above].map((element) => resolveStyle(element, 'z-index'));
    expect(new Set(levels).size).toBe(1);
    expect(below.compareDocumentPosition(backdrop) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(backdrop.compareDocumentPosition(above) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
