import React, { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { ChevronLeftIcon } from '@superuikit/icons/ChevronLeftIcon';
import { ChevronRightIcon } from '@superuikit/icons/ChevronRightIcon';
import { useAnnouncer } from '../announcer';
import { Button } from '../Button';
import {
  addDays,
  addMonths,
  clampDay,
  compareDays,
  getDayName,
  getDaysIntoWeek,
  getFirstDayOfWeek,
  getLimitsBeside,
  getMonthGrid,
  getMonthNames,
  getMonthsBetween,
  getMonthTitle,
  getWeekdayNames,
  isDayAllowed,
  isInRange,
  isRangeAllowed,
  isSameDay,
  isSameMonth,
  isSameRange,
  isWithinLimits,
  makeDay,
  orderRange,
  toDay,
  type DateRange,
  type DayLimits,
} from '../date-utils/dates';
import { useLanguage } from '../language/useLanguage';
import { Select } from '../Select';
import { useWords } from '../Locale/useWords';
import { DEFAULT_CALENDAR_LABELS, type CalendarLabels } from './Calendar.labels';
import './Calendar.css';

/* The calendar inside Calendar, RangeCalendar, Datepicker and DateRangePicker. It works with a
   range. One day is a range that starts and ends on it. */

/* ─── Types ──────────────────────────────────────────────────────────────────── */

/** What every calendar and date picker can have. */
export interface CalendarOptions extends DayLimits {
  /**
   * The language for the names of months and days, and for the first day of the week, such as
   * `fr` or `en-GB`. Defaults to the `lang` of the page, or `en-US`.
   */
  locale?: string;
  /** The first day of the week, from 0 for Sunday to 6 for Saturday. Defaults to the one of `locale`. */
  firstDayOfWeek?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** How many months to show. Side by side, a phone shows only one. Defaults to 1. */
  months?: number;
  /** 'stacked' puts the months below each other, also on a phone. Defaults to 'side'. */
  monthLayout?: 'side' | 'stacked';
  /** 'compact' has smaller days, for a tight space. Defaults to 'default'. */
  cellSize?: 'default' | 'compact';
  /** Puts a dot under a day. Give the words for it, such as "2 classes", which screen readers say with the day. */
  getDayMark?: (date: Date) => string | null | undefined;
  /** Shows lists to go straight to a month and a year. */
  showMonthLists?: boolean;
}

export interface QuickChoice<Value> {
  label: string;
  /** What it chooses. Use a function for something that depends on today. */
  value: Value | (() => Value);
}

export interface CalendarViewProps extends CalendarOptions {
  range: DateRange;
  isRange: boolean;
  /** Called with a complete day or range, or with a start date alone. */
  onPick: (range: DateRange, isClick: boolean) => void;
  /** The end of the range that can't change. */
  lockedDate?: 'start' | 'end';
  quickChoices?: QuickChoice<DateRange>[];
  labels?: Partial<CalendarLabels>;
  /** The month to show first when nothing is chosen. */
  defaultMonth?: Date;
  /** Moves focus to the chosen day, or today, at the start. */
  takesFocus?: boolean;
  /** Called for Tab on a day, when nothing after it is part of the popup. */
  onTabOut?: () => void;
}

/* ─── Helpers ────────────────────────────────────────────────────────────────── */

const cx = (...names: Array<string | false | null | undefined>) => names.filter(Boolean).join(' ');

const neverChanges = () => () => undefined;

/** Today. Unknown on the server, where it can be another day than for the reader. */
const useToday = () => {
  const day = useSyncExternalStore(neverChanges, () => new Date().toDateString(), () => null);
  return day === null ? null : new Date(day);
};

const onResize = (update: () => void) => {
  window.addEventListener('resize', update);
  return () => window.removeEventListener('resize', update);
};

/** On a phone or tablet one month shows, because more would go below each other. */
const useMonthsThatFit = (months: number, isStacked: boolean) =>
  useSyncExternalStore(
    onResize,
    () => {
      if (isStacked) return months;
      const root = document.documentElement;
      const narrow = parseFloat(getComputedStyle(root).getPropertyValue('--breakpoint-large'));
      return root.clientWidth <= narrow ? 1 : months;
    },
    () => months
  );

/** How many years the list shows before and after this one, when there are no limits. */
const YEARS = { before: 100, after: 20 };

const readChoice = ({ value }: QuickChoice<DateRange>) => (typeof value === 'function' ? value() : value);

/** Gives the date a key moves to, or null when the key isn't for the calendar. */
function getDateForKey(event: React.KeyboardEvent, date: Date, isRtl: boolean, firstDayOfWeek: number) {
  const intoWeek = getDaysIntoWeek(date, firstDayOfWeek);
  switch (event.key) {
    case 'ArrowLeft':
      return addDays(date, isRtl ? 1 : -1);
    case 'ArrowRight':
      return addDays(date, isRtl ? -1 : 1);
    case 'ArrowUp':
      return addDays(date, -7);
    case 'ArrowDown':
      return addDays(date, 7);
    case 'Home':
      return addDays(date, -intoWeek);
    case 'End':
      return addDays(date, 6 - intoWeek);
    case 'PageUp':
      return addMonths(date, event.shiftKey ? -12 : -1);
    case 'PageDown':
      return addMonths(date, event.shiftKey ? 12 : 1);
    default:
      return null;
  }
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

export function CalendarView({
  range,
  isRange,
  onPick,
  quickChoices = [],
  labels,
  minDate: givenMinDate,
  maxDate: givenMaxDate,
  isDateBlocked: givenIsDateBlocked,
  lockedDate,
  locale: givenLocale,
  firstDayOfWeek: givenFirstDay,
  months: monthsWanted = 1,
  monthLayout = 'side',
  cellSize = 'default',
  getDayMark,
  showMonthLists = false,
  defaultMonth,
  takesFocus = false,
  onTabOut,
}: CalendarViewProps) {
  const text = useWords('calendar', DEFAULT_CALENDAR_LABELS, labels);
  const locale = useLanguage(givenLocale);
  const firstDayOfWeek = givenFirstDay ?? getFirstDayOfWeek(locale);
  const { start, end } = range;
  const given: DayLimits = { minDate: givenMinDate, maxDate: givenMaxDate, isDateBlocked: givenIsDateBlocked };
  /* With one end locked, people choose the other. */
  const locked = isRange && lockedDate ? range[lockedDate] : null;
  const limits = locked && lockedDate ? getLimitsBeside(locked, lockedDate, given) : given;
  const { minDate, maxDate, isDateBlocked } = limits;
  const isChoosingEnd = isRange && !!start && !end;
  const isStacked = monthLayout === 'stacked';
  const isCompact = cellSize === 'compact';
  const baseId = useId();
  const announce = useAnnouncer();
  const today = useToday();
  const months = useMonthsThatFit(monthsWanted, isStacked);

  /* The one day that can be tabbed to. */
  const [activeDate, setActiveDate] = useState(() => clampDay((lockedDate === 'start' ? end : null) ?? start ?? defaultMonth ?? new Date(), limits));
  const [firstMonth, setFirstMonth] = useState(() => makeDay(activeDate.getFullYear(), activeDate.getMonth(), 1));
  /* The day under the mouse, or the one that has focus, for showing the range before it is chosen. */
  const [pointedDate, setPointedDate] = useState<Date | null>(null);
  const activeDayRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const shouldFocusRef = useRef(takesFocus);

  /** Moves to a day, and shows its month if that isn't there yet. */
  const goTo = (date: Date) => {
    setActiveDate(date);
    const offset = getMonthsBetween(firstMonth, date);
    if (offset < 0) setFirstMonth(addMonths(firstMonth, offset));
    else if (offset >= months) setFirstMonth(addMonths(firstMonth, offset - months + 1));
  };

  /* A value that the app changes, or that someone types, brings its month into view. */
  const [lastStart, setLastStart] = useState(start);
  if (start && !isSameDay(start, lastStart)) {
    setLastStart(start);
    goTo(start);
  } else if (!start && lastStart) {
    setLastStart(null);
  }

  /* Focus the active day at the start, or after a key moves it. */
  useEffect(() => {
    if (!shouldFocusRef.current) return;
    shouldFocusRef.current = false;
    const day = activeDayRef.current;
    (day && !day.disabled ? day : rootRef.current?.closest<HTMLElement>('[role="dialog"]'))?.focus();
  }, [activeDate]);

  /** Shows another first month. Prefers a selectable day, but still shows months that have none. */
  const showMonth = (month: Date) => {
    setFirstMonth(month);
    const offset = getMonthsBetween(month, activeDate);
    if (offset >= 0 && offset < months) return;
    const next = addMonths(activeDate, -offset);
    const allowed = clampDay(next, limits);
    setActiveDate(isSameMonth(allowed, next) ? allowed : next);
  };

  /* ── Choosing ── */

  const pick = (day: Date, isClick: boolean) => {
    if (!isDayAllowed(day, limits)) return;
    /* The day can move to another place, when it is one of the next month. */
    shouldFocusRef.current = true;
    goTo(day);
    if (!isRange) {
      onPick({ start: day, end: day }, isClick);
      return;
    }
    if (locked) {
      const next = orderRange(locked, day);
      announce(text.rangeChosen(getDayName(next.start, locale), getDayName(next.end, locale)));
      onPick(next, isClick);
      return;
    }
    /* The other end, if there is one. People can type an end date first. */
    const other = isChoosingEnd ? start : !start && end && compareDays(day, end) <= 0 ? end : null;
    if (other && isRangeAllowed(other, day, limits)) {
      const next = orderRange(other, day);
      announce(text.rangeChosen(getDayName(next.start, locale), getDayName(next.end, locale)));
      onPick(next, isClick);
    } else {
      /* Also when a blocked day is in between: that starts a new range. */
      announce(text.startChosen(getDayName(day, locale)));
      onPick({ start: day, end: null }, isClick);
    }
  };

  const getPreview = () => {
    if (!pointedDate) return null;
    if (locked) return isDayAllowed(pointedDate, limits) ? orderRange(locked, pointedDate) : null;
    return isChoosingEnd && isRangeAllowed(start, pointedDate, limits) ? orderRange(start, pointedDate) : null;
  };
  const preview = getPreview();
  const shown: DateRange = preview ?? range;

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Tab' && !event.shiftKey) {
      onTabOut?.();
      return;
    }
    const isRtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    const next = getDateForKey(event, activeDate, isRtl, firstDayOfWeek);
    if (!next) return;
    event.preventDefault();
    shouldFocusRef.current = true;
    /* A new object, so that focus also moves when the day stays the same. */
    goTo(new Date(clampDay(next, limits)));
  };

  /* ── Render ── */

  const weekdays = getWeekdayNames(locale, firstDayOfWeek);

  const renderDay = (day: Date, month: Date) => {
    const outside = !isSameMonth(day, month);
    /* With several months, a day shows only in its own month. */
    if (outside && months > 1) return <div key={day.toDateString()} role="gridcell" />;

    const isStart = !outside && isSameDay(day, shown.start);
    const isEnd = !outside && isSameDay(day, shown.end);
    const inRange = !outside && isInRange(day, shown);
    const inside = isRange && inRange && !isSameDay(shown.start, shown.end);
    const active = !outside && isSameDay(day, activeDate);
    const blocked = isWithinLimits(day, limits) && !!isDateBlocked?.(day);
    const isToday = !outside && isSameDay(day, today);

    const mark = outside ? null : getDayMark?.(day);

    let name = getDayName(day, locale);
    if (mark) name = text.markedDay(name, mark);
    if (blocked) name = text.blockedDay(name);
    if (isRange && isSameDay(day, start)) name = text.startDay(name);
    if (isRange && isSameDay(day, end)) name = text.endDay(name);

    return (
      <div
        key={day.toDateString()}
        className="superui-datepicker__cell"
        role="gridcell"
        aria-selected={!outside && (isInRange(day, range) || isSameDay(day, start))}
      >
        <button
          ref={active ? activeDayRef : undefined}
          type="button"
          className={cx(
            'superui-datepicker__day',
            isCompact && 'superui-datepicker__day--compact',
            outside && 'superui-datepicker__day--outside',
            isToday && 'superui-datepicker__day--today',
            (isStart || isEnd) && 'superui-datepicker__day--selected',
            inside && 'superui-datepicker__day--in-range',
            inside && isStart && 'superui-datepicker__day--range-start',
            inside && isEnd && 'superui-datepicker__day--range-end',
            preview && inside && 'superui-datepicker__day--preview',
            blocked && 'superui-datepicker__day--blocked'
          )}
          /* A blocked day keeps its focus, so that the arrow keys can go past it and people hear why. */
          disabled={!isWithinLimits(day, limits)}
          aria-disabled={blocked || undefined}
          aria-label={name}
          aria-current={isToday ? 'date' : undefined}
          tabIndex={active ? 0 : -1}
          onClick={(event) => pick(day, event.detail > 0)}
          onMouseEnter={isRange ? () => setPointedDate(day) : undefined}
          onFocus={isRange ? () => setPointedDate(day) : undefined}
        >
          {day.getDate()}
          {mark && <span className="superui-datepicker__day-mark" />}
        </button>
      </div>
    );
  };

  const renderTitle = (month: Date, index: number, id: string) => {
    if (!showMonthLists || index > 0) {
      return (
        <span id={id} className="superui-datepicker__header-label" aria-live="polite">
          {getMonthTitle(month, locale)}
        </span>
      );
    }
    /* A FormControl around the date picker must not give these lists the field's id and error. */
    const own = (name: string) => ({
      id: `${id}-${name}`,
      disabled: false,
      required: false,
      'aria-invalid': false,
      'aria-describedby': id,
    });
    const now = today ?? firstMonth;
    const [from, to] = [
      Math.min((minDate ?? addMonths(now, -12 * YEARS.before)).getFullYear(), month.getFullYear()),
      Math.max((maxDate ?? addMonths(now, 12 * YEARS.after)).getFullYear(), month.getFullYear()),
    ];
    return (
      <span className="superui-datepicker__month-lists">
        <span id={id} hidden>{getMonthTitle(month, locale)}</span>
        <Select
          size="sm"
          {...own('month')}
          aria-label={text.month}
          value={month.getMonth()}
          onChange={(event) => showMonth(makeDay(month.getFullYear(), Number(event.target.value), 1))}
        >
          {getMonthNames(locale).map((name, value) => (
            <option key={name} value={value}>{name}</option>
          ))}
        </Select>
        <Select
          size="sm"
          {...own('year')}
          aria-label={text.year}
          value={month.getFullYear()}
          onChange={(event) => showMonth(makeDay(Number(event.target.value), month.getMonth(), 1))}
        >
          {Array.from({ length: to - from + 1 }, (_, value) => (
            <option key={from + value} value={from + value}>{from + value}</option>
          ))}
        </Select>
      </span>
    );
  };

  const nextButton = (
    <button
      type="button"
      className="superui-datepicker__nav-btn"
      onClick={() => showMonth(addMonths(firstMonth, 1))}
      aria-label={text.nextMonth}
    >
      <ChevronRightIcon />
    </button>
  );

  const renderMonth = (_: unknown, index: number) => {
    const month = addMonths(firstMonth, index);
    const titleId = `${baseId}-${index}`;
    return (
      <div key={index} className="superui-datepicker__month">
        <div className="superui-datepicker__header">
          {index === 0 ? (
            <button
              type="button"
              className="superui-datepicker__nav-btn"
              onClick={() => showMonth(addMonths(firstMonth, -1))}
              aria-label={text.previousMonth}
            >
              <ChevronLeftIcon />
            </button>
          ) : (
            <span className="superui-datepicker__nav-space" />
          )}
          {renderTitle(month, index, titleId)}
          {/* Below each other, both buttons stay at the top. */}
          {index === (isStacked ? 0 : months - 1) ? nextButton : <span className="superui-datepicker__nav-space" />}
        </div>
        <div
          className="superui-datepicker__grid"
          role="grid"
          aria-labelledby={titleId}
          aria-multiselectable={isRange || undefined}
          onKeyDown={handleKeyDown}
          onMouseLeave={isRange ? () => setPointedDate(null) : undefined}
        >
          <div className="superui-datepicker__weekdays" role="row">
            {weekdays.map(({ name, short }) => (
              <span key={name} className={cx('superui-datepicker__weekday', isCompact && 'superui-datepicker__weekday--compact')} role="columnheader" aria-label={name}>
                {short}
              </span>
            ))}
          </div>
          {getMonthGrid(month.getFullYear(), month.getMonth(), firstDayOfWeek).map((week) => (
            <div key={week[0].toDateString()} className="superui-datepicker__week" role="row">
              {week.map((day) => renderDay(day, month))}
            </div>
          ))}
        </div>
      </div>
    );
  };

  const calendar =
    months > 1 ? (
      <div className={cx('superui-datepicker__month-container', isStacked && 'superui-datepicker__month-container--vertical')}>{Array.from({ length: months }, renderMonth)}</div>
    ) : (
      renderMonth(null, 0)
    );

  return (
    <div ref={rootRef} className={cx('superui-datepicker__view', quickChoices.length > 0 && 'superui-datepicker__view--choices', isCompact && 'superui-datepicker__view--compact')}>
      {quickChoices.length > 0 && (
        <div className="superui-datepicker__choices" role="group" aria-label={text.quickChoices}>
          {quickChoices.map((choice) => {
            const value = readChoice(choice);
            const isKept = !locked || (!!lockedDate && isSameDay(value[lockedDate], locked));
            const isAllowed =
              isKept &&
              !!value.start && isDayAllowed(value.start, limits) && (!value.end || isRangeAllowed(value.start, value.end, given));
            return (
              <Button
                key={choice.label}
                kind="secondary"
                size="compact"
                disabled={!isAllowed}
                isSelected={isSameRange(value, range)}
                aria-pressed={isSameRange(value, range)}
                onClick={(event: React.MouseEvent) => {
                  if (value.start) goTo(toDay(value.start));
                  if (isRange && value.start && value.end) {
                    announce(text.rangeChosen(getDayName(value.start, locale), getDayName(value.end, locale)));
                  }
                  onPick(value, event.detail > 0);
                }}
              >
                {choice.label}
              </Button>
            );
          })}
        </div>
      )}
      {calendar}
    </div>
  );
}

