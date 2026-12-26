import React, { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Dialog, type DialogProps } from './Dialog';

/* Buttons, picture, size, corner, first focus, and a dialog that doesn't block the page. */

const button = (name: string) => screen.getByRole('button', { name });

const renderDialog = (props: Partial<DialogProps> = {}) => {
  const handlers = { onClose: vi.fn(), onConfirm: vi.fn(), onAlternative: vi.fn() };
  const view = render(
    <>
      <button>On the page</button>
      <Dialog isOpen title="Save your changes?" {...handlers} {...props} />
    </>
  );
  return { ...handlers, ...view };
};

describe('Dialog — buttons', () => {
  it('has two by default', () => {
    renderDialog();
    expect(screen.getByRole('alertdialog').querySelectorAll('button')).toHaveLength(2);
  });

  it('can have one', () => {
    renderDialog({ showCancel: false, confirmLabel: 'Got it' });
    expect(screen.getByRole('alertdialog').querySelectorAll('button')).toHaveLength(1);
  });

  it('can have three, in a sensible order', async () => {
    const { onAlternative, onClose, onConfirm } = renderDialog({ alternativeLabel: "Don't save" });
    const names = Array.from(screen.getByRole('alertdialog').querySelectorAll('button'), (item) => item.textContent);
    expect(names).toEqual(['Cancel', "Don't save", 'Confirm']);
    await userEvent.click(button("Don't save"));
    expect(onAlternative).toHaveBeenCalledOnce();
    expect(onClose).not.toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('shows that confirm is busy, and keeps focus inside', async () => {
    function Saving() {
      const [isSaving, setIsSaving] = useState(false);
      return <Dialog isOpen title="Save?" isConfirmLoading={isSaving} onClose={() => {}} onConfirm={() => setIsSaving(true)} />;
    }
    render(<Saving />);
    await userEvent.click(button('Confirm'));
    expect(button('Confirm')).toHaveAttribute('aria-busy', 'true');
    await waitFor(() => expect(screen.getByRole('alertdialog')).toContainElement(document.activeElement as HTMLElement));
  });
});

describe('Dialog — first focus', () => {
  it.each([
    ['cancel', 'Cancel'],
    ['confirm', 'Confirm'],
  ] as const)('goes to %s, past a link in the text', async (initialFocus, name) => {
    renderDialog({ initialFocus, children: <a href="/help">Help</a> });
    await waitFor(() => expect(button(name)).toHaveFocus());
  });

  it('goes to the dialog', async () => {
    renderDialog({ initialFocus: 'panel' });
    await waitFor(() => expect(screen.getByRole('alertdialog')).toHaveFocus());
  });
});

describe('Dialog — a dialog that lets people use the page', () => {
  it('is not modal, has no backdrop, and the page still scrolls', async () => {
    const { onClose } = renderDialog({ isBlocking: false, placement: 'bottom-end' });
    const dialog = screen.getByRole('dialog', { name: 'Save your changes?' });
    expect(dialog).not.toHaveAttribute('aria-modal');
    expect(dialog).toHaveClass('superui-dialog--corner', 'superui-dialog--bottom-end');
    expect(document.querySelector('.superui-overlay')).toBeNull();
    expect(document.body.style.overflow).not.toBe('hidden');
    await userEvent.click(button('On the page'));
    expect(button('On the page')).toHaveFocus();
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('can leave focus on the page', async () => {
    renderDialog({ isBlocking: false, initialFocus: 'none' });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(document.body).toHaveFocus();
  });
});

describe('Dialog — look and names', () => {
  it('keeps the plain look by default', () => {
    renderDialog();
    expect(screen.getByRole('alertdialog').className).toBe('superui-dialog');
  });

  it('points to a description only if there is one', () => {
    renderDialog();
    expect(screen.getByRole('alertdialog')).not.toHaveAttribute('aria-describedby');
  });

  it('hides the icon from screen readers, and passes axe with everything on', async () => {
    const { baseElement } = renderDialog({
      icon: <svg data-testid="icon" />,
      picture: <img src="data:," alt="A finished report" />,
      size: 'large',
      alternativeLabel: "Don't save",
      children: 'You changed the title.',
    });
    expect(screen.getByTestId('icon').closest('[aria-hidden="true"]')).not.toBeNull();
    expect(screen.getByRole('alertdialog')).toHaveAccessibleDescription('You changed the title.');
    expect(await axe(baseElement, { rules: { region: { enabled: false } } })).toHaveNoViolations();
  });
});
