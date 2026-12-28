import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { createStyleResolver } from '../test-utils/cascade';
import { Input } from '../Input';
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

const renderTeams = (props: Partial<React.ComponentProps<typeof TableGrid>> = {}, onSort = vi.fn()) =>
  render(
    <TableGrid columns="1fr 1fr 1fr" aria-label="Teams" {...props}>
      <TableGridRow>
        <TableGridHeader sort="asc" onSort={onSort}>Team</TableGridHeader>
        <TableGridHeader>Tasks</TableGridHeader>
        <TableGridHeader>People</TableGridHeader>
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
    const { container } = renderTeams({ role: 'table' });
    expect(screen.getByRole('table', { name: 'Teams' })).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(3);
    expect(screen.getAllByRole('cell')).toHaveLength(4);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('says how many columns and rows a cell covers', () => {
    renderTeams();
    const large = screen.getByRole('gridcell', { name: 'Large' });
    expect(large).toHaveAttribute('aria-rowspan', '2');
    expect(large).not.toHaveAttribute('aria-colspan');
    expect(large.style.getPropertyValue('--superui-table-grid-row-span')).toBe('2');
  });

  it('sorts with a button in the header', async () => {
    const user = userEvent.setup();
    const onSort = vi.fn();
    renderTeams({}, onSort);
    expect(screen.getByRole('columnheader', { name: 'Team' })).toHaveAttribute('aria-sort', 'ascending');
    await user.click(screen.getByRole('button', { name: 'Team' }));
    expect(onSort).toHaveBeenCalledOnce();
  });

  it('takes a size, lines, a height and a pinned header', () => {
    renderTeams({ size: 'large', lines: 'grid', maxHeight: '200px', isHeaderPinned: true });
    const grid = screen.getByRole('grid');
    expect(grid).toHaveClass(
      'superui-table-grid--large',
      'superui-table-grid--lines-grid',
      'superui-table-grid--limited',
      'superui-table-grid--pinned-header'
    );
    expect(grid.style.getPropertyValue('--superui-table-grid-max-height')).toBe('200px');
  });

  it('keeps the padding it had, and scrolls sideways instead of cutting off', () => {
    const resolveStyle = createStyleResolver(['Table/Table.css', 'TableGrid/TableGrid.css']);
    renderTeams();
    expect(resolveStyle(screen.getByRole('grid'), 'overflow-x')).toBe('auto');
    /* It fits on a panel of any color. */
    expect(resolveStyle(screen.getByRole('grid'), 'background-color')).toBe('');
    expect(resolveStyle(screen.getByText('10'), 'padding-block')).toBe('var(--table-padding-y-small)');
  });
});

/* ─── Arrow keys ────────────────────────────────────────────────────────────── */

describe('TableGrid — arrow keys', () => {
  const focused = () => document.activeElement?.textContent || document.activeElement?.getAttribute('role');

  it('has one stop for Tab, and moves between cells', async () => {
    const user = userEvent.setup();
    const { container } = renderTeams({ hasCellNavigation: true });
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('columnheader', { name: 'Team' }));
    await user.keyboard('{ArrowRight}');
    expect(focused()).toBe('Tasks');
    await user.keyboard('{ArrowDown}');
    expect(focused()).toBe('10');
    await user.keyboard('{End}');
    expect(focused()).toBe('4');
    await user.keyboard('{Home}');
    expect(focused()).toBe('Large');
    await user.keyboard('{ArrowUp}{ArrowUp}{ArrowLeft}');
    expect(document.activeElement).toBe(screen.getByRole('columnheader', { name: 'Team' }));
    expect(container.querySelectorAll('[role][tabindex="0"]')).toHaveLength(1);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('steps over a cell that covers more than one place', async () => {
    const user = userEvent.setup();
    renderTeams({ hasCellNavigation: true });
    screen.getByRole('gridcell', { name: 'Large' }).focus();
    await user.keyboard('{ArrowRight}{ArrowRight}{ArrowDown}');
    expect(document.activeElement).toHaveAttribute('aria-colspan', '2');
    await user.keyboard('{ArrowLeft}');
    expect(focused()).toBe('Large');
    await user.keyboard('{Control>}{End}{/Control}');
    expect(document.activeElement).toHaveAttribute('aria-colspan', '2');
    await user.keyboard('{Control>}{Home}{/Control}');
    expect(focused()).toBe('Team');
  });

  it('goes into a field with Enter, leaves the arrows to it, and comes back with Escape', async () => {
    const user = userEvent.setup();
    renderTeams({ hasCellNavigation: true });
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
    render(<><style>{'div { direction: rtl; }'}</style><TwoTeams /></>);
    screen.getByRole('columnheader', { name: 'Team' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(focused()).toBe('Tasks');
  });

  const TwoTeams = () => (
    <TableGrid columns="1fr 1fr" aria-label="Teams" hasCellNavigation>
      <TableGridRow>
        <TableGridHeader>Team</TableGridHeader>
        <TableGridHeader>Tasks</TableGridHeader>
      </TableGridRow>
    </TableGrid>
  );

  it('leaves the cells alone unless you ask for it', () => {
    renderTeams();
    expect(screen.getByRole('gridcell', { name: 'Large' })).not.toHaveAttribute('tabindex');
  });
});

/* ─── Fields in cells ───────────────────────────────────────────────────────── */

describe('TableGrid — fields in cells', () => {
  it('lines the words in a small field up with the words beside it', () => {
    const resolveStyle = createStyleResolver(['Input/Input.css', 'TableGrid/TableGrid.css']);
    const { container } = render(
      <TableGrid columns="1fr" aria-label="Order">
        <TableGridRow>
          <TableGridCell>
            <Input size="xsmall" aria-label="Boxes" />
          </TableGridCell>
        </TableGridRow>
      </TableGrid>
    );
    expect(resolveStyle(container.querySelector('.superui-input-wrapper') as Element, 'margin-block')).toContain('var(--size-control-xsmall)');
  });
});
