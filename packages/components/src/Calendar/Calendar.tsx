import React, { forwardRef } from 'react';
import type { DateRange } from '../date-utils/dates';
import type { CalendarLabels } from './Calendar.labels';
import { CalendarView, type CalendarOptions, type QuickChoice } from './CalendarView';
import { useKeptValue } from '../kept-value/useKeptValue';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

interface CalendarBaseProps
  extends CalendarOptions,
    Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'children'> {
  /** The month to show first when nothing is chosen. Defaults to this month. */
  defaultMonth?: Date;
  /** Words to translate or change. */
  labels?: Partial<CalendarLabels>;
}

export interface CalendarProps extends CalendarBaseProps {
  /** The chosen day, kept by your app. */
  value?: Date | null;
  /** The day chosen at the start. The calendar remembers it from there. */
  defaultValue?: Date | null;
  /** Called with the day that people choose. */
  onChange?: (date: Date) => void;
  /** Buttons that choose a day, such as "Tomorrow". */
  quickChoices?: QuickChoice<Date>[];
}

export interface RangeCalendarProps extends CalendarBaseProps {
  /** The chosen days, kept by your app. */
  value?: DateRange;
  /** The days chosen at the start. The calendar remembers them from there. */
  defaultValue?: DateRange;
  /** Called after both choices. After the first one, `end` is null. */
  onChange?: (range: DateRange) => void;
  /** Lets people change only the other end, such as the end of a rental that has begun. */
  lockedDate?: 'start' | 'end';
  /** Buttons that choose a range, such as "Next 7 days". */
  quickChoices?: QuickChoice<DateRange>[];
}

export const NO_RANGE: DateRange = { start: null, end: null };

/** One day as a range, for CalendarView. */
export const toRange = (date: Date | null): DateRange => ({ start: date, end: date });

export const toRangeChoices = (choices?: QuickChoice<Date>[]): QuickChoice<DateRange>[] | undefined =>
  choices?.map(({ label, value }) => ({
    label,
    value: () => toRange(typeof value === 'function' ? value() : value),
  }));

/* ─── Calendar ───────────────────────────────────────────────────────────────── */

/** Takes the props of the calendar out, and gives the rest for the element around it. */
function splitProps<Props extends CalendarBaseProps>(props: Props) {
  const { minDate, maxDate, isDateBlocked, locale, firstDayOfWeek, months, monthLayout, cellSize, getDayMark, showMonthLists = true, defaultMonth, labels, className, ...rest } = props;
  return {
    view: { minDate, maxDate, isDateBlocked, locale, firstDayOfWeek, months, monthLayout, cellSize, getDayMark, showMonthLists, defaultMonth, labels },
    className: ['superui-calendar', className].filter(Boolean).join(' '),
    rest,
  };
}

/**
 * Calendar
 *
 * A calendar on the page, for choosing one day. In a form, `Datepicker` takes less room.
 *
 * @example
 * <Calendar aria-label="Class date" value={date} onChange={setDate} minDate={new Date()} />
 */
const Calendar = forwardRef<HTMLDivElement, CalendarProps>(function Calendar(
  { value: valueProp, defaultValue = null, onChange, quickChoices, ...props },
  ref
) {
  const [value, setValue] = useKeptValue<Date | null>(valueProp, defaultValue, onChange as (date: Date | null) => void, null);
  const { view, className, rest } = splitProps(props);
  return (
    <div ref={ref} className={className} role="group" {...rest}>
      <CalendarView
        {...view}
        range={toRange(value)}
        isRange={false}
        quickChoices={toRangeChoices(quickChoices)}
        onPick={({ start }) => setValue(start)}
      />
    </div>
  );
});

/**
 * RangeCalendar
 *
 * A calendar on the page, for choosing the days from one date to another.
 *
 * @example
 * <RangeCalendar aria-label="Project dates" value={range} onChange={setRange} months={2} />
 */
const RangeCalendar = forwardRef<HTMLDivElement, RangeCalendarProps>(function RangeCalendar(
  { value: valueProp, defaultValue = NO_RANGE, onChange, quickChoices, lockedDate, ...props },
  ref
) {
  const [value, setValue] = useKeptValue(valueProp, defaultValue, onChange, NO_RANGE);
  const { view, className, rest } = splitProps(props);
  return (
    <div ref={ref} className={className} role="group" {...rest}>
      <CalendarView {...view} range={value} isRange lockedDate={lockedDate} quickChoices={quickChoices} onPick={setValue} />
    </div>
  );
});

export { Calendar, RangeCalendar };
export default Calendar;
