import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { ButtonDock } from './ButtonDock';
import { createStyleResolver } from '../test-utils/cascade';

const dock = () => document.querySelector('.superui-button-dock');

/* ─── Rendering ──────────────────────────────────────────────────────────────── */

describe('ButtonDock — rendering', () => {
  it('renders without crashing', () => {
    render(<ButtonDock primaryAction={<button>Save</button>} />);
    expect(dock()).toBeInTheDocument();
  });

  it('renders primaryAction', () => {
    render(<ButtonDock primaryAction={<button>Save</button>} />);
    expect(screen.getByText('Save')).toBeInTheDocument();
  });

  it('renders secondaryAction', () => {
    render(<ButtonDock secondaryAction={<button>Draft</button>} />);
    expect(screen.getByText('Draft')).toBeInTheDocument();
  });

  it('renders dismissAction', () => {
    render(<ButtonDock dismissAction={<a href="/cancel">Cancel</a>} />);
    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  it('renders all three actions together', () => {
    render(
      <ButtonDock
        primaryAction={<button>Save</button>}
        secondaryAction={<button>Draft</button>}
        dismissAction={<a href="/cancel">Cancel</a>}
      />
    );
    expect(screen.getByText('Save')).toBeInTheDocument();
    expect(screen.getByText('Draft')).toBeInTheDocument();
    expect(screen.getByText('Cancel')).toBeInTheDocument();
  });

  it('does not render slots when actions are not provided', () => {
    const { container } = render(<ButtonDock />);
    expect(container.querySelector('.superui-button-dock__primary')).toBeNull();
    expect(container.querySelector('.superui-button-dock__secondary')).toBeNull();
    expect(container.querySelector('.superui-button-dock__dismiss')).toBeNull();
  });

  it('applies a custom className', () => {
    render(<ButtonDock className="custom" primaryAction={<button>Save</button>} />);
    expect(dock()).toHaveClass('custom');
  });

  it('forwards a ref to the root element', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<ButtonDock ref={ref} primaryAction={<button>Save</button>} />);
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('DIV');
  });
});

/* ─── Position ───────────────────────────────────────────────────────────────── */

describe('ButtonDock — position', () => {
  it('defaults to fixed position class', () => {
    render(<ButtonDock primaryAction={<button>Save</button>} />);
    expect(dock()).toHaveClass('superui-button-dock--fixed');
  });

  it('applies sticky position class', () => {
    render(<ButtonDock position="sticky" primaryAction={<button>Save</button>} />);
    expect(dock()).toHaveClass('superui-button-dock--sticky');
  });

  it('keeps its place in the page when sticky, so it covers nothing at the end', () => {
    const getStyle = createStyleResolver(['ButtonDock/ButtonDock.css']);
    render(<ButtonDock position="sticky" primaryAction={<button>Save</button>} />);
    expect(getStyle(dock() as HTMLElement, 'position')).toBe('sticky');
    expect(getStyle(dock() as HTMLElement, 'inset-block-end')).toBe('0px');
  });
});

/* ─── Accessibility ──────────────────────────────────────────────────────────── */

describe('ButtonDock — accessibility', () => {
  it('is not the footer of the page, so it can be next to one', async () => {
    const { container } = render(<><ButtonDock primaryAction={<button>Save</button>} /><footer>Contact</footer></>);
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Contact');
    expect(dock()).not.toHaveAttribute('role');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('passes axe with default props', async () => {
    const { container } = render(
      <ButtonDock primaryAction={<button>Save</button>} />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

/* ─── Layout ─────────────────────────────────────────────────────────────────── */

describe('ButtonDock — layout', () => {
  const getActions = () => {
    const { container } = render(
      <ButtonDock
        primaryAction={<button type="button">Create</button>}
        secondaryAction={<button type="button">Save draft</button>}
        dismissAction={<button type="button">Cancel</button>}
      />
    );
    const find = (part: string) => {
      const element = container.querySelector(`.superui-button-dock__${part}`);
      if (!element) throw new Error(`No .superui-button-dock__${part}`);
      return element;
    };
    return { actions: find('actions'), group: find('action-group'), primary: find('primary') };
  };

  it('stacks the actions with full-width primary action in a narrow dock', () => {
    const { actions, primary } = getActions();
    const getStyle = createStyleResolver(['ButtonDock/ButtonDock.css'], {
      queries: { '(width >= 600px)': false },
    });
    expect(getStyle(actions, 'flex-direction')).toBe('column');
    expect(getStyle(primary, 'width')).toBe('100%');
  });

  it('puts the primary action at the end of a row in a wide dock', () => {
    const { actions, group, primary } = getActions();
    const getStyle = createStyleResolver(['ButtonDock/ButtonDock.css'], {
      queries: { '(width >= 600px)': true },
    });
    expect(actions.firstElementChild).toBe(primary);
    expect(getStyle(actions, 'flex-direction')).toBe('row-reverse');
    expect(getStyle(actions, 'justify-content')).toBe('space-between');
    expect(getStyle(group, 'flex-direction')).toBe('row');
    expect(getStyle(primary, 'inline-size')).toBe('auto');
  });

  it('makes more actions with full width as wide as their words in a wide dock', () => {
    render(<ButtonDock moreActions={<button className="superui-button superui-button--full-width">Print</button>} />);
    const sheets = ['ButtonDock/ButtonDock.css', 'Button/Button.css'];
    const wide = createStyleResolver(sheets, { queries: { '(width >= 600px)': true } });
    const narrow = createStyleResolver(sheets, { queries: { '(width >= 600px)': false } });
    expect(wide(screen.getByText('Print'), 'inline-size')).toBe('auto');
    expect(narrow(screen.getByText('Print'), 'inline-size')).not.toBe('auto');
  });

  it('keeps the primary action first in tab order', async () => {
    const user = userEvent.setup();
    getActions();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Create' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Save draft' })).toHaveFocus();
  });
});

describe('ButtonDock — note', () => {
  it('shows a note above the buttons, and before them for screen readers', () => {
    render(<ButtonDock note="Free until Friday" primaryAction={<button>Book</button>} />);
    const note = screen.getByText('Free until Friday');
    expect(note).toHaveClass('superui-button-dock__note');
    expect(note.compareDocumentPosition(screen.getByText('Book'))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('leaves the place out without a note', () => {
    const { container } = render(<ButtonDock primaryAction={<button>Book</button>} />);
    expect(container.querySelector('.superui-button-dock__note')).toBeNull();
  });
});

describe('ButtonDock — more actions', () => {
  it('puts them after the secondary action, in the same row', () => {
    render(
      <ButtonDock primaryAction={<button>Fire</button>} secondaryAction={<button>Save</button>} moreActions={<><button>Print</button><button>Share</button></>} dismissAction={<button>Discard</button>} />
    );
    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual(['Fire', 'Save', 'Print', 'Share', 'Discard']);
    const group = document.querySelector('.superui-button-dock__action-group') as HTMLElement;
    expect(group).toContainElement(screen.getByText('Share'));
    expect(createStyleResolver(['ButtonDock/ButtonDock.css'])(screen.getByText('Share').parentElement as HTMLElement, 'display')).toBe('contents');
  });
});
