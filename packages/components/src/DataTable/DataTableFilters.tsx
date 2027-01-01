import { useId, useMemo, useState } from 'react';
import { Button } from '../Button';
import { Checkbox } from '../Checkbox';
import { Datepicker } from '../Datepicker';
import { Input } from '../Input';
import { formatTime, parseTime } from '../date-utils/dates';
import { Select } from '../Select';
import {
  toDate,
  toDay,
  type TableCategory,
  type TableData,
  type TableDateFilter,
  type TableDatePart,
  type TableFilter,
} from '../table-data';
import { getCategories } from '../table-data/tableData';
import { Timepicker } from '../Timepicker';
import type { DataTableColumn } from './DataTable';
import type { DataTableLabels } from './DataTable.labels';
import { getNumberBars, getPartChoices, getYears } from './filterParts';
import { NumberBars } from './NumberBars';

/* Not part of the public API. */

/* ─── Words for a filter ─────────────────────────────────────────────────────── */

/** What a filter lets through, for its tag. Such as "6 to 10". */
export function describeFilter<Row>(
  filter: TableFilter,
  column: DataTableColumn<Row>,
  labels: DataTableLabels,
  locale?: string
): string {
  const words = describeMatch(filter, column, labels, locale);
  return filter.type !== 'boolean' && filter.isExcept ? labels.except(words) : words;
}

const writeDay = (day: string | undefined, locale?: string) =>
  toDate(day)?.toLocaleDateString(locale, { dateStyle: 'medium' });

/** A time of a normal day, in the way the reader writes it. */
const writeTime = (time: string | undefined, locale?: string) =>
  time && new Date(`2026-01-01T${time}`).toLocaleTimeString(locale, { timeStyle: 'short' });

function describeMatch<Row>(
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
      const { from, to, part, in: chosen = [], timeFrom, timeTo } = filter;
      const parts = part ? getPartChoices(part, chosen, labels, locale).filter(({ value }) => chosen.includes(value)) : [];
      return [
        (from || to) && describeRange(writeDay(from, locale), writeDay(to, locale)),
        parts.map(({ label }) => label).join(', '),
        (timeFrom || timeTo) && describeRange(writeTime(timeFrom, locale) || undefined, writeTime(timeTo, locale) || undefined),
      ]
        .filter(Boolean)
        .join(', ');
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
  isServerDriven: boolean;
  locale?: string;
}

const toNumber = (text: string) => (text === '' || Number.isNaN(Number(text)) ? undefined : Number(text));

/** Up to eight choices always show. A longer list scrolls, with a shadow where there is more. */
const MOST_CHOICES = 8;
const optionsClass = (count: number) => `superui-data-table__options${count > MOST_CHOICES ? ' superui-data-table__options--long' : ''}`;

function CategoryFilter<Row>({ column, filter, onChange, rows, locale }: FilterProps<Row>) {
  const categories = useMemo<TableCategory[]>(() => getCategories(rows, column, locale), [rows, column, locale]);
  const chosen = filter?.type === 'category' ? filter.in : [];
  const toggle = (value: string) =>
    onChange({
      type: 'category',
      in: chosen.includes(value) ? chosen.filter((other) => other !== value) : [...chosen, value],
    });
  return (
    <div className={optionsClass(categories.length)}>
      {categories.map(({ value, label = value }) => (
        <Checkbox key={value} checked={chosen.includes(value)} onChange={() => toggle(value)}>
          {label}
        </Checkbox>
      ))}
    </div>
  );
}

/* ─── Dates ──────────────────────────────────────────────────────────────────── */

type DateMode = 'days' | TableDatePart | 'time';

const MODE_LABELS = {
  days: 'days',
  weekday: 'weekday',
  month: 'month',
  quarter: 'quarters',
  half: 'halves',
  year: 'year',
  time: 'time',
} as const satisfies Record<DateMode, keyof DataTableLabels>;

const getDateMode = (filter?: TableDateFilter): DateMode | undefined => {
  if (!filter) return undefined;
  if (filter.part) return filter.part;
  return filter.timeFrom || filter.timeTo ? 'time' : 'days';
};

type DateFieldsProps<Row> = Omit<FilterProps<Row>, 'filter'> & { filter?: TableDateFilter };

function DayFields<Row>({ column, filter, onChange, labels, locale }: DateFieldsProps<Row>) {
  const from = toDate(filter?.from);
  const to = toDate(filter?.to);
  const change = (end: 'from' | 'to', date: Date | null) =>
    onChange({ type: 'date', from: filter?.from, to: filter?.to, [end]: toDay(date) || undefined });
  return (
    <div className="superui-data-table__range">
      <Datepicker
        size="small"
        locale={locale}
        aria-label={labels.from(column.title)}
        placeholder={labels.least}
        value={from}
        maxDate={to ?? undefined}
        onChange={(date) => change('from', date)}
      />
      <Datepicker
        size="small"
        locale={locale}
        aria-label={labels.to(column.title)}
        placeholder={labels.most}
        value={to}
        minDate={from ?? undefined}
        onChange={(date) => change('to', date)}
      />
    </div>
  );
}

/** The picker writes a time as people read it, and a filter always as '21:30'. */
const toPlainTime = (time: string | null) => {
  const minutes = time ? parseTime(time) : null;
  return minutes === null ? undefined : formatTime(minutes, '24');
};

function TimeFields<Row>({ column, filter, onChange, labels, locale }: DateFieldsProps<Row>) {
  const format = new Intl.DateTimeFormat(locale, { hour: 'numeric' }).resolvedOptions().hour12 ? '12' : '24';
  const write = (time?: string) => (time ? formatTime(parseTime(time) ?? 0, format) : null);
  const field = (end: 'timeFrom' | 'timeTo', name: string, placeholder: string) => (
    <Timepicker
      size="small"
      format={format}
      allowTyping
      clearable
      aria-label={name}
      placeholder={placeholder}
      value={write(filter?.[end])}
      onChange={(time) =>
        onChange({ type: 'date', timeFrom: filter?.timeFrom, timeTo: filter?.timeTo, [end]: toPlainTime(time) })
      }
    />
  );
  return (
    <div className="superui-data-table__range">
      {field('timeFrom', labels.from(column.title), labels.least)}
      {field('timeTo', labels.to(column.title), labels.most)}
    </div>
  );
}

function PartFields<Row>({ part, column, filter, onChange, labels, rows, locale }: DateFieldsProps<Row> & { part: TableDatePart }) {
  const chosen = filter?.part === part ? (filter.in ?? []) : [];
  const choices = getPartChoices(part, part === 'year' ? getYears(rows, column, chosen) : [], labels, locale);
  const toggle = (value: number) =>
    onChange({
      type: 'date',
      part,
      in: chosen.includes(value) ? chosen.filter((other) => other !== value) : [...chosen, value],
    });
  return (
    <div className={optionsClass(choices.length)}>
      {choices.map(({ value, label }) => (
        <Checkbox key={value} checked={chosen.includes(value)} onChange={() => toggle(value)}>
          {label}
        </Checkbox>
      ))}
    </div>
  );
}

function DateFilter<Row>(props: FilterProps<Row>) {
  const { column, onChange, labels } = props;
  const filter = props.filter?.type === 'date' ? props.filter : undefined;
  /* With nothing filled in there is no filter, so the way people chose is kept here. */
  const [ownMode, setMode] = useState<DateMode>(getDateMode(filter) ?? 'days');
  const mode = getDateMode(filter) ?? ownMode;
  const given = column.dateFilters ?? [];
  const modes: DateMode[] = given.includes(mode as TableDatePart) || mode === 'days' ? ['days', ...given] : ['days', ...given, mode];
  const fieldProps = { ...props, filter };

  return (
    <>
      {modes.length > 1 && (
        <Select
          size="small"
          aria-label={labels.filterBy(column.title)}
          value={mode}
          onChange={(event) => {
            setMode(event.target.value as DateMode);
            onChange(null);
          }}
        >
          {modes.map((name) => (
            <option key={name} value={name}>
              {labels[MODE_LABELS[name]]}
            </option>
          ))}
        </Select>
      )}
      {mode === 'days' && <DayFields {...fieldProps} />}
      {mode === 'time' && <TimeFields {...fieldProps} />}
      {mode !== 'days' && mode !== 'time' && <PartFields {...fieldProps} part={mode} />}
    </>
  );
}

/* ─── Numbers ────────────────────────────────────────────────────────────────── */

function NumberFilter<Row>({ column, filter, onChange, labels, rows, isServerDriven, locale }: FilterProps<Row>) {
  const range = filter?.type === 'number' ? filter : undefined;
  const { filterBars } = column;
  const bars = useMemo(() => {
    if (Array.isArray(filterBars)) return filterBars;
    /* A server sends one page, and its bars would tell another story. */
    return filterBars && !isServerDriven ? getNumberBars(rows, column) : [];
  }, [filterBars, isServerDriven, rows, column]);
  const field = (end: 'min' | 'max', name: string, placeholder: string) => (
    <Input
      type="number"
      size="small"
      aria-label={name}
      placeholder={placeholder}
      value={range?.[end] ?? ''}
      onChange={(event) =>
        onChange({ type: 'number', min: range?.min, max: range?.max, [end]: toNumber(event.target.value) })
      }
    />
  );
  return (
    <>
      {bars.length > 0 && (
        <NumberBars bars={bars} min={range?.min} max={range?.max} isExcept={range?.isExcept} labels={labels} locale={locale} />
      )}
      <div className="superui-data-table__range">
        {field('min', labels.from(column.title), labels.least)}
        {field('max', labels.to(column.title), labels.most)}
      </div>
    </>
  );
}

/* ─── The right fields for a column ──────────────────────────────────────────── */

function FilterFields<Row>(props: FilterProps<Row> & { titleId: string }) {
  const { column, filter, onChange, labels, titleId } = props;
  switch (column.type) {
    case 'number':
      return <NumberFilter {...props} />;
    case 'date':
      return <DateFilter {...props} />;
    case 'boolean':
      return (
        <Select
          size="small"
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
          size="small"
          aria-labelledby={titleId}
          value={filter?.type === 'text' ? filter.contains : ''}
          onChange={(event) => onChange({ type: 'text', contains: event.target.value })}
        />
      );
  }
}

function FilterGroup<Row>({ onChange, ...props }: FilterProps<Row>) {
  const { column, filter, labels } = props;
  const titleId = useId();
  /* The box can be checked before anything is filled in. Then there is no filter yet. */
  const [ownExcept, setExcept] = useState(false);
  const canExcept = column.canFilterExcept && column.type !== 'boolean';
  const isExcept = filter && filter.type !== 'boolean' ? Boolean(filter.isExcept) : ownExcept;
  /* Fields only fill in their own part, so this one is added here. */
  const change = (next: TableFilter | null, except = isExcept) =>
    onChange(next && next.type !== 'boolean' && except ? { ...next, isExcept: true } : next);

  return (
    <div role="group" aria-labelledby={titleId} className="superui-data-table__filter">
      <span id={titleId} className="superui-data-table__filter-title">
        {column.title}
      </span>
      <FilterFields {...props} onChange={change} titleId={titleId} />
      {canExcept && (
        <Checkbox
          className="superui-data-table__except"
          checked={isExcept}
          onChange={() => {
            setExcept(!isExcept);
            if (!filter || filter.type === 'boolean') return;
            change({ ...filter, isExcept: undefined }, !isExcept);
          }}
        >
          {labels.exceptThese}
        </Checkbox>
      )}
    </div>
  );
}

/* ─── Panel ──────────────────────────────────────────────────────────────────── */

interface DataTableFiltersProps<Row> {
  id: string;
  columns: DataTableColumn<Row>[];
  table: TableData<Row>;
  rows: Row[];
  isServerDriven: boolean;
  labels: DataTableLabels;
  onClose: () => void;
}

/** One field for each column people can filter. The rows follow while they fill it in. */
export function DataTableFilters<Row>({ id, columns, table, rows, isServerDriven, labels, onClose }: DataTableFiltersProps<Row>) {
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
            isServerDriven={isServerDriven}
            locale={table.locale}
          />
        ))}
      </div>
      <Button kind="secondary" size="small" onClick={onClose}>
        {labels.closeFilters}
      </Button>
    </div>
  );
}
