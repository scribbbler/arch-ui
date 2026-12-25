import { useId, useMemo } from 'react';
import { Button } from '../Button';
import { Checkbox } from '../Checkbox';
import { Datepicker } from '../Datepicker';
import { Input } from '../Input';
import { Select } from '../Select';
import { toDate, toDay, type TableCategory, type TableData, type TableFilter } from '../table-data';
import { getCategories } from '../table-data/tableData';
import type { DataTableColumn } from './DataTable';
import type { DataTableLabels } from './DataTable.labels';

/* Not part of the public API. */

/* ─── Words for a filter ─────────────────────────────────────────────────────── */

/** What a filter lets through, for its tag. Such as "6 to 10". */
export function describeFilter<Row>(
  filter: TableFilter,
  column: DataTableColumn<Row>,
  labels: DataTableLabels,
  locale?: string
): string {
  const describeRange = (from: string | undefined, to: string | undefined) => {
    if (from !== undefined && to !== undefined) return labels.between(from, to);
    return from !== undefined ? labels.atLeast(from) : labels.atMost(to ?? '');
  };
  switch (filter.type) {
    case 'text':
      return filter.contains;
    case 'number': {
      const write = (value?: number) => value?.toLocaleString(locale);
      return describeRange(write(filter.min), write(filter.max));
    }
    case 'date': {
      const write = (day?: string) => toDate(day)?.toLocaleDateString(locale, { dateStyle: 'medium' });
      return describeRange(write(filter.from), write(filter.to));
    }
    case 'boolean':
      return filter.is ? labels.yes : labels.no;
    case 'category':
      return filter.in
        .map((value) => column.options?.find((option) => option.value === value)?.label ?? value)
        .join(', ');
  }
}

/* ─── One filter ─────────────────────────────────────────────────────────────── */

interface FilterProps<Row> {
  column: DataTableColumn<Row>;
  filter: TableFilter | undefined;
  onChange: (filter: TableFilter | null) => void;
  labels: DataTableLabels;
  rows: Row[];
  locale?: string;
}

const toNumber = (text: string) => (text === '' || Number.isNaN(Number(text)) ? undefined : Number(text));

function CategoryFilter<Row>({ column, filter, onChange, rows, locale }: FilterProps<Row>) {
  const categories = useMemo<TableCategory[]>(() => getCategories(rows, column, locale), [rows, column, locale]);
  const chosen = filter?.type === 'category' ? filter.in : [];
  const toggle = (value: string) =>
    onChange({
      type: 'category',
      in: chosen.includes(value) ? chosen.filter((other) => other !== value) : [...chosen, value],
    });
  return (
    <div className="superui-data-table__options">
      {categories.map(({ value, label = value }) => (
        <Checkbox key={value} checked={chosen.includes(value)} onChange={() => toggle(value)}>
          {label}
        </Checkbox>
      ))}
    </div>
  );
}

function FilterFields<Row>(props: FilterProps<Row> & { titleId: string }) {
  const { column, filter, onChange, labels, titleId } = props;
  const { title } = column;
  switch (column.type) {
    case 'number': {
      const range = filter?.type === 'number' ? filter : undefined;
      const field = (end: 'min' | 'max', name: string, placeholder: string) => (
        <Input
          type="number"
          size="sm"
          aria-label={name}
          placeholder={placeholder}
          value={range?.[end] ?? ''}
          onChange={(event) =>
            onChange({ type: 'number', min: range?.min, max: range?.max, [end]: toNumber(event.target.value) })
          }
        />
      );
      return (
        <div className="superui-data-table__range">
          {field('min', labels.from(title), labels.least)}
          {field('max', labels.to(title), labels.most)}
        </div>
      );
    }
    case 'date': {
      const range = filter?.type === 'date' ? filter : undefined;
      const from = toDate(range?.from);
      const to = toDate(range?.to);
      const change = (end: 'from' | 'to', date: Date | null) =>
        onChange({ type: 'date', from: range?.from, to: range?.to, [end]: toDay(date) || undefined });
      return (
        <div className="superui-data-table__range">
          <Datepicker
            size="compact"
            aria-label={labels.from(title)}
            placeholder={labels.least}
            value={from}
            maxDate={to ?? undefined}
            onChange={(date) => change('from', date)}
          />
          <Datepicker
            size="compact"
            aria-label={labels.to(title)}
            placeholder={labels.most}
            value={to}
            minDate={from ?? undefined}
            onChange={(date) => change('to', date)}
          />
        </div>
      );
    }
    case 'boolean':
      return (
        <Select
          size="sm"
          aria-labelledby={titleId}
          value={filter?.type === 'boolean' ? String(filter.is) : ''}
          onChange={(event) =>
            onChange(event.target.value ? { type: 'boolean', is: event.target.value === 'true' } : null)
          }
        >
          <option value="">{labels.any}</option>
          <option value="true">{labels.yes}</option>
          <option value="false">{labels.no}</option>
        </Select>
      );
    case 'category':
      return <CategoryFilter {...props} />;
    default:
      return (
        <Input
          size="sm"
          aria-labelledby={titleId}
          value={filter?.type === 'text' ? filter.contains : ''}
          onChange={(event) => onChange({ type: 'text', contains: event.target.value })}
        />
      );
  }
}

function FilterGroup<Row>(props: FilterProps<Row>) {
  const titleId = useId();
  return (
    <div role="group" aria-labelledby={titleId} className="superui-data-table__filter">
      <span id={titleId} className="superui-data-table__filter-title">
        {props.column.title}
      </span>
      <FilterFields {...props} titleId={titleId} />
    </div>
  );
}

/* ─── Panel ──────────────────────────────────────────────────────────────────── */

interface DataTableFiltersProps<Row> {
  id: string;
  columns: DataTableColumn<Row>[];
  table: TableData<Row>;
  rows: Row[];
  labels: DataTableLabels;
  onClose: () => void;
}

/** One field for each column people can filter. The rows follow while they fill it in. */
export function DataTableFilters<Row>({ id, columns, table, rows, labels, onClose }: DataTableFiltersProps<Row>) {
  return (
    <div id={id} role="group" aria-label={labels.filters(0)} className="superui-data-table__filters">
      <div className="superui-data-table__filter-list">
        {columns.map((column) => (
          <FilterGroup
            key={column.key}
            column={column}
            filter={table.filters[column.key]}
            onChange={(filter) => table.setFilter(column.key, filter)}
            labels={labels}
            rows={rows}
            locale={table.locale}
          />
        ))}
      </div>
      <Button kind="secondary" size="compact" onClick={onClose}>
        {labels.closeFilters}
      </Button>
    </div>
  );
}
