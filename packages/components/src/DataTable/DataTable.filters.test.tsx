import React from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { createStyleResolver } from '../test-utils/cascade';
import { getNumberBars, getPartChoices } from './filterParts';
import { DEFAULT_LABELS } from './DataTable.labels';
import { DataTable, type DataTableColumn, type DataTableProps } from './index';

const rows = [
  { id: 1, name: 'Billing', team: 'Design', tasks: 4, due: '2026-03-02T08:30' },
  { id: 2, name: 'Growth', team: 'Sales', tasks: 10, due: '2025-08-05T21:00' },
  { id: 3, name: 'Rebrand', team: null, tasks: null, due: '2026-04-01T14:00' },
];

const columns: DataTableColumn<(typeof rows)[number]>[] = [
  { key: 'name', title: 'Project', type: 'text', isRowHeader: true },
  { key: 'team', title: 'Team', type: 'category', isFilterable: true, canFilterExcept: true },
  { key: 'tasks', title: 'Tasks', type: 'number', isFilterable: true, filterBars: true },
  {
    key: 'due',
    title: 'Due',
    type: 'date',
    isFilterable: true,
    canFilterExcept: true,
    dateFilters: ['weekday', 'month', 'quarter', 'half', 'year', 'time'],
  },
];

const show = async (props: Partial<DataTableProps> = {}) => {
  const view = render(<DataTable caption="Projects" locale="en-US" columns={columns} data={rows} {...props} />);
  if (!props.renderRowActions) await userEvent.click(screen.getByRole('button', { name: /^Filters/ }));
  return view;
};
const group = (name: string) => within(screen.getByRole('group', { name }));
const names = () => screen.queryAllByRole('rowheader').map((cell) => cell.textContent);

describe('DataTable "all except"', () => {
  it('turns a filter around, whichever comes first', async () => {
    const onFiltersChange = vi.fn();
    await show({ onFiltersChange });
    const team = group('Team');
    await userEvent.click(team.getByRole('checkbox', { name: 'All except these' }));
    expect(onFiltersChange).not.toHaveBeenCalled();
    expect(team.getByRole('checkbox', { name: 'All except these' })).toBeChecked();
    await userEvent.click(team.getByRole('checkbox', { name: 'Design' }));
    expect(onFiltersChange).toHaveBeenLastCalledWith({ team: { type: 'category', in: ['Design'], isExcept: true } });
    expect(names()).toEqual(['Growth', 'Rebrand']);
    expect(screen.getByText('Team: all except Design')).toBeInTheDocument();
    await userEvent.click(team.getByRole('checkbox', { name: 'All except these' }));
    expect(names()).toEqual(['Billing']);
    expect(screen.getByText('Team: Design')).toBeInTheDocument();
  });

  it('is only there when you ask for it', async () => {
    await show();
    expect(group('Tasks').queryByRole('checkbox')).toBeNull();
  });
});

describe('DataTable dates', () => {
  it('filters by a part of the date', async () => {
    const onFiltersChange = vi.fn();
    await show({ onFiltersChange });
    const due = group('Due');
    const by = due.getByRole('combobox', { name: 'Filter Due by' });
    await userEvent.selectOptions(by, 'Weekday');
    expect(due.getAllByRole('checkbox').map((box) => box.closest('label')?.textContent)).toEqual([
      'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'All except these',
    ]);
    /* A week shows whole. A longer list scrolls. */
    const list = () => due.getAllByRole('checkbox')[0].closest('.superui-data-table__options');
    expect(list()).not.toHaveClass('superui-data-table__options--long');
    await userEvent.selectOptions(by, 'Month');
    expect(list()).toHaveClass('superui-data-table__options--long');
    await userEvent.selectOptions(by, 'Weekday');
    await userEvent.click(due.getByRole('checkbox', { name: 'Tuesday' }));
    await userEvent.click(due.getByRole('checkbox', { name: 'Monday' }));
    expect(names()).toEqual(['Billing', 'Growth']);
    expect(screen.getByText('Due: Monday, Tuesday')).toBeInTheDocument();
    expect(onFiltersChange).toHaveBeenLastCalledWith({ due: { type: 'date', part: 'weekday', in: [2, 1] } });

    await userEvent.selectOptions(by, 'Year');
    expect(names()).toHaveLength(3);
    await userEvent.click(due.getByRole('checkbox', { name: '2025' }));
    expect(names()).toEqual(['Growth']);
  });

  it('filters by the time of day, and writes it as people do', async () => {
    await show({ defaultFilters: { due: { type: 'date', timeFrom: '09:00', timeTo: '21:30' } } });
    expect(screen.getByText(/^Due: 9:00\sAM to 9:30\sPM$/)).toBeInTheDocument();
    expect(names()).toEqual(['Growth', 'Rebrand']);
    expect(group('Due').getByLabelText('Due from')).toHaveValue('09:00 AM');
    await userEvent.clear(group('Due').getByLabelText('Due from'));
    await userEvent.type(group('Due').getByLabelText('Due from'), '8 pm{Tab}');
    expect(names()).toEqual(['Growth']);
  });

  it('writes half years and quarters', async () => {
    await show({ defaultFilters: { due: { type: 'date', part: 'half', in: [2] } } });
    expect(screen.getByText('Due: Second half')).toBeInTheDocument();
    expect(getPartChoices('quarter', [], DEFAULT_LABELS).map(({ label }) => label)).toEqual([
      'Quarter 1', 'Quarter 2', 'Quarter 3', 'Quarter 4',
    ]);
    expect(getPartChoices('weekday', [], DEFAULT_LABELS, 'de')[0]).toEqual({ value: 1, label: 'Montag' });
  });

  it('keeps days only, unless you ask for more', async () => {
    await show({ columns: [{ ...columns[3], dateFilters: undefined }] });
    expect(screen.queryByRole('combobox', { name: 'Filter Due by' })).toBeNull();
  });
});

describe('DataTable number bars', () => {
  const bar = (value: number[]) => getNumberBars(value.map((tasks) => ({ tasks })), { key: 'tasks', title: 'Tasks', type: 'number' });

  it('counts whole numbers in whole steps', () => {
    expect(bar([1, 1, 2, 4])).toEqual([
      { min: 1, max: 1, count: 2 }, { min: 2, max: 2, count: 1 }, { min: 3, max: 3, count: 0 }, { min: 4, max: 4, count: 1 },
    ]);
    const wide = bar([0, 5, 100]);
    expect(wide.reduce((sum, { count }) => sum + count, 0)).toBe(3);
    expect(wide.at(-1)).toMatchObject({ max: 100, count: 1 });
  });

  it('puts the highest of the parts in the last bar, and draws nothing for one number', () => {
    expect(bar([0, 0.5, 1.2]).at(-1)?.count).toBe(1);
    expect(bar([3, 3])).toEqual([]);
    expect(bar([])).toEqual([]);
  });

  it('says what the bars show, and fills the ones in the range', async () => {
    await show({ defaultFilters: { tasks: { type: 'number', min: 9 } } });
    const picture = screen.getByRole('img', { name: 'From 4 to 10. Most are 4.' });
    expect(picture.querySelectorAll('.superui-data-table__number-bar:not(.superui-data-table__number-bar--out)')).toHaveLength(2);
  });

  it('takes bars from a server, and never makes them from one page', async () => {
    const { rerender } = await show({ isServerDriven: true, totalRows: 90 });
    expect(screen.queryByRole('img')).toBeNull();
    const own = columns.map((column) => (column.key === 'tasks' ? { ...column, filterBars: [{ min: 0, max: 5, count: 80 }, { min: 6, max: 10, count: 10 }] } : column));
    rerender(<DataTable caption="Projects" locale="en-US" columns={own} data={rows} isServerDriven totalRows={90} />);
    expect(screen.getByRole('img', { name: 'From 0 to 10. Most are 0 to 5.' })).toBeInTheDocument();
  });
});

describe('DataTable row actions on hover', () => {
  const resolve = createStyleResolver(['DataTable/DataTable.css']);

  it('hides them only when asked, and never from the keyboard', async () => {
    const { container, rerender } = await show({ renderRowActions: () => <button type="button">Open</button>, showRowActions: 'hover' });
    expect(container.firstChild).toHaveClass('superui-data-table--quiet-actions');
    const button = screen.getAllByRole('button', { name: 'Open' })[0];
    button.focus();
    expect(button).toHaveFocus();
    expect(resolve(button.parentElement as Element, 'display')).toBe('flex');
    rerender(<DataTable caption="Projects" columns={columns} data={rows} renderRowActions={() => null} />);
    expect(container.firstChild).not.toHaveClass('superui-data-table--quiet-actions');
  });
});

it('has no accessibility problems with every new filter', async () => {
  const { container } = await show({ defaultFilters: { due: { type: 'date', part: 'month', in: [3], isExcept: true } } });
  expect(await axe(container)).toHaveNoViolations();
});

it('writes the days in the language of the table', async () => {
  await show({ locale: 'de', columns: [{ ...columns[3], dateFilters: undefined }], defaultFilters: { due: { type: 'date', from: '2026-03-14' } } });
  expect(screen.getByDisplayValue('14.03.2026')).toBeInTheDocument();
});
