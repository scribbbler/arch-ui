import React, { forwardRef, useId, useState } from 'react';
import { Button } from '../Button';
import { EmptyState } from '../EmptyState';
import { Skeleton } from '../Skeleton';
import { Table, Tbody, Td, Th, Thead, Tr } from '../Table';
import { useWords } from '../Locale/useWords';
import { DEFAULT_CHART_LABELS, type ChartLabels } from './Charts.labels';
import type { ChartUnit } from './describe';
import type { ChartNumberFormat } from './format';
import { Plot, type PlotProps } from './Plot';
import { PatternDefs, SlotKey, type Slot } from './Slot';
import type { ChartSize } from './usePlotSize';
import '../page-styles/pageStyles.css';
import './Charts.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type ChartView = 'chart' | 'table';

export interface ChartBaseProps
  extends Omit<React.HTMLAttributes<HTMLElement>, 'title' | 'children' | 'onChange' | 'color'> {
  /** REQUIRED. What the chart shows, such as "Classes booked". */
  title: string;
  /** REQUIRED. One sentence that says what people should notice, such as "Bookings doubled from March to June". */
  summary: string;
  /** Makes the title a heading of this level, from 2 to 6. Without it, the title is plain text. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** How tall the chart is. Defaults to 'medium'. Sideways bars grow with their rows instead. */
  size?: ChartSize;
  /** Shows that the numbers are on their way. A chart that is already there stays, but fades. */
  loading?: boolean;
  /** Shows that something went wrong. Pass `true`, or your own message. */
  error?: React.ReactNode;
  /** 'chart' or 'table'. Use with onViewChange to control it. */
  view?: ChartView;
  /** What to show first. Defaults to 'chart'. */
  defaultView?: ChartView;
  /** Called when someone presses "Show as table" or "Show as chart". */
  onViewChange?: (view: ChartView) => void;
  /**
   * Hides "Show as table", for a small chart in a card. Screen readers still get the table. Say the numbers
   * near the chart too, for people who can't read them from the picture.
   */
  hideTableButton?: boolean;
  /** How to write numbers, such as `{ style: 'currency', currency: 'EUR' }`, or a function. */
  format?: ChartNumberFormat;
  /** What is counted, such as "bookings", or a function that picks "booking" for 1. It follows the number in the details. */
  unit?: ChartUnit;
  /** A language tag such as 'de-DE', for numbers and dates. Defaults to the page's, then the reader's. */
  locale?: string;
  /** Replaces the words in the chart. */
  labels?: Partial<ChartLabels>;
}

export interface ChartTable {
  columns: string[];
  rows: string[][];
  /** The columns after the first that hold words, not numbers. */
  words?: number[];
}

export interface LegendItem {
  name: string;
  slot: Slot;
}

/** What only the frame uses. Everything else goes to the root element. */
type FrameProps = Omit<ChartBaseProps, 'labels' | 'format' | 'unit' | 'locale'> & {
  labels: ChartLabels;
  kind: string;
  isEmpty: boolean;
  table: ChartTable;
  legend?: LegendItem[];
  /** A line of text after the legend. */
  note?: string;
  slots: Slot[];
  plot: Omit<PlotProps, 'name' | 'size' | 'labels' | 'legend'>;
  /** A list beside the picture, for a pie. */
  aside?: React.ReactNode;
};

export const useChartWords = (labels?: Partial<ChartLabels>): ChartLabels => useWords('charts', DEFAULT_CHART_LABELS, labels);

/* ─── Component ──────────────────────────────────────────────────────────────── */

/** The parts every chart shares: title, summary, legend, table, and what to show without data. */
export const ChartFrame = forwardRef<HTMLElement, FrameProps>(function ChartFrame(
  {
    title,
    summary,
    headingLevel,
    size = 'medium',
    loading = false,
    error,
    view,
    defaultView = 'chart',
    onViewChange,
    hideTableButton = false,
    labels,
    kind,
    isEmpty,
    table,
    legend = [],
    note,
    slots,
    plot,
    aside,
    className,
    ...rest
  },
  ref
) {
  const titleId = useId();
  const summaryId = useId();
  const [ownView, setOwnView] = useState<ChartView>(defaultView);
  const shownView = view ?? ownView;

  const hasError = error !== undefined && error !== null && error !== false;
  const state = hasError ? 'error' : isEmpty ? (loading ? 'loading' : 'empty') : 'ready';
  const isTable = state === 'ready' && shownView === 'table';
  const TitleTag = headingLevel ? (`h${headingLevel}` as const) : 'div';

  function toggle() {
    const next = shownView === 'table' ? 'chart' : 'table';
    setOwnView(next);
    onViewChange?.(next);
  }

  const legendRow = (legend.length > 0 || note) && (
    <div className="superui-chart__legend">
      {legend.length > 0 && (
        <ul className="superui-chart__legend-list">
          {legend.map((item, i) => (
            <li key={i} className="superui-chart__legend-item">
              <SlotKey slot={item.slot} kind={plot.keyKind} id={plot.patternId} />
              <bdi>{item.name}</bdi>
            </li>
          ))}
        </ul>
      )}
      {note && <p className="superui-chart__note">{note}</p>}
    </div>
  );

  const cellClass = (column: number) => (table.words?.includes(column) ? undefined : 'superui-chart__number');

  return (
    <figure
      aria-labelledby={titleId}
      aria-describedby={summaryId}
      {...rest}
      ref={ref}
      aria-busy={loading || undefined}
      className={['superui-chart', `superui-chart--${kind}`, `superui-chart--${size}`, className].filter(Boolean).join(' ')}
    >
      <div className="superui-chart__header">
        <TitleTag id={titleId} className="superui-chart__title">
          {title}
        </TitleTag>
        <p id={summaryId} className="superui-chart__summary">
          {summary}
        </p>
        {state === 'ready' && !hideTableButton && (
          <Button kind="tertiary" size="xsmall" className="superui-chart__switch" onClick={toggle}>
            {isTable ? labels.showChart : labels.showTable}
          </Button>
        )}
      </div>

      <div className={`superui-chart__body${loading && state === 'ready' ? ' superui-chart__body--old' : ''}`}>
        {state === 'ready' && !isTable && (
          <>
            <PatternDefs slots={slots} id={plot.patternId} />
            <div className="superui-chart__stage">
              <Plot {...plot} name={title} size={size} labels={labels} legend={legendRow} />
              {aside}
            </div>
          </>
        )}
        {state === 'ready' && !isTable && hideTableButton && (
          /* A plain table: the other one gets focus when it scrolls, and nobody would see that. */
          <div className="superui-chart__hidden">
            <table>
              <caption>{title}</caption>
              <thead>
                <tr>
                  {table.columns.map((column, i) => (
                    <th key={i} scope="col">{column}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map(([head, ...cells], row) => (
                  <tr key={row}>
                    <th scope="row">{head}</th>
                    {cells.map((cell, i) => (
                      <td key={i}><bdi>{cell}</bdi></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {isTable && (
          <div className="superui-chart__table">
            <Table caption={title} size="small">
              <Thead>
                <Tr>
                  {table.columns.map((column, i) => (
                    <Th key={i} scope="col" className={i ? cellClass(i) : undefined}>
                      {column}
                    </Th>
                  ))}
                </Tr>
              </Thead>
              <Tbody>
                {table.rows.map(([head, ...cells], row) => (
                  <Tr key={row}>
                    <Th scope="row" className="superui-chart__row-name">
                      {head}
                    </Th>
                    {cells.map((cell, i) => (
                      <Td key={i} className={cellClass(i + 1)}>
                        <bdi>{cell}</bdi>
                      </Td>
                    ))}
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </div>
        )}
        {state === 'loading' && (
          <div className="superui-chart__state">
            <Skeleton variant="rectangular" width="100%" height="100%" />
          </div>
        )}
        {state === 'empty' && (
          <div className="superui-chart__state superui-chart__state--empty">
            <EmptyState size="small" level={headingLevel ? (Math.min(headingLevel + 1, 6) as 3 | 4 | 5 | 6) : 3} title={labels.empty} />
          </div>
        )}
        {state === 'error' && (
          <div className="superui-chart__state superui-chart__state--message">{error === true ? labels.error : error}</div>
        )}
      </div>
      <span className="superui-chart__hidden" role="status">
        {loading ? labels.loading : state === 'error' && error === true ? labels.error : ''}
      </span>
    </figure>
  );
});
