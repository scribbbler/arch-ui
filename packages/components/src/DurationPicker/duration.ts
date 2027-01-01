/** The parts of a length of time, from large to small. */
export type DurationUnit = 'days' | 'hours' | 'minutes';

export const UNIT_MINUTES: Record<DurationUnit, number> = { days: 24 * 60, hours: 60, minutes: 1 };
const ORDER: DurationUnit[] = ['days', 'hours', 'minutes'];
const NAMES = { days: 'day', hours: 'hour', minutes: 'minute' } as const;

/** From large to small, each once. */
export const sortUnits = (units: readonly DurationUnit[]) => ORDER.filter((unit) => units.includes(unit));

/** 90 is 1 hour and 30 minutes. The smallest unit takes what is left, so with hours alone it is 1.5. */
export function splitDuration(total: number, units: readonly DurationUnit[]): Partial<Record<DurationUnit, number>> {
  let rest = total;
  const parts: Partial<Record<DurationUnit, number>> = {};
  units.forEach((unit, index) => {
    const count = rest / UNIT_MINUTES[unit];
    parts[unit] = index === units.length - 1 ? count : Math.floor(count);
    rest -= parts[unit] * UNIT_MINUTES[unit];
  });
  return parts;
}

export interface UnitWord {
  text: string;
  /** Some languages write the unit first. */
  isBefore: boolean;
}

/** The digits stay the ones that people can type. */
const getFormat = (locale: string, options: Intl.NumberFormatOptions) =>
  new Intl.NumberFormat(locale, { maximumFractionDigits: 2, useGrouping: false, numberingSystem: 'latn', ...options });

/** The number as people write it here, such as 1.5 or 1,5. */
export const writeCount = (count: number, locale: string) => getFormat(locale, {}).format(count);

/** "hr" or "hours" in the language of the page. */
export function getUnitWord(unit: DurationUnit, count: number, locale: string, unitDisplay: 'short' | 'long'): UnitWord {
  const parts = getFormat(locale, { style: 'unit', unit: NAMES[unit], unitDisplay }).formatToParts(count);
  const at = parts.findIndex(({ type }) => type === 'unit');
  return {
    text: parts[at]?.value.trim() ?? unit,
    isBefore: at !== -1 && at < parts.findIndex(({ type }) => type === 'integer'),
  };
}

export interface FormatDurationOptions {
  /** The language, such as 'fr'. Defaults to 'en'. */
  locale?: string;
  /** Defaults to hours and minutes. */
  units?: DurationUnit[];
}

/**
 * Writes a length of time for people to read. Parts that are zero are left out.
 *
 * @example
 * formatDuration(90); // '1 hr 30 min'
 */
export function formatDuration(minutes: number, { locale = 'en', units = ['hours', 'minutes'] }: FormatDurationOptions = {}) {
  const sorted = sortUnits(units);
  const parts = splitDuration(minutes, sorted);
  const shown = sorted.filter((unit) => parts[unit]);
  return (shown.length ? shown : sorted.slice(-1))
    .map((unit) =>
      getFormat(locale, { style: 'unit', unit: NAMES[unit], unitDisplay: 'short' }).format(parts[unit] ?? 0)
    )
    .join(' ');
}
