import React, { useState } from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { Button } from '../Button';
import { MenuButton } from '../MenuButton';
import { createStyleResolver } from '../test-utils/cascade';
import { DataTable, type DataTableColumn, type DataTableProps } from './index';

interface Project {
  id: number;
  name: string;
  team: string;
  tasks: number | null;
  day: string;
  isShared: boolean;
}

const projects: Project[] = [
  { id: 1, name: 'Billing', team: 'design', tasks: 4, day: '2026-03-02', isShared: true },
  { id: 2, name: 'Growth', team: 'sales', tasks: 10, day: '2026-03-09', isShared: false },
  { id: 3, name: 'Rebrand', team: 'web', tasks: null, day: '2026-04-01', isShared: false },
  { id: 4, name: 'Café menu', team: 'sales', tasks: 6, day: '2026-04-12', isShared: true },
];

const columns: DataTableColumn<Project>[] = [
  { key: 'name', title: 'Project', type: 'text', sortable: true, isRowHeader: true, isFilterable: true },
  {
    key: 'team',
    title: 'Team',
    type: 'category',
    options: [{ value: 'design', label: 'Design' }, { value: 'sales', label: 'Sales' }, { value: 'web', label: 'Web' }],
    isFilterable: true,
  },
  { key: 'tasks', title: 'Tasks', type: 'number', sortable: true, isFilterable: true },
  { key: 'day', title: 'Day', type: 'date', sortable: true, isFilterable: true },
  { key: 'isShared', title: 'Shared', type: 'boolean', isFilterable: true },
];

const many = Array.from({ length: 45 }, (_, index) => ({ ...projects[index % 4], id: index + 1, name: `Project ${index + 1}` }));

const show = (props: Partial<DataTableProps<Project>> = {}) =>
  render(<DataTable caption="Projects" columns={columns} data={projects} sortable {...props} />);

const getNames = () => screen.getAllByRole('rowheader').map((cell) => cell.textContent);

/** The line above the table. The announcer can have the same words. */
const getCount = () => document.querySelector('.superui-data-table__bar .superui-data-table__count');

afterEach(() => vi.restoreAllMocks());

/* ─── Sorting and column types ───────────────────────────────────────────────── */

describe('DataTable — sorting by type', () => {
  it('sorts up, down, then back, with empty values last', async () => {
    const user = userEvent.setup();
    show();
    const tasks = screen.getByRole('button', { name: 'Tasks' });
    await user.click(tasks);
    expect(getNames()).toEqual(['Billing', 'Café menu', 'Growth', 'Rebrand']);
    expect(screen.getByRole('columnheader', { name: 'Tasks' })).toHaveAttribute('aria-sort', 'ascending');
    await user.click(tasks);
    expect(getNames()).toEqual(['Growth', 'Café menu', 'Billing', 'Rebrand']);
    await user.click(tasks);
    expect(getNames()).toEqual(['Billing', 'Growth', 'Rebrand', 'Café menu']);
    expect(screen.getByRole('columnheader', { name: 'Tasks' })).not.toHaveAttribute('aria-sort');
  });

  it('lets the app hold the order', async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    show({ sort: { key: 'name', direction: 'desc' }, onSortChange });
    expect(getNames()[0]).toBe('Rebrand');
    await user.click(screen.getByRole('button', { name: 'Tasks' }));
    expect(onSortChange).toHaveBeenCalledWith({ key: 'tasks', direction: 'asc' });
    expect(getNames()[0]).toBe('Rebrand');
  });

  it('writes values by type, and lines numbers up at the end', () => {
    show({ locale: 'en-US' });
    expect(screen.getByText('Mar 2, 2026')).toBeInTheDocument();
    expect(screen.getAllByText('Yes')).toHaveLength(2);
    expect(screen.getByText('10')).toHaveClass('superui-data-table__cell--end');
  });

  it('gives render the value and the row', () => {
    const render_ = vi.fn((value: string, row: Project) => `${row.id}: ${value}`);
    show({ columns: [{ key: 'x', title: 'X', getValue: (row) => row.team, render: render_ }] });
    expect(screen.getByText('1: design')).toBeInTheDocument();
  });

  it('shows elements that are in the data', () => {
    render(<DataTable columns={[{ key: 'link', title: 'Link' }]} data={[{ link: <a href="#team">Team</a> }]} />);
    expect(screen.getByRole('link', { name: 'Team' })).toBeInTheDocument();
  });
});

/* ─── Search and filters ─────────────────────────────────────────────────────── */

describe('DataTable — search', () => {
  it('finds rows without accents, marks the words, and says how many', async () => {
    const user = userEvent.setup();
    const { container } = show({ isSearchable: true });
    await user.type(screen.getByRole('searchbox', { name: 'Search' }), 'cafe');
    expect(getNames()).toEqual(['Café menu']);
    expect(container.querySelector('mark')).toHaveTextContent('Café');
    expect(getCount()).toHaveTextContent('1 of 4 rows');
  });

  it('announces the result once people stop typing', async () => {
    const user = userEvent.setup();
    show({ isSearchable: true });
    await user.type(screen.getByRole('searchbox'), 'rebrand');
    await waitFor(
      () => expect(document.querySelector('.superui-announcer[aria-live="polite"]')).toHaveTextContent('1 of 4 rows'),
      { timeout: 2000 }
    );
  });

  it('says when nothing matches, and clears', async () => {
    const user = userEvent.setup();
    const { container } = show({ isSearchable: true, emptyMessage: 'No projects yet' });
    const field = screen.getByRole('searchbox');
    await user.type(field, 'payroll');
    expect(screen.getByRole('heading', { name: 'No matches' })).toBeInTheDocument();
    expect(screen.queryByText('No projects yet')).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    await user.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(getNames()).toHaveLength(4);
    expect(field).toHaveFocus();
  });
});

describe('DataTable — filters', () => {
  const open = async (user: ReturnType<typeof userEvent.setup>) =>
    user.click(screen.getByRole('button', { name: 'Filters' }));

  it('has no filters unless a column asks for it', () => {
    show({ columns: columns.map((column) => ({ ...column, isFilterable: false })), isSearchable: true });
    expect(screen.queryByRole('button', { name: 'Filters' })).not.toBeInTheDocument();
  });

  it('has a field for each type', async () => {
    const user = userEvent.setup();
    const { container } = show();
    await open(user);
    const panel = screen.getByRole('group', { name: 'Filters' });
    expect(screen.getByRole('button', { name: 'Filters' })).toHaveAttribute('aria-expanded', 'true');
    expect(within(panel).getByRole('textbox', { name: 'Project' })).toBeInTheDocument();
    expect(within(panel).getByRole('checkbox', { name: 'Sales' })).toBeInTheDocument();
    expect(within(panel).getByRole('spinbutton', { name: 'Tasks from' })).toBeInTheDocument();
    expect(within(panel).getByLabelText('Day to')).toBeInTheDocument();
    expect(within(panel).getByRole('combobox', { name: 'Shared' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('filters while people fill it in, and shows a tag for each', async () => {
    const user = userEvent.setup();
    show();
    await open(user);
    await user.click(screen.getByRole('checkbox', { name: 'Sales' }));
    expect(getNames()).toEqual(['Growth', 'Café menu']);
    await user.type(screen.getByRole('spinbutton', { name: 'Tasks from' }), '7');
    expect(getNames()).toEqual(['Growth']);
    expect(screen.getByText('Team: Sales')).toBeInTheDocument();
    expect(screen.getByText('Tasks: from 7')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Filters (2)' })).toBeInTheDocument();
    await user.selectOptions(screen.getByRole('combobox', { name: 'Shared' }), 'Yes');
    expect(getCount()).toHaveTextContent('0 of 4 rows');
  });

  it('gives focus back when a tag is removed or the panel closes', async () => {
    const user = userEvent.setup();
    show({ defaultFilters: { team: { type: 'category', in: ['sales', 'web'] }, tasks: { type: 'number', min: 1, max: 6 } } });
    expect(screen.getByText('Team: Sales, Web')).toBeInTheDocument();
    expect(screen.getByText('Tasks: 1 to 6')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Remove Team/ }));
    expect(getNames()).toEqual(['Billing', 'Café menu']);
    const button = screen.getByRole('button', { name: 'Filters (1)' });
    expect(button).toHaveFocus();
    await user.click(button);
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('group', { name: 'Filters' })).not.toBeInTheDocument();
    expect(button).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(getNames()).toHaveLength(4);
  });

  it('writes a date filter for people', () => {
    show({ locale: 'en-US', defaultFilters: { day: { type: 'date', to: '2026-03-31' } } });
    expect(screen.getByText('Day: up to Mar 31, 2026')).toBeInTheDocument();
    expect(getNames()).toEqual(['Billing', 'Growth']);
  });
});

/* ─── Selection and actions ──────────────────────────────────────────────────── */

describe('DataTable — selection', () => {
  it('names each checkbox by its row, and selects', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    const { container } = show({ isSelectable: true, onSelectionChange });
    await user.click(screen.getByRole('checkbox', { name: 'Select Rebrand' }));
    expect(onSelectionChange).toHaveBeenCalledWith([3]);
    expect(getCount()).toHaveTextContent('1 selected');
    expect(screen.getByRole('checkbox', { name: 'Select all 4 rows' })).toBePartiallyChecked();
    expect(screen.getByRole('row', { name: /Rebrand/ })).toHaveClass('superui-data-table__tr--selected');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('selects this page first, and all pages with one more step', async () => {
    const user = userEvent.setup();
    show({ data: many, isSelectable: true, defaultPageSize: 10 });
    await user.click(screen.getByRole('checkbox', { name: 'Select all 10 rows' }));
    expect(getCount()).toHaveTextContent('10 selected');
    await user.click(screen.getByRole('button', { name: 'Select all 45' }));
    expect(getCount()).toHaveTextContent('45 selected, 35 not shown');
  });

  it('gives actions the selected rows, and focus a place to go', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    function App() {
      const [data, setData] = useState(projects);
      return (
        <DataTable
          caption="Projects"
          columns={columns}
          data={data}
          isSelectable
          defaultSelectedIds={[1, 2]}
          renderBulkActions={({ selectedIds, selectedRows }) => (
            <Button
              onClick={() => {
                onDelete(selectedRows.map(({ name }: Project) => name));
                setData(data.filter(({ id }) => !selectedIds.includes(id)));
              }}
            >
              Delete
            </Button>
          )}
        />
      );
    }
    render(<App />);
    const bar = screen.getByRole('group', { name: 'Selected rows' });
    await user.click(within(bar).getByRole('button', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalledWith(['Billing', 'Growth']);
    expect(screen.queryByRole('group', { name: 'Selected rows' })).not.toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Select all 2 rows' })).toHaveFocus();
  });

  it('leaves out rows people can’t select', async () => {
    const user = userEvent.setup();
    show({ isSelectable: true, canSelectRow: (row) => row.isShared, getRowName: (row) => `project ${row.id}` });
    expect(screen.getByRole('checkbox', { name: 'Select project 2' })).toBeDisabled();
    await user.click(screen.getByRole('checkbox', { name: 'Select all 2 rows' }));
    expect(getCount()).toHaveTextContent('2 selected');
  });

  it('has a named column for row actions, and marks a row', () => {
    show({ markedRowId: 2, renderRowActions: (row) => <Button size="xsmall">Open {row.name}</Button> });
    expect(screen.getByRole('columnheader', { name: 'Actions' })).toBeInTheDocument();
    const row = screen.getByRole('button', { name: 'Open Growth' }).closest('tr');
    expect(row).toHaveAttribute('aria-current', 'true');
  });

  it('takes a menu for each row', async () => {
    const user = userEvent.setup();
    const onItemSelect = vi.fn();
    const { container } = show({
      renderRowActions: (row) => (
        <MenuButton aria-label={`More for ${row.name}`} items={[{ label: 'Share' }]} onItemSelect={() => onItemSelect(row.id)} />
      ),
    });
    await user.click(screen.getByRole('button', { name: 'More for Rebrand' }));
    expect(await axe(container)).toHaveNoViolations();
    await user.click(screen.getByRole('menuitem', { name: 'Share' }));
    expect(onItemSelect).toHaveBeenCalledWith(3);
    expect(screen.getByRole('button', { name: 'More for Rebrand' })).toHaveFocus();
  });
});

/* ─── Pages, loading and empty ───────────────────────────────────────────────── */

describe('DataTable — pages', () => {
  it('turns pages, and gives the full count', async () => {
    const user = userEvent.setup();
    const { container } = show({ data: many, defaultPageSize: 10, pageSizeOptions: [10, 20] });
    expect(screen.getByText('1–10 of 45')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Go to page 2' }));
    expect(getNames()[0]).toBe('Project 11');
    expect(screen.getByRole('table')).toHaveAttribute('aria-rowcount', '46');
    expect(screen.getByRole('row', { name: /Project 11/ })).toHaveAttribute('aria-rowindex', '12');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Rows per page' }), '20');
    expect(screen.getByText('1–20 of 45')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('leaves the work to a server', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    show({ isServerDriven: true, totalRows: 340, page: 2, pageSize: 4, onPageChange, sort: { key: 'name', direction: 'desc' } });
    expect(getNames()[0]).toBe('Billing');
    expect(screen.getByText('5–8 of 340')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Go to next page' }));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it('asks for more', async () => {
    const user = userEvent.setup();
    const onLoadMore = vi.fn();
    show({ onLoadMore });
    await user.click(screen.getByRole('button', { name: 'Show more' }));
    expect(onLoadMore).toHaveBeenCalledOnce();
  });

  it('shows placeholders instead of the overlay', () => {
    const { container } = show({ loading: true, loadingRows: 3 });
    expect(container.querySelector('.superui-data-table__loading')).not.toBeInTheDocument();
    expect(screen.getByText('Loading rows.')).toBeInTheDocument();
    expect(container.querySelectorAll('.superui-data-table__tr--message')).toHaveLength(3);
  });

  it('shows your own empty state when there is no data', () => {
    show({ data: [], emptyState: <p>Start your first project</p>, isSelectable: true });
    expect(screen.getByText('Start your first project')).toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });
});

/* ─── Widths, pinning and many rows ──────────────────────────────────────────── */

const mockLayout = (frameWidth = 800) => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(frameWidth);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
    const count = document.querySelectorAll('th[data-column]').length;
    const width = this.tagName === 'TABLE' ? count * 100 : 100;
    return { top: 0, height: this.tagName === 'TR' ? 40 : 0, width } as DOMRect;
  });
};

describe('DataTable — column widths', () => {
  it('has an edge people move with the arrow keys', async () => {
    mockLayout();
    const user = userEvent.setup();
    const onColumnWidthsChange = vi.fn();
    const { container } = show({ resizable: true, onColumnWidthsChange });
    const edge = screen.getByRole('separator', { name: 'Width of Project' });
    expect(edge).toHaveAttribute('aria-valuenow', '100');
    /* The last column takes what is left. */
    expect(screen.getAllByRole('separator')).toHaveLength(4);
    act(() => edge.focus());
    await user.keyboard('{ArrowRight}');
    expect(edge).toHaveAttribute('aria-valuenow', '116');
    expect(onColumnWidthsChange).toHaveBeenLastCalledWith({ name: 116, team: 100, tasks: 100, day: 100, isShared: 100 });
    await user.keyboard('{Shift>}{ArrowRight}{/Shift}');
    expect(edge).toHaveAttribute('aria-valuenow', '180');
    await user.keyboard('{Home}{ArrowLeft}');
    expect(edge).toHaveAttribute('aria-valuenow', '64');
    expect(container.querySelectorAll('col')).toHaveLength(5);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('follows the pointer, and goes back with Escape', () => {
    mockLayout();
    show({ resizable: true });
    const edge = screen.getByRole('separator', { name: 'Width of Team' });
    fireEvent.pointerDown(edge, { clientX: 200, button: 0 });
    fireEvent.pointerMove(edge, { clientX: 250 });
    expect(edge).toHaveAttribute('aria-valuenow', '150');
    fireEvent.keyDown(edge, { key: 'Escape' });
    expect(edge).toHaveAttribute('aria-valuenow', '100');
    fireEvent.pointerMove(edge, { clientX: 300 });
    expect(edge).toHaveAttribute('aria-valuenow', '100');
  });

  it('lets the app hold the widths', async () => {
    mockLayout();
    const user = userEvent.setup();
    const onColumnWidthsChange = vi.fn();
    show({ resizable: true, columnWidths: { name: 200 }, onColumnWidthsChange });
    const edge = screen.getByRole('separator', { name: 'Width of Project' });
    act(() => edge.focus());
    await user.keyboard('{ArrowRight}');
    expect(onColumnWidthsChange).toHaveBeenCalledWith(expect.objectContaining({ name: 216 }));
    expect(edge).toHaveAttribute('aria-valuenow', '200');
  });
});

describe('DataTable — column widths that are not whole', () => {
  const getWidths = (frameWidth: number) => {
    const wide = Array.from({ length: 60 }, (_, index) => ({ key: `c${index}`, title: `C${index}` }));
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(frameWidth);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      const width = (cell: Element) => (cell.getAttribute('data-column') === 'c3' ? 87.9 : 80.5);
      const cells = [...document.querySelectorAll('th[data-column]')];
      return { width: this.tagName === 'TABLE' ? cells.reduce((sum, cell) => sum + width(cell), 0) : width(this) } as DOMRect;
    });
    const onColumnWidthsChange = vi.fn();
    render(<DataTable caption="Files" columns={wide} data={[]} resizable onColumnWidthsChange={onColumnWidthsChange} />);
    fireEvent.keyDown(screen.getByRole('separator', { name: 'Width of C0' }), { key: 'ArrowRight' });
    return onColumnWidthsChange.mock.calls[0][0] as Record<string, number>;
  };

  it('keeps the widest column as wide as its words when the table scrolls sideways', () => {
    expect(getWidths(800)).toMatchObject({ c3: 88, c4: 81 });
  });

  it('keeps the table as wide as it was when all of it fits', () => {
    const widths = getWidths(5000);
    /* The column that people moved is 16 wider. */
    expect(Object.values(widths).reduce((sum, width) => sum + width, 0) - 16).toBe(Math.floor(59 * 80.5 + 87.9));
  });
});

describe('DataTable — pinned columns', () => {
  const pinned = columns.map((column) => (column.key === 'tasks' ? { ...column, isPinned: true } : column));

  it('puts them first, next to the checkbox', () => {
    mockLayout();
    show({ columns: pinned, isSelectable: true });
    const headers = screen.getAllByRole('columnheader');
    expect(headers[1]).toHaveTextContent('Tasks');
    expect(headers[0]).toHaveClass('superui-data-table__cell--pinned');
    expect(headers[1].style.getPropertyValue('--superui-data-table-inset')).toBe('100px');
    expect(headers[2]).not.toHaveClass('superui-data-table__cell--pinned');
  });

  it('lets them scroll along when they would fill a small screen', () => {
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
    mockLayout(300);
    show({ columns: pinned, isSelectable: true });
    expect(screen.getAllByRole('columnheader')[1]).not.toHaveClass('superui-data-table__cell--pinned');
    vi.unstubAllGlobals();
  });
});

describe('DataTable — many rows', () => {
  const lots = Array.from({ length: 1000 }, (_, index) => ({ ...projects[index % 4], id: index, name: `Project ${index}` }));

  it('draws only some of them when it has a height, and says how many there are', async () => {
    mockLayout();
    const { container } = show({ data: lots, maxHeight: '400px' });
    expect(getNames().length).toBeLessThan(40);
    expect(screen.getByRole('table')).toHaveAttribute('aria-rowcount', '1001');
    expect(screen.getByRole('row', { name: /Project 3 / })).toHaveAttribute('aria-rowindex', '5');
    expect(container.querySelector('.superui-data-table__gap')).toHaveAttribute('aria-hidden', 'true');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('draws all of them without a height, or when you ask for it', () => {
    show({ data: lots.slice(0, 250) });
    expect(getNames()).toHaveLength(250);
  });

  it('draws 20 on a server', () => {
    const html = renderToString(<DataTable caption="Projects" columns={columns} data={lots} maxHeight="400px" isSearchable />);
    expect(html.match(/scope="row"/g)).toHaveLength(20);
  });
});

/* ─── Look and words ─────────────────────────────────────────────────────────── */

describe('DataTable — look and words', () => {
  const resolveStyle = createStyleResolver(['DataTable/DataTable.css']);

  it('is named by its caption, or by you', () => {
    const { unmount } = show();
    expect(screen.getByRole('table', { name: 'Projects' })).toBeInTheDocument();
    unmount();
    show({ caption: undefined, 'aria-label': 'Project log' });
    expect(screen.getByRole('table', { name: 'Project log' })).toBeInTheDocument();
  });

  it('has sizes and lines', () => {
    show({ size: 'large', lines: 'vertical' });
    const cell = screen.getByText('Rebrand');
    expect(resolveStyle(cell, 'padding-block')).toBe('var(--table-padding-y-large)');
    expect(resolveStyle(cell, 'border-block-end')).toBe('none');
    expect(resolveStyle(cell, 'border-inline-end')).toContain('var(--table-divider)');
  });

  it('gives a selected row its fill, also when rows are striped', () => {
    show({ isStriped: true, isSelectable: true, defaultSelectedIds: [2] });
    const row = screen.getByRole('row', { name: /Growth/ });
    expect(resolveStyle(row, 'background-color')).toBe('var(--table-row-selected)');
  });

  it('takes your words', () => {
    show({
      isSearchable: true,
      isSelectable: true,
      labels: { search: 'Zoeken', rows: (matching) => `${matching} rijen`, selectRow: (row) => `Kies ${row}` },
    });
    expect(screen.getByRole('searchbox', { name: 'Zoeken' })).toBeInTheDocument();
    expect(getCount()).toHaveTextContent('4 rijen');
    expect(screen.getByRole('checkbox', { name: 'Kies Rebrand' })).toBeInTheDocument();
  });

  it('works in StrictMode', () => {
    render(
      <React.StrictMode>
        <DataTable caption="Projects" columns={columns} data={projects} isSearchable isSelectable resizable />
      </React.StrictMode>
    );
    expect(getNames()).toHaveLength(4);
  });
});
