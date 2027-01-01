import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Drawer } from './Drawer';

const button = (name: string) => screen.getByRole('button', { name });

describe('Drawer — header and footer', () => {
  it('adds a title that names it, and a close button', async () => {
    const onClose = vi.fn();
    const { baseElement } = render(<Drawer isOpen onClose={onClose} title="Filter classes" footer={<button>Show</button>}>Text</Drawer>);
    expect(screen.getByRole('dialog', { name: 'Filter classes' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Filter classes' })).toBeInTheDocument();
    expect(await axe(baseElement, { rules: { region: { enabled: false } } })).toHaveNoViolations();
    await userEvent.click(button('Close'));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('takes another word for the close button', () => {
    render(<Drawer isOpen onClose={() => {}} title="Filter" labels={{ close: 'Fermer' }} />);
    expect(button('Fermer')).toBeInTheDocument();
  });

  it('adds nothing without them', () => {
    render(<Drawer isOpen onClose={() => {}} aria-label="Filter">Text</Drawer>);
    const drawer = screen.getByRole('dialog', { name: 'Filter' });
    expect(drawer.innerHTML).toBe('Text');
    expect(drawer).not.toHaveClass('superui-drawer--with-parts');
  });
});

describe('Drawer — next to the page', () => {
  it('has no backdrop, and closes on Escape but not on a click outside', async () => {
    const onClose = vi.fn();
    render(<><button>On the page</button><Drawer isOpen onClose={onClose} isBlocking={false} title="Filter" /></>);
    expect(screen.getByRole('dialog')).not.toHaveAttribute('aria-modal');
    expect(document.querySelector('.superui-overlay')).toBeNull();
    expect(document.body.style.overflow).not.toBe('hidden');
    await waitFor(() => expect(button('Close')).toHaveFocus());
    await userEvent.click(button('On the page'));
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe('Drawer — keepMounted', () => {
  it('keeps what people typed while it is closed, out of reach', async () => {
    const drawer = (isOpen: boolean) => (
      <Drawer isOpen={isOpen} onClose={() => {}} keepMounted title="Edit" initialFocus="panel"><input aria-label="Name" /></Drawer>
    );
    const { rerender } = render(drawer(true));
    await waitFor(() => expect(screen.getByRole('dialog')).toHaveFocus());
    await userEvent.type(screen.getByLabelText('Name'), 'Report');
    rerender(drawer(false));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Name')).not.toBeVisible();
    expect(document.querySelector('.superui-overlay')).toBeNull();
    rerender(drawer(true));
    expect(screen.getByLabelText('Name')).toHaveValue('Report');
  });
});
