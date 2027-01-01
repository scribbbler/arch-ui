import React, { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Drawer } from '../Drawer';
import { LocaleProvider } from '../Locale';
import { Modal, ModalBody, ModalFooter, ModalHeader } from '../Modal';
import { OverlayCloseButton } from './OverlayCloseButton';

const button = (name: string) => screen.getByRole('button', { name });
const question = () => screen.queryByRole('alertdialog', { name: 'Discard your changes?' });

interface PanelProps {
  isOpen: boolean;
  onClose: () => void;
  hasUnsavedChanges: boolean;
}

const panels = {
  Modal: ({ isOpen, onClose, hasUnsavedChanges }: PanelProps) => (
    <Modal isOpen={isOpen} onClose={onClose} hasUnsavedChanges={hasUnsavedChanges}>
      <ModalHeader onClose={onClose}>Edit</ModalHeader>
      <ModalBody><input aria-label="Name" /></ModalBody>
      <ModalFooter><OverlayCloseButton /></ModalFooter>
    </Modal>
  ),
  Drawer: (props: PanelProps) => (
    <Drawer {...props} title="Edit" footer={<OverlayCloseButton />}><input aria-label="Name" /></Drawer>
  ),
};

const waysToClose = {
  Escape: () => userEvent.keyboard('{Escape}'),
  'the cross': () => userEvent.click(button('Close')),
  Cancel: () => userEvent.click(button('Cancel')),
  'the backdrop': () => userEvent.click(document.querySelector('.superui-overlay') ?? document.body),
};

function renderPanel(name: keyof typeof panels, hasUnsavedChanges: boolean) {
  const Panel = panels[name];
  const onClose = vi.fn();
  function App() {
    const [isOpen, setIsOpen] = useState(true);
    return <Panel isOpen={isOpen} hasUnsavedChanges={hasUnsavedChanges} onClose={() => { onClose(); setIsOpen(false); }} />;
  }
  render(<App />);
  return onClose;
}

describe.each(Object.keys(panels) as (keyof typeof panels)[])('Unsaved changes in %s', (panel) => {
  describe.each(Object.entries(waysToClose))('with %s', (_, close) => {
    it('closes at once when nothing changed', async () => {
      const onClose = renderPanel(panel, false);
      await close();
      expect(onClose).toHaveBeenCalledOnce();
      expect(question()).not.toBeInTheDocument();
    });

    it('asks first when something changed, and discards', async () => {
      const onClose = renderPanel(panel, true);
      await close();
      expect(onClose).not.toHaveBeenCalled();
      expect(question()).toBeInTheDocument();
      await userEvent.click(button('Discard changes'));
      expect(onClose).toHaveBeenCalledOnce();
      expect(question()).not.toBeInTheDocument();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('puts focus on the safe answer, and back after it', async () => {
    const onClose = renderPanel(panel, true);
    await waitFor(() => expect(button('Close')).toHaveFocus());
    act(() => screen.getByLabelText('Name').focus());
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(button('Keep editing')).toHaveFocus());
    await userEvent.keyboard('{Escape}');
    expect(question()).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Name')).toHaveFocus();
  });
});

describe('OverlayCloseButton', () => {
  it('forgets the question when the app closes the panel by itself', async () => {
    const panel = (isOpen: boolean) => <Drawer isOpen={isOpen} onClose={() => {}} hasUnsavedChanges title="Edit" />;
    const { rerender } = render(panel(true));
    await userEvent.keyboard('{Escape}');
    expect(question()).toBeInTheDocument();
    rerender(panel(false));
    rerender(panel(true));
    expect(question()).not.toBeInTheDocument();
  });

  it('takes other words for the question', async () => {
    render(<Drawer isOpen onClose={() => {}} hasUnsavedChanges title="Edit" unsavedChangesLabels={{ title: 'Leave?' }} />);
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('alertdialog', { name: 'Leave?' })).toBeInTheDocument();
    expect(button('Keep editing')).toBeInTheDocument();
  });

  it('stays open when onClick prevents it', async () => {
    const onClose = vi.fn();
    render(<Drawer isOpen onClose={onClose} title="Edit"><OverlayCloseButton onClick={(event) => event.preventDefault()}>Back</OverlayCloseButton></Drawer>);
    await userEvent.click(button('Back'));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('works outside a panel, on a server, and in other languages', async () => {
    const onClick = vi.fn();
    expect(renderToString(<OverlayCloseButton />)).toContain('Cancel');
    render(<LocaleProvider locale={{ dialog: { cancel: 'Annuler' } }}><OverlayCloseButton onClick={onClick} /></LocaleProvider>);
    await userEvent.click(button('Annuler'));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('forwards its ref, and passes axe', async () => {
    const ref = React.createRef<HTMLButtonElement>();
    const { container } = render(<OverlayCloseButton ref={ref} />);
    expect(ref.current).toBe(button('Cancel'));
    expect(await axe(container)).toHaveNoViolations();
  });
});
