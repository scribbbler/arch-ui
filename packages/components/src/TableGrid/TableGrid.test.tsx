import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { createStyleResolver } from '../test-utils/cascade';
import { TableGrid, TableGridRow, TableGridHeader, TableGridCell } from './TableGrid';

/* ─── Smoke ─────────────────────────────────────────────────────────────────── */

describe('TableGrid — smoke', () => {
  it('renders without crashing', () => {
    render(<TableGrid columns="1fr 1fr" />);
    expect(screen.getByRole('grid')).toBeInTheDocument();
  });
});

/* ─── Rendering ─────────────────────────────────────────────────────────────── */

describe('TableGrid — rendering', () => {
  it('applies the columns value as a CSS custom property', () => {
    render(<TableGrid columns="1fr 2fr 1fr" />);
    const grid = screen.getByRole('grid');
    expect(grid.style.getPropertyValue('--superui-table-grid-columns')).toBe('1fr 2fr 1fr');
  });

  it('renders children', () => {
    render(
      <TableGrid columns="1fr">
        <TableGridHeader>Name</TableGridHeader>
        <TableGridCell>Alice</TableGridCell>
      </TableGrid>,
    );
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Alice')).toBeInTheDocument();
  });

  it('applies a custom className to the root element', () => {
    render(<TableGrid columns="1fr" className="my-grid" />);
    expect(screen.getByRole('grid')).toHaveClass('superui-table-grid', 'my-grid');
  });
});

/* ─── Sub-components ────────────────────────────────────────────────────────── */

describe('TableGridHeader', () => {
  it('renders with columnheader role', () => {
    render(
      <TableGrid columns="1fr">
        <TableGridHeader>Heading</TableGridHeader>
      </TableGrid>,
    );
    expect(screen.getByRole('columnheader')).toBeInTheDocument();
    expect(screen.getByRole('columnheader')).toHaveClass('superui-table-grid__header');
  });

  it('applies a custom className', () => {
    render(
      <TableGrid columns="1fr">
        <TableGridHeader className="custom">H</TableGridHeader>
      </TableGrid>,
    );
    expect(screen.getByRole('columnheader')).toHaveClass('custom');
  });
});

describe('TableGridCell', () => {
  it('renders with gridcell role', () => {
    render(
      <TableGrid columns="1fr">
        <TableGridCell>Data</TableGridCell>
      </TableGrid>,
    );
    expect(screen.getByRole('gridcell')).toBeInTheDocument();
    expect(screen.getByRole('gridcell')).toHaveClass('superui-table-grid__cell');
  });

  it('applies a custom className', () => {
    render(
      <TableGrid columns="1fr">
        <TableGridCell className="custom">D</TableGridCell>
      </TableGrid>,
    );
    expect(screen.getByRole('gridcell')).toHaveClass('custom');
  });
});

/* ─── Accessibility ─────────────────────────────────────────────────────────── */

describe('TableGrid — a11y', () => {
  it('has role="grid" on the root element', () => {
    render(<TableGrid columns="1fr 1fr" />);
    expect(screen.getByRole('grid')).toBeInTheDocument();
  });
});

/* ─── forwardRef ────────────────────────────────────────────────────────────── */

describe('TableGrid — forwardRef', () => {
  it('forwards ref on TableGrid', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<TableGrid ref={ref} columns="1fr" />);
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('DIV');
  });

  it('forwards ref on TableGridHeader', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <TableGrid columns="1fr">
        <TableGridHeader ref={ref}>H</TableGridHeader>
      </TableGrid>,
    );
    expect(ref.current).not.toBeNull();
  });

  it('forwards ref on TableGridCell', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <TableGrid columns="1fr">
        <TableGridCell ref={ref}>C</TableGridCell>
      </TableGrid>,
    );
    expect(ref.current).not.toBeNull();
  });
});

/* ─── Rows, roles and spans ─────────────────────────────────────────────────── */

const renderKilns = (props: Partial<React.ComponentProps<typeof TableGrid>> = {}, onSort = vi.fn()) =>
  render(
    <TableGrid columns="1fr 1fr 1fr" aria-label="Kilns" {...props}>
      <TableGridRow>
        <TableGridHeader sort="asc" onSort={onSort}>Kiln</TableGridHeader>
        <TableGridHeader>Cone</TableGridHeader>
        <TableGridHeader>Shelves</TableGridHeader>
      </TableGridRow>
      <TableGridRow>
        <TableGridCell rowSpan={2}>Large</TableGridCell>
        <TableGridCell>10</TableGridCell>
        <TableGridCell>4</TableGridCell>
      </TableGridRow>
      <TableGridRow>
        <TableGridCell colSpan={2}><input aria-label="Notes" /></TableGridCell>
      </TableGridRow>
    </TableGrid>
  );

describe('TableGrid — rows, roles and spans', () => {
  it('is a table for facts people read', async () => {
    const { container } = renderKilns({ role: 'table' });
    expect(screen.getByRole('table', { name: 'Kilns' })).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(3);
    expect(screen.getAllByRole('cell')).toHaveLength(4);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('says how many columns and rows a cell covers', () => {
    renderKilns();
    const large = screen.getByRole('gridcell', { name: 'Large' });
    expect(large).toHaveAttribute('aria-rowspan', '2');
    expect(large).not.toHaveAttribute('aria-colspan');
    expect(large.style.getPropertyValue('--superui-table-grid-row-span')).toBe('2');
  });

  it('sorts with a button in the header', async () => {
    const user = userEvent.setup();
    const onSort = vi.fn();
    renderKilns({}, onSort);
    expect(screen.getByRole('columnheader', { name: 'Kiln' })).toHaveAttribute('aria-sort', 'ascending');
    await user.click(screen.getByRole('button', { name: 'Kiln' }));
    expect(onSort).toHaveBeenCalledOnce();
  });

  it('takes a size, lines, a height and a pinned header', () => {
    renderKilns({ size: 'lg', lines: 'grid', maxHeight: '200px', isHeaderPinned: true });
    const grid = screen.getByRole('grid');
    expect(grid).toHaveClass(
      'superui-table-grid--lg',
      'superui-table-grid--lines-grid',
      'superui-table-grid--limited',
      'superui-table-grid--pinned-header'
    );
    expect(grid.style.getPropertyValue('--superui-table-grid-max-height')).toBe('200px');
  });

  it('keeps the padding it had, and scrolls sideways instead of cutting off', () => {
    const resolveStyle = createStyleResolver(['Table/Table.css', 'TableGrid/TableGrid.css']);
    renderKilns();
    expect(resolveStyle(screen.getByRole('grid'), 'overflow-x')).toBe('auto');
    expect(resolveStyle(screen.getByText('10'), 'padding-block')).toBe('var(--table-padding-y-small)');
  });
});

/* ─── Arrow keys ────────────────────────────────────────────────────────────── */

describe('TableGrid — arrow keys', () => {
  const focused = () => document.activeElement?.textContent || document.activeElement?.getAttribute('role');

  it('has one stop for Tab, and moves between cells', async () => {
    const user = userEvent.setup();
    const { container } = renderKilns({ hasCellNavigation: true });
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('columnheader', { name: 'Kiln' }));
    await user.keyboard('{ArrowRight}');
    expect(focused()).toBe('Cone');
    await user.keyboard('{ArrowDown}');
    expect(focused()).toBe('10');
    await user.keyboard('{End}');
    expect(focused()).toBe('4');
    await user.keyboard('{Home}');
    expect(focused()).toBe('Large');
    await user.keyboard('{ArrowUp}{ArrowUp}{ArrowLeft}');
    expect(document.activeElement).toBe(screen.getByRole('columnheader', { name: 'Kiln' }));
    expect(container.querySelectorAll('[role][tabindex="0"]')).toHaveLength(1);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('steps over a cell that covers more than one place', async () => {
    const user = userEvent.setup();
    renderKilns({ hasCellNavigation: true });
    screen.getByRole('gridcell', { name: 'Large' }).focus();
    await user.keyboard('{ArrowRight}{ArrowRight}{ArrowDown}');
    expect(document.activeElement).toHaveAttribute('aria-colspan', '2');
    await user.keyboard('{ArrowLeft}');
    expect(focused()).toBe('Large');
    await user.keyboard('{Control>}{End}{/Control}');
    expect(document.activeElement).toHaveAttribute('aria-colspan', '2');
    await user.keyboard('{Control>}{Home}{/Control}');
    expect(focused()).toBe('Kiln');
  });

  it('goes into a field with Enter, leaves the arrows to it, and comes back with Escape', async () => {
    const user = userEvent.setup();
    renderKilns({ hasCellNavigation: true });
    const cell = screen.getByLabelText('Notes').parentElement as HTMLElement;
    cell.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByLabelText('Notes')).toHaveFocus();
    await user.keyboard('ash{ArrowUp}');
    expect(screen.getByLabelText('Notes')).toHaveValue('ash');
    expect(screen.getByLabelText('Notes')).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(cell).toHaveFocus();
  });

  it('turns left and right around in right-to-left text', async () => {
    const user = userEvent.setup();
    /* jsdom doesn't pass the direction on to children. */
    render(<><style>{'div { direction: rtl; }'}</style><TwoKilns /></>);
    screen.getByRole('columnheader', { name: 'Kiln' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(focused()).toBe('Cone');
  });

  const TwoKilns = () => (
    <TableGrid columns="1fr 1fr" aria-label="Kilns" hasCellNavigation>
      <TableGridRow>
        <TableGridHeader>Kiln</TableGridHeader>
        <TableGridHeader>Cone</TableGridHeader>
      </TableGridRow>
    </TableGrid>
  );

  it('leaves the cells alone unless you ask for it', () => {
    renderKilns();
    expect(screen.getByRole('gridcell', { name: 'Large' })).not.toHaveAttribute('tabindex');
  });
});
