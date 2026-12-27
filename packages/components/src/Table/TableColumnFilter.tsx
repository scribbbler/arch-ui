import React, { forwardRef, useId, useRef, useState } from 'react';
import { FilterListIcon } from '@superuikit/icons/FilterListIcon';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { Button } from '../Button';
import { Checkbox } from '../Checkbox';
import { Input } from '../Input';
import { Popover } from '../Popover';
import type { TableCategory } from '../table-data';
import { simplify } from '../table-data/tableData';
import { useWords } from '../Locale/useWords';
import { DEFAULT_TABLE_COLUMN_FILTER_LABELS, type TableColumnFilterLabels } from './TableColumnFilter.labels';
import './TableColumnFilter.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface TableColumnFilterProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'style' | 'type' | 'value' | 'defaultValue' | 'onChange' | 'children'> {
  /** REQUIRED. The name of the column, such as "Team". */
  column: string;
  /** REQUIRED. What people can choose from: words, or a value with a label. */
  options: readonly (string | TableCategory)[];
  /** The chosen values. None means that every row shows. Use it with onChange. */
  value?: readonly string[];
  /** What is chosen at first, if you don't set `value`. */
  defaultValue?: readonly string[];
  /** Called with all chosen values, each time people change one. */
  onChange?: (value: string[]) => void;
  /** Shows a field to find a choice. Defaults to true for more than 8. */
  isSearchable?: boolean;
  /** Replaces the built-in words. */
  labels?: Partial<TableColumnFilterLabels>;
}

/** A list this long is quicker to search than to read. */
const LONG_LIST = 8;

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * TableColumnFilter — a button for the header of a column. It opens a list where people pick
 * which rows to see. The rows follow at once, but filtering them is up to you or useTableData.
 *
 * @example
 * <Th scope="col" action={<TableColumnFilter column="Team" options={['Design', 'Sales']} value={teams} onChange={setTeams} />}>
 *   Team
 * </Th>
 */
export const TableColumnFilter = forwardRef<HTMLButtonElement, TableColumnFilterProps>(function TableColumnFilter(
  { column, options, value, defaultValue = [], onChange, isSearchable = options.length > LONG_LIST, labels: ownLabels, className, onClick, ...rest },
  ref
) {
  const labels = useWords('tableColumnFilter', DEFAULT_TABLE_COLUMN_FILTER_LABELS, ownLabels);
  const titleId = useId();
  const doneRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [ownValue, setOwnValue] = useState<readonly string[]>(defaultValue);
  const chosen = value ?? ownValue;

  const choices = options.map((option): Required<TableCategory> =>
    typeof option === 'string' ? { value: option, label: option } : { value: option.value, label: option.label ?? option.value }
  );
  const wanted = simplify(search.trim());
  const found = isSearchable && wanted ? choices.filter(({ label }) => simplify(label).includes(wanted)) : choices;

  const change = (next: string[]) => {
    setOwnValue(next);
    onChange?.(next);
  };
  const toggle = (choice: string) => change(chosen.includes(choice) ? chosen.filter((other) => other !== choice) : [...chosen, choice]);
  const clear = () => {
    change([]);
    /* This button goes away, so focus moves to the one beside it. */
    doneRef.current?.focus();
  };
  const close = () => {
    setIsOpen(false);
    setSearch('');
  };

  const list = (
    <div className="superui-table-filter__panel">
      <div id={titleId} className="superui-table-filter__title">
        {labels.title(column)}
      </div>
      {isSearchable && (
        <Input
          size="small"
          type="search"
          leftElement={<SearchIcon />}
          clearable
          aria-label={labels.search}
          placeholder={labels.search}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      )}
      <div>
        <div role="group" aria-labelledby={titleId} className={`superui-table-filter__list${choices.length > LONG_LIST ? ' superui-table-filter__list--long' : ''}`}>
          {found.map((choice) => (
            <Checkbox key={choice.value} checked={chosen.includes(choice.value)} onChange={() => toggle(choice.value)}>
              {choice.label}
            </Checkbox>
          ))}
        </div>
        <div role="status" className="superui-table-filter__status">
          {found.length ? '' : labels.noMatch}
        </div>
      </div>
      <div className="superui-table-filter__actions">
        {chosen.length > 0 && (
          <Button kind="tertiary" size="small" onClick={clear}>
            {labels.clear}
          </Button>
        )}
        <Button ref={doneRef} size="small" className="superui-table-filter__done" onClick={close}>
          {labels.done}
        </Button>
      </div>
    </div>
  );

  return (
    <Popover isOpen={isOpen} onClose={close} align="end" aria-labelledby={titleId} content={list}>
      <Button
        {...rest}
        ref={ref}
        type="button"
        kind={chosen.length ? 'secondary' : 'tertiary'}
        size="xsmall"
        shape={chosen.length ? 'default' : 'square'}
        aria-label={labels.button(column, chosen.length)}
        startEnhancer={chosen.length ? <FilterListIcon /> : undefined}
        className={['superui-table-filter', className].filter(Boolean).join(' ')}
        onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
          onClick?.(event);
          if (!event.defaultPrevented) setIsOpen((now) => !now);
        }}
      >
        {/* The number shows that a filter is on, also without color. */}
        {chosen.length || <FilterListIcon />}
      </Button>
    </Popover>
  );
});
