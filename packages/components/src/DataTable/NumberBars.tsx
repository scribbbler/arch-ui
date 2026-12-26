import type React from 'react';
import type { DataTableNumberBar } from './DataTable';
import type { DataTableLabels } from './DataTable.labels';

/* Not part of the public API. */

interface NumberBarsProps {
  bars: DataTableNumberBar[];
  min?: number;
  max?: number;
  isExcept?: boolean;
  labels: DataTableLabels;
  locale?: string;
}

/** A small picture of how many rows have each number. The bars in the chosen range are filled. */
export function NumberBars({ bars, min = -Infinity, max = Infinity, isExcept = false, labels, locale }: NumberBarsProps) {
  const write = (value: number) => value.toLocaleString(locale, { maximumFractionDigits: 1 });
  const tallest = bars.reduce((a, b) => (b.count > a.count ? b : a));
  const low = write(bars[0].min);
  const high = write(bars[bars.length - 1].max);
  const most = tallest.min === tallest.max ? write(tallest.min) : labels.between(write(tallest.min), write(tallest.max));
  return (
    <div role="img" aria-label={labels.bars(low, high, most)} className="superui-data-table__picture">
      <div className="superui-data-table__bars">
        {bars.map((bar) => {
          const isIn = bar.max >= min && bar.min <= max;
          return (
            <span
              key={bar.min}
              className={`superui-data-table__number-bar${isIn === isExcept ? ' superui-data-table__number-bar--out' : ''}`}
              style={{ '--superui-data-table-share': bar.count / (tallest.count || 1) } as React.CSSProperties}
            />
          );
        })}
      </div>
      <div className="superui-data-table__ends">
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </div>
  );
}
