import React, { useRef } from 'react';
import { MIN_COLUMN_WIDTH } from './useColumnWidths';

/* Not part of the public API. */

const STEP = 16;
const BIG_STEP = 64;
const MAX_WIDTH = 1200;

interface ColumnEdgeProps {
  /** Such as "Width of Name". */
  label: string;
  width: number;
  onChange: (width: number) => void;
}

/** The edge of a column. People drag it, or move it with the arrow keys. */
export function ColumnEdge({ label, width, onChange }: ColumnEdgeProps) {
  const drag = useRef<{ x: number; width: number; direction: 1 | -1 } | null>(null);
  const change = (next: number) => onChange(Math.round(Math.min(MAX_WIDTH, Math.max(MIN_COLUMN_WIDTH, next))));
  const getDirection = (element: Element) => (getComputedStyle(element).direction === 'rtl' ? -1 : 1);

  const handlePointerDown = (event: React.PointerEvent<HTMLSpanElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    drag.current = { x: event.clientX, width, direction: getDirection(event.currentTarget) };
  };
  const handlePointerMove = (event: React.PointerEvent<HTMLSpanElement>) => {
    const start = drag.current;
    if (start) change(start.width + (event.clientX - start.x) * start.direction);
  };
  const stop = () => {
    drag.current = null;
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLSpanElement>) => {
    if (event.key === 'Escape' && drag.current) {
      change(drag.current.width);
      return stop();
    }
    const step = (event.shiftKey ? BIG_STEP : STEP) * getDirection(event.currentTarget);
    const next = { ArrowRight: width + step, ArrowLeft: width - step, Home: MIN_COLUMN_WIDTH }[event.key];
    if (next === undefined) return undefined;
    event.preventDefault();
    return change(next);
  };

  return (
    <span
      role="separator"
      tabIndex={0}
      className="superui-data-table__edge"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={Math.round(width)}
      aria-valuemin={MIN_COLUMN_WIDTH}
      aria-valuemax={MAX_WIDTH}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={stop}
      onLostPointerCapture={stop}
      onKeyDown={handleKeyDown}
    />
  );
}
