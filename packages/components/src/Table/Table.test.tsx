import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { Table, TableEmptyRow, TableLoadingRows, Thead, Tbody, Tfoot, Tr, Th, Td } from './Table';

/* ─── Fixture ────────────────────────────────────────────────────────────────── */

function BasicTable({ striped = false, bordered = false, size = 'medium' as const }) {
  return (
    <Table caption="Monthly revenue" striped={striped} bordered={bordered} size={size}>
      <Thead>
        <Tr>
          <Th scope="col">Month</Th>
          <Th scope="col">Revenue</Th>
        </Tr>
      </Thead>
      <Tbody>
        <Tr>
          <Td>January</Td>
          <Td>$10,000</Td>
        </Tr>
        <Tr>
          <Td>February</Td>
          <Td>$12,000</Td>
        </Tr>
      </Tbody>
      <Tfoot>
        <Tr>
          <Th scope="row">Total</Th>
          <Td>$22,000</Td>
        </Tr>
      </Tfoot>
    </Table>
  );
}

/* ─── Rendering ──────────────────────────────────────────────────────────────── */

describe('Table — rendering', () => {
  it('renders the table element', () => {
    render(<BasicTable />);
    expect(screen.getByRole('table')).toBeInTheDocument();
  });

  it('renders the caption', () => {
    render(<BasicTable />);
    expect(screen.getByText('Monthly revenue')).toBeInTheDocument();
  });

  it('renders header cells', () => {
    render(<BasicTable />);
    expect(screen.getByText('Month')).toBeInTheDocument();
    expect(screen.getByText('Revenue')).toBeInTheDocument();
  });

  it('renders data cells', () => {
    render(<BasicTable />);
    expect(screen.getByText('January')).toBeInTheDocument();
    expect(screen.getByText('$10,000')).toBeInTheDocument();
  });

  it('renders tfoot', () => {
    const { container } = render(<BasicTable />);
    expect(container.querySelector('tfoot')).toBeInTheDocument();
  });

  it('forwards ref to the table element', () => {
    const ref = React.createRef<HTMLTableElement>();
    render(
      <Table ref={ref} caption="Test table">
        <Tbody>
          <Tr><Td>Cell</Td></Tr>
        </Tbody>
      </Table>
    );
    expect(ref.current).not.toBeNull();
    expect(ref.current?.tagName).toBe('TABLE');
  });
});

/* ─── Caption ────────────────────────────────────────────────────────────────── */

describe('Table — caption', () => {
  it('renders caption element', () => {
    const { container } = render(<BasicTable />);
    expect(container.querySelector('caption')).toBeInTheDocument();
  });

  it('caption has the correct text', () => {
    const { container } = render(<BasicTable />);
    const caption = container.querySelector('caption');
    expect(caption?.textContent).toBe('Monthly revenue');
  });
});

/* ─── Striped class ──────────────────────────────────────────────────────────── */

describe('Table — striped', () => {
  it('does not have striped class by default', () => {
    render(<BasicTable />);
    expect(screen.getByRole('table')).not.toHaveClass('superui-table--striped');
  });

  it('applies superui-table--striped class when striped=true', () => {
    render(<BasicTable striped />);
    expect(screen.getByRole('table')).toHaveClass('superui-table--striped');
  });
});

/* ─── Bordered class ─────────────────────────────────────────────────────────── */

describe('Table — bordered', () => {
  it('does not have bordered class by default', () => {
    render(<BasicTable />);
    expect(screen.getByRole('table')).not.toHaveClass('superui-table--bordered');
  });

  it('applies superui-table--bordered class when bordered=true', () => {
    render(<BasicTable bordered />);
    expect(screen.getByRole('table')).toHaveClass('superui-table--bordered');
  });
});

/* ─── Size ───────────────────────────────────────────────────────────────────── */

describe('Table — size', () => {
  it('defaults to size medium', () => {
    render(<BasicTable />);
    expect(screen.getByRole('table')).toHaveClass('superui-table--medium');
  });

  it('applies superui-table--small class when size=small', () => {
    render(<BasicTable size="small" />);
    expect(screen.getByRole('table')).toHaveClass('superui-table--small');
  });
});

/* ─── Th scope ───────────────────────────────────────────────────────────────── */

describe('Table — Th scope', () => {
  it('Th has scope="col" when specified', () => {
    render(<BasicTable />);
    const colHeaders = screen.getAllByRole('columnheader');
    colHeaders.forEach((th) => {
      expect(th).toHaveAttribute('scope', 'col');
    });
  });

  it('Th has scope="row" when specified', () => {
    render(<BasicTable />);
    const rowHeaders = screen.getAllByRole('rowheader');
    expect(rowHeaders[0]).toHaveAttribute('scope', 'row');
  });
});

/* ─── Sub-component refs ─────────────────────────────────────────────────────── */

describe('Table — sub-component refs', () => {
  it('Thead forwards ref', () => {
    const ref = React.createRef<HTMLTableSectionElement>();
    render(
      <Table caption="Test">
        <Thead ref={ref}><Tr><Th scope="col">H</Th></Tr></Thead>
        <Tbody><Tr><Td>D</Td></Tr></Tbody>
      </Table>
    );
    expect(ref.current?.tagName).toBe('THEAD');
  });

  it('Tbody forwards ref', () => {
    const ref = React.createRef<HTMLTableSectionElement>();
    render(
      <Table caption="Test">
        <Tbody ref={ref}><Tr><Td>D</Td></Tr></Tbody>
      </Table>
    );
    expect(ref.current?.tagName).toBe('TBODY');
  });

  it('Tr forwards ref', () => {
    const ref = React.createRef<HTMLTableRowElement>();
    render(
      <Table caption="Test">
        <Tbody><Tr ref={ref}><Td>D</Td></Tr></Tbody>
      </Table>
    );
    expect(ref.current?.tagName).toBe('TR');
  });

  it('Th forwards ref', () => {
    const ref = React.createRef<HTMLTableCellElement>();
    render(
      <Table caption="Test">
        <Thead><Tr><Th ref={ref} scope="col">H</Th></Tr></Thead>
        <Tbody><Tr><Td>D</Td></Tr></Tbody>
      </Table>
    );
    expect(ref.current?.tagName).toBe('TH');
  });

  it('Td forwards ref', () => {
    const ref = React.createRef<HTMLTableCellElement>();
    render(
      <Table caption="Test">
        <Tbody><Tr><Td ref={ref}>D</Td></Tr></Tbody>
      </Table>
    );
    expect(ref.current?.tagName).toBe('TD');
  });
});

/* ─── Accessibility ──────────────────────────────────────────────────────────── */

describe('Table — accessibility', () => {
  it('passes axe with default props', async () => {
    const { container } = render(<BasicTable />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe with striped=true', async () => {
    const { container } = render(<BasicTable striped />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe with bordered=true', async () => {
    const { container } = render(<BasicTable bordered />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('passes axe with size=small', async () => {
    const { container } = render(<BasicTable size="small" />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

/* ─── Sorting ────────────────────────────────────────────────────────────────── */

describe('Table — headers people can sort by', () => {
  const renderSortable = (props: Partial<React.ComponentProps<typeof Th>> = {}) => {
    const onSort = vi.fn();
    const view = render(
      <Table caption="Projects">
        <Thead><Tr><Th scope="col" onSort={onSort} {...props}>Tasks</Th></Tr></Thead>
        <Tbody><Tr><Td>6</Td></Tr></Tbody>
      </Table>
    );
    return { ...view, onSort };
  };

  it('is a button that works with a mouse and with keys', async () => {
    const user = userEvent.setup();
    const { onSort } = renderSortable();
    await user.click(screen.getByRole('button', { name: 'Tasks' }));
    await user.keyboard('{Enter} ');
    expect(onSort).toHaveBeenCalledTimes(3);
  });

  it.each([
    ['asc', 'ascending'],
    ['desc', 'descending'],
  ] as const)('says %s on the header cell', async (sort, value) => {
    const { container } = renderSortable({ sort });
    expect(screen.getByRole('columnheader', { name: 'Tasks' })).toHaveAttribute('aria-sort', value);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('says nothing about a column the rows are not sorted by', () => {
    renderSortable();
    expect(screen.getByRole('columnheader')).not.toHaveAttribute('aria-sort');
  });

  it('has room for one more control, that does not sort', async () => {
    const user = userEvent.setup();
    const onFilter = vi.fn();
    const { onSort } = renderSortable({ action: <button onClick={onFilter}>Filter</button> });
    await user.click(screen.getByRole('button', { name: 'Filter' }));
    expect(onFilter).toHaveBeenCalledOnce();
    expect(onSort).not.toHaveBeenCalled();
  });
});

/* ─── Lines, height and pinned parts ─────────────────────────────────────────── */

describe('Table — lines, height and pinned parts', () => {
  const renderWith = (props: Partial<React.ComponentProps<typeof Table>>) => {
    render(<Table caption="Projects" {...props}><Tbody><Tr><Td>6</Td></Tr></Tbody></Table>);
    return screen.getByRole('table');
  };

  it.each([
    ['vertical', 'superui-table--vertical'],
    ['grid', 'superui-table--bordered'],
    ['none', 'superui-table--no-lines'],
  ] as const)('draws lines="%s"', (lines, name) => {
    expect(renderWith({ lines })).toHaveClass(name);
  });

  it('lets lines win over bordered', () => {
    expect(renderWith({ lines: 'horizontal', bordered: true })).not.toHaveClass('superui-table--bordered');
  });

  it('limits its height on the frame', () => {
    const frame = renderWith({ maxHeight: '320px', isHeaderPinned: true, isFirstColumnPinned: true }).parentElement;
    expect(frame).toHaveClass('superui-table-wrapper--limited');
    expect(frame?.style.getPropertyValue('--superui-table-max-height')).toBe('320px');
    expect(screen.getByRole('table')).toHaveClass('superui-table--pinned-header', 'superui-table--pinned-column');
  });

  it('passes other attributes to the table, its sections and its rows', () => {
    render(
      <Table caption="Projects" id="projects" size="large">
        <Tbody id="body"><Tr id="row" data-team="2"><Td>6</Td></Tr></Tbody>
      </Table>
    );
    expect(screen.getByRole('table')).toHaveAttribute('id', 'projects');
    expect(screen.getByRole('row')).toHaveAttribute('data-team', '2');
    expect(document.querySelector('#body')).toHaveClass('superui-tbody');
  });
});

/* ─── Rows ───────────────────────────────────────────────────────────────────── */

describe('Table — rows', () => {
  it('shows a selected and a marked row', () => {
    render(
      <Table caption="Projects">
        <Tbody><Tr isSelected><Td>5</Td></Tr><Tr isMarked><Td>6</Td></Tr></Tbody>
      </Table>
    );
    const [selected, marked] = screen.getAllByRole('row');
    expect(selected).toHaveClass('superui-tr--selected');
    expect(selected).not.toHaveAttribute('aria-current');
    expect(marked).toHaveAttribute('aria-current', 'true');
  });

  it('says once that rows are loading', async () => {
    const { container } = render(
      <Table caption="Projects" isLoading>
        <Thead><Tr><Th scope="col">Team</Th><Th scope="col">Tasks</Th></Tr></Thead>
        <Tbody><TableLoadingRows columns={2} rows={4} /></Tbody>
      </Table>
    );
    expect(screen.getByRole('table')).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelectorAll('tbody tr')).toHaveLength(4);
    expect(screen.getAllByText('Loading rows.')).toHaveLength(1);
    expect(screen.getAllByRole('row')).toHaveLength(2);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('takes your words for loading', () => {
    render(<Table caption="Projects"><Tbody><TableLoadingRows columns={1} labels={{ loading: 'Lädt' }} /></Tbody></Table>);
    expect(screen.getByText('Lädt')).toBeInTheDocument();
  });

  it('says over all columns why there are no rows', () => {
    render(<Table caption="Projects"><Tbody><TableEmptyRow columns={3}>No projects yet</TableEmptyRow></Tbody></Table>);
    expect(screen.getByRole('cell', { name: 'No projects yet' })).toHaveAttribute('colspan', '3');
  });

  it('renders on a server', () => {
    const html = renderToString(<BasicTable />);
    expect(html).toContain('<caption');
    expect(html).not.toContain('tabindex');
  });
});
