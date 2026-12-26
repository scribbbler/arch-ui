import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { TableSortButton } from '../Table';
import { createStyleResolver } from '../test-utils/cascade';
import { TableSemantic } from './TableSemantic';

/* ─── Smoke ─────────────────────────────────────────────────────────────────── */

describe('TableSemantic — smoke', () => {
  it('renders without crashing', () => {
    render(<TableSemantic />);
    expect(screen.getByRole('table')).toBeInTheDocument();
  });
});

/* ─── Rendering ─────────────────────────────────────────────────────────────── */

describe('TableSemantic — rendering', () => {
  it('renders a <table> element', () => {
    render(<TableSemantic />);
    expect(screen.getByRole('table').tagName).toBe('TABLE');
  });

  it('renders children', () => {
    render(
      <TableSemantic>
        <thead>
          <tr>
            <th>Name</th>
          </tr>
        </thead>
      </TableSemantic>,
    );
    expect(screen.getByText('Name')).toBeInTheDocument();
  });

  it('applies a custom className', () => {
    render(<TableSemantic className="my-table" />);
    expect(screen.getByRole('table')).toHaveClass('superui-table-semantic', 'my-table');
  });
});

/* ─── Variants / Classes ────────────────────────────────────────────────────── */

describe('TableSemantic — variants', () => {
  it('applies the striped class when striped=true', () => {
    render(<TableSemantic striped />);
    expect(screen.getByRole('table')).toHaveClass('superui-table-semantic--striped');
  });

  it('does not apply the striped class by default', () => {
    render(<TableSemantic />);
    expect(screen.getByRole('table')).not.toHaveClass('superui-table-semantic--striped');
  });

  it('applies the hoverable class when hoverable=true', () => {
    render(<TableSemantic hoverable />);
    expect(screen.getByRole('table')).toHaveClass('superui-table-semantic--hoverable');
  });

  it('does not apply the hoverable class by default', () => {
    render(<TableSemantic />);
    expect(screen.getByRole('table')).not.toHaveClass('superui-table-semantic--hoverable');
  });
});

/* ─── Sizes ─────────────────────────────────────────────────────────────────── */

describe('TableSemantic — sizes', () => {
  const sizes = ['compact', 'default', 'spacious'] as const;

  sizes.forEach((size) => {
    it(`applies the "${size}" size class`, () => {
      render(<TableSemantic size={size} />);
      expect(screen.getByRole('table')).toHaveClass(`superui-table-semantic--${size}`);
    });
  });

  it('defaults to size="default"', () => {
    render(<TableSemantic />);
    expect(screen.getByRole('table')).toHaveClass('superui-table-semantic--default');
  });
});

/* ─── forwardRef ────────────────────────────────────────────────────────────── */

describe('TableSemantic — forwardRef', () => {
  it('forwards ref to the <table> element', () => {
    const ref = React.createRef<HTMLTableElement>();
    render(<TableSemantic ref={ref} />);
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('TABLE');
  });
});

/* ─── Lines, height and sorting ─────────────────────────────────────────────── */

describe('TableSemantic — lines, height and sorting', () => {
  const resolveStyle = createStyleResolver(['Table/Table.css', 'TableSemantic/TableSemantic.css']);
  const renderProjects = (props: React.ComponentProps<typeof TableSemantic> = {}) => {
    const onSort = vi.fn();
    const view = render(
      <TableSemantic {...props}>
        <caption>Projects</caption>
        <thead>
          <tr>
            <th scope="col" aria-sort="ascending">
              <TableSortButton direction="asc" onClick={onSort}>Team</TableSortButton>
            </th>
            <th scope="col">Tasks</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>Small</td><td>6</td></tr>
          <tr><td>Large</td><td>10</td></tr>
        </tbody>
      </TableSemantic>
    );
    return { ...view, onSort };
  };

  it.each([
    ['vertical', 'superui-table-semantic--vertical'],
    ['grid', 'superui-table-semantic--grid'],
    ['none', 'superui-table-semantic--clean'],
  ] as const)('draws lines="%s"', (lines, name) => {
    renderProjects({ lines });
    expect(screen.getByRole('table')).toHaveClass(name);
  });

  it('draws only the lines you ask for', () => {
    const { unmount } = renderProjects({ lines: 'vertical' });
    expect(resolveStyle(screen.getByText('Small'), 'border-block-end')).toBe('none');
    expect(resolveStyle(screen.getByText('Small'), 'border-inline-end')).toContain('var(--table-divider)');
    unmount();
    renderProjects({ lines: 'grid' });
    expect(resolveStyle(screen.getByText('Large'), 'border-block-end')).toContain('var(--table-divider)');
  });

  it('limits its height on the frame, and passes other attributes to the table', () => {
    renderProjects({ maxHeight: '200px', id: 'projects' });
    const table = screen.getByRole('table', { name: 'Projects' });
    expect(table).toHaveAttribute('id', 'projects');
    expect(table.parentElement?.style.getPropertyValue('--superui-table-semantic-max-height')).toBe('200px');
  });

  it('has a sort button that fills the header', async () => {
    const user = userEvent.setup();
    const { container, onSort } = renderProjects({ size: 'compact' });
    const button = screen.getByRole('button', { name: 'Team' });
    await user.click(button);
    expect(onSort).toHaveBeenCalledOnce();
    expect(resolveStyle(button.parentElement as Element, 'padding')).toBe('0px');
    expect(resolveStyle(button, 'padding')).toBe('var(--table-padding-y-medium)');
    expect(await axe(container)).toHaveNoViolations();
  });
});
