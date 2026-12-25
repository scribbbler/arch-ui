import { useMemo, useSyncExternalStore } from 'react';
import { toWall, type DateDetail, type DateUnit } from './dates';
import type { Ticks } from './scales';

/** How to write numbers: options for Intl.NumberFormat, or your own function. */
export type ChartNumberFormat = Intl.NumberFormatOptions | ((value: number) => string);

const subscribe = () => () => undefined;

/** The language of the page, or of the reader if the page does not say. */
function readLocale(): string {
  const page = document.documentElement.lang;
  try {
    if (page && Intl.NumberFormat.supportedLocalesOf(page).length) return page;
  } catch {
    /* Not a language. */
  }
  return navigator.language || 'en-US';
}

/** A server knows neither the reader's language nor their time zone, so the first draw uses these. */
const useReader = (read: () => string, onServer: string) => useSyncExternalStore(subscribe, read, () => onServer);

export const useTimeZone = (wanted?: string): string => {
  const own = useReader(() => new Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC', 'UTC');
  return wanted ?? own;
};

export interface NumberWriter {
  locale: string;
  /** In full, for details, the table and screen readers. */
  value: (value: number | null) => string | null;
  /** Short, for an axis. All in one style. */
  axis: (ticks: Ticks) => string[];
  /** Short, for a label beside a bar. */
  short: (value: number) => string;
  share: (value: number) => string;
}

export function useNumbers(format: ChartNumberFormat | undefined, locale: string | undefined): NumberWriter {
  const own = useReader(readLocale, 'en-US');
  const language = locale ?? own;
  /* Options are often written in place, so compare what they say. */
  const key = typeof format === 'function' ? format : JSON.stringify(format ?? {});
  return useMemo(() => createNumbers(typeof key === 'string' ? JSON.parse(key) : key, language), [key, language]);
}

const HUGE = 1e15;
const TINY = 1e-6;

export function createNumbers(format: ChartNumberFormat, locale: string): NumberWriter {
  const cache = new Map<string, Intl.NumberFormat>();
  const write = (value: number, options: Intl.NumberFormatOptions) => {
    const key = JSON.stringify(options);
    let writer = cache.get(key);
    if (!writer) cache.set(key, (writer = new Intl.NumberFormat(locale, options)));
    /* Adding zero turns minus zero into zero. */
    return writer.format(value + 0);
  };
  const share = (value: number) =>
    write(value, { style: 'percent', maximumFractionDigits: value > 0 && value < 0.01 ? 1 : 0 });

  if (typeof format === 'function') {
    return {
      locale,
      share,
      value: (value) => (value === null ? null : format(value)),
      axis: ({ values }) => values.map(format),
      short: format,
    };
  }

  const setsDigits = Object.keys(format).some((name) => /Digits$|^notation$/.test(name));
  const full = (value: number) => {
    const size = Math.abs(value);
    if (setsDigits) return write(value, format);
    if (size >= HUGE || (size > 0 && size < TINY)) return write(value, { ...format, notation: 'scientific', maximumFractionDigits: 2 });
    if (size > 0 && size < 1) return write(value, { ...format, maximumSignificantDigits: 3 });
    if (format.style === 'currency') return write(value, Number.isInteger(value) ? { ...format, maximumFractionDigits: 0 } : format);
    return write(value, { ...format, maximumFractionDigits: 2 });
  };

  return {
    locale,
    share,
    value: (value) => (value === null ? null : full(value)),
    axis: ({ values, step, min, max }) => {
      const size = Math.max(Math.abs(min), Math.abs(max));
      const steps = format.style === 'percent' ? step * 100 : step;
      const digits = Math.min(20, Math.max(0, -Math.floor(Math.log10(steps) + 1e-9)));
      const inFull = values.map((value) =>
        /* 0.0000000 is hard to read as zero. */
        write(value, value === 0 && digits > 3 ? { ...format, maximumFractionDigits: 0 } : { ...format, minimumFractionDigits: digits, maximumFractionDigits: digits })
      );
      const small = size > 0 && size < TINY;
      if (size < 1e4 && !small) return inFull;
      const notation = small || size >= HUGE ? 'scientific' : 'compact';
      const short = values.map((value) =>
        write(value, { ...format, notation, minimumFractionDigits: 0, maximumFractionDigits: 2 })
      );
      /* 1.01M and 1.012M would both be 1.01M. */
      return new Set(short).size === values.length ? short : inFull;
    },
    short: (value) =>
      Math.abs(value) >= 1e4 && !setsDigits
        ? write(value, {
            ...format,
            notation: Math.abs(value) >= HUGE ? 'scientific' : 'compact',
            minimumFractionDigits: 0,
            maximumFractionDigits: 1,
          })
        : full(value),
  };
}

/* ─── Dates ──────────────────────────────────────────────────────────────────── */

const DAY = 864e5;

export function createDates(times: number[], detail: DateDetail, locale: string, timeZone: string | undefined) {
  const years = new Set(times.map((time) => new Date(toWall(time, timeZone)).getUTCFullYear()));
  const write = (options: Intl.DateTimeFormatOptions) => {
    const writer = new Intl.DateTimeFormat(locale, { ...options, timeZone });
    return (time: number) => writer.format(time);
  };
  const offsets = new Set(detail === 'time' ? times.map((time) => toWall(time, timeZone) - time) : []);
  const inFull = write({
    year: 'numeric',
    month: detail === 'month' ? 'long' : 'short',
    ...(detail !== 'month' && { day: 'numeric' }),
    ...(detail === 'time' && { hour: 'numeric', minute: '2-digit' }),
    /* When the clocks go back, 1:30 happens twice. */
    ...(offsets.size > 1 && { timeZoneName: 'short' }),
  });
  const month = write({ month: 'short' });
  const monthYear = write({ month: 'short', year: 'numeric' });
  const day = write({ month: 'short', day: 'numeric' });
  const dayYear = write({ month: 'short', day: 'numeric', year: 'numeric' });
  const year = write({ year: 'numeric' });
  const hour = write({ hour: 'numeric', minute: '2-digit' });
  const second = write({ hour: 'numeric', minute: '2-digit', second: '2-digit' });

  /** Short labels. The year or the day shows once, where it changes. */
  const axis = (list: number[], unit: DateUnit): string[] => {
    let previous: Date | null = null;
    return list.map((time) => {
      const wall = new Date(toWall(time, timeZone));
      const isNewYear = previous ? previous.getUTCFullYear() !== wall.getUTCFullYear() : years.size > 1;
      const isNewDay = previous ? Math.floor(previous.getTime() / DAY) !== Math.floor(wall.getTime() / DAY) : false;
      previous = wall;
      if (unit === 'year') return year(time);
      if (unit === 'month') return (isNewYear ? monthYear : month)(time);
      if (unit === 'day') return (isNewYear ? dayYear : day)(time);
      if (isNewDay) return day(time);
      return (unit === 'second' ? second : hour)(time);
    });
  };
  return { inFull, axis };
}

export type DateWriter = ReturnType<typeof createDates>;
