import React, { useState } from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Dialog } from '../Dialog';
import { Drawer } from '../Drawer';
import { Modal } from '../Modal';
import { Popover } from '../Popover';
import { Sheet } from '../Sheet';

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
