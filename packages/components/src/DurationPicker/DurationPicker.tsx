import React, { forwardRef, useId, useImperativeHandle, useRef, useState } from 'react';
import { CancelIcon } from '@superuikit/icons/CancelIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { CloseIcon } from '@superuikit/icons/CloseIcon';
import { useAnnouncer } from '../announcer';
import { Button } from '../Button';
import { useField } from '../field/useField';
import { useFormReset } from '../field/useFormReset';
import { FormValue } from '../field/FormValue';
import { useFieldFocus } from '../field-focus/fieldFocus';
import { ErrorHint } from '../FormControl';
import { useLanguage } from '../language/useLanguage';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { VisuallyHidden } from '../VisuallyHidden';
import { useWords } from '../Locale/useWords';
import { DEFAULT_DURATION_PICKER_LABELS, type DurationPickerLabels } from './DurationPicker.labels';
import {
  UNIT_MINUTES,
  formatDuration,
  getUnitWord,
  sortUnits,
  splitDuration,
  writeCount,
  type DurationUnit,
} from './duration';
import './DurationPicker.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type DurationPickerSize = 'small' | 'medium' | 'large';

export interface DurationPickerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'children' | 'role'> {
  /** The length in minutes, or null for none. Leave it out to let the field keep it. */
  value?: number | null;
  /** The length to start with, when you don't pass `value`. */
  defaultValue?: number | null;
  /** Called with the minutes, or null, when people leave the field, press Enter or use the arrows. */
  onChange?: (minutes: number | null) => void;
  /** What people fill in. Defaults to hours and minutes. */
  units?: DurationUnit[];
  /** The shortest length, in minutes. Defaults to 0. */
  min?: number;
  /** The longest length, in minutes. */
  max?: number;
  /** How many minutes the arrow keys add or take away. People can type the rest. Defaults to 5. */
  step?: number;
  /** The language of the units, such as 'fr'. Defaults to the `lang` of the page. */
  locale?: string;
  /** Shows a button that empties the field. Defaults to false. */
  clearable?: boolean;
  /** Controls the height and font size. Defaults to 'medium'. */
  size?: DurationPickerSize;
  /** Also inherited from FormControl. */
  disabled?: boolean;
  /** Shows the length, but nobody can change it. Also inherited from FormControl. */
  readOnly?: boolean;
  /** Also inherited from FormControl. */
  required?: boolean;
  /** Shows a green outline. Also inherited from FormControl. */
  positive?: boolean;
  /** Shows a green checkmark at the end. */
  complete?: boolean;
  /** Shows a red cross at the end. */
  incomplete?: boolean;
  /** Shows a spinner at the end. */
  loading?: boolean;
  /** Shows a Skeleton in place of the field. */
  preloading?: boolean;
  /** Name of the field in a form. Sends the minutes. */
  name?: string;
  /** Words to translate or change. */
  labels?: Partial<DurationPickerLabels>;
}

/** The skeleton is as tall as the field it stands for. */
const skeletonHeights = {
  small: 'var(--size-control-small)',
  medium: 'var(--size-control-medium)',
  large: 'var(--size-control-large)',
} as const;

const DEFAULT_UNITS: DurationUnit[] = ['hours', 'minutes'];
type Texts = Partial<Record<DurationUnit, string>>;

/** People also type a comma. Empty is nothing, and a text without a number is NaN. */
const toCount = (text = '') => (text.trim() ? Number(text.replace(',', '.')) : 0);

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * DurationPicker
 *
 * A field for a length of time, such as 1 hour and 30 minutes. The value is in minutes.
 *
 * @example
 * <DurationPicker aria-label="Class length" value={minutes} onChange={setMinutes} min={30} />
 */
const DurationPicker = forwardRef<HTMLDivElement, DurationPickerProps>(function DurationPicker(
  {
    value: valueProp,
    defaultValue = null,
    onChange,
    units: unitsProp = DEFAULT_UNITS,
    min = 0,
    max = Infinity,
    step = 5,
    locale: givenLocale,
    clearable = false,
    size = 'medium',
    disabled: disabledProp,
    readOnly: readOnlyProp,
    required: requiredProp,
    positive: positiveProp,
    complete = false,
    incomplete = false,
    loading = false,
    preloading = false,
    name,
    labels: labelsProp,
    className,
    id: idProp,
    onBlur,
    onKeyDown,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    ...rest
  },
  ref
) {
  const labels = useWords('durationPicker', DEFAULT_DURATION_PICKER_LABELS, labelsProp);
  const locale = useLanguage(givenLocale);
  const field = useField({
    id: idProp,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    required: requiredProp,
    positive: positiveProp,
    invalid: ariaInvalid,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
  });
  const { disabled, readOnly } = field;
  const canChange = !disabled && !readOnly;

  const rootRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);
  useFieldFocus(rootRef);
  const inputs = useRef(new Map<DurationUnit, HTMLInputElement>());
  const errorId = useId();
  const loadingId = useId();
  const announce = useAnnouncer();

  /* ── Value ───────────────────────────────────────────────────────────── */

  const units = sortUnits(unitsProp);
  const [ownValue, setOwnValue] = useState(defaultValue);
  /* A sum of the app that went wrong is no length. */
  const given = Number.isNaN(valueProp) ? null : valueProp;
  const value = given === undefined ? ownValue : given;
  /* What people are typing. The app only hears about it when they are done. */
  const [draft, setDraft] = useState<Texts | null>(null);
  const [error, setError] = useState('');

  const reset = () => {
    setDraft(null);
    setError('');
  };
  /* An app that takes its value away wants the field empty. */
  const [lastProp, setLastProp] = useState(given);
  if (given !== lastProp) {
    setLastProp(given);
    if (given === undefined) setOwnValue(null);
    reset();
  }
  useFormReset(rootRef, () => {
    setOwnValue(defaultValue);
    reset();
  });

  const parts = value === null ? {} : splitDuration(value, units);
  const texts: Texts =
    draft ?? Object.fromEntries(units.map((unit) => [unit, value === null ? '' : writeCount(parts[unit] ?? 0, locale)]));
  const isEmpty = units.every((unit) => !texts[unit]?.trim());
  /* 90 minutes are 1 hour and 30 minutes, so what people type is added up. */
  const typed = isEmpty
    ? null
    : Math.round(units.reduce((sum, unit) => sum + toCount(texts[unit]) * UNIT_MINUTES[unit], 0));

  const change = (next: number | null) => {
    reset();
    if (next === value) return;
    setOwnValue(next);
    onChange?.(next);
  };

  /** Gives false when the length isn't allowed. */
  const commit = () => {
    if (!draft) return true;
    const format = (minutes: number) => formatDuration(minutes, { locale, units });
    let problem = '';
    /* Such as "1.2.3". The text stays, so that people can put it right. */
    if (typed !== null && !Number.isFinite(typed)) problem = labels.notANumber;
    else if (typed !== null && typed < min) problem = labels.tooShort(format(min));
    else if (typed !== null && typed > max) problem = labels.tooLong(format(max));
    if (!problem) {
      change(typed);
      return true;
    }
    if (problem !== error) announce(problem);
    setError(problem);
    return false;
  };

  /* ── Events ──────────────────────────────────────────────────────────── */

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    onBlur?.(event);
    if (!event.currentTarget.contains(event.relatedTarget)) commit();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>, unit: DurationUnit) => {
    if (!canChange || event.nativeEvent.isComposing) return;
    if (event.key === 'Enter') {
      /* Enter also sends a form, but not with a length that is wrong. */
      if (!commit()) event.preventDefault();
    } else if (event.key === 'Escape' && draft) {
      /* Only this, not a dialog around it. */
      event.preventDefault();
      event.stopPropagation();
      reset();
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      const by = unit === 'minutes' ? step : UNIT_MINUTES[unit];
      const from = typed !== null && Number.isFinite(typed) ? typed : (value ?? 0);
      const next = (typed === null ? 0 : from) + (event.key === 'ArrowUp' ? by : -by);
      change(Math.min(max, Math.max(min, next)));
    } else if (event.key === ':' || event.key === ' ') {
      /* As in 1:30. */
      event.preventDefault();
      const input = inputs.current.get(units[units.indexOf(unit) + 1]);
      input?.focus();
      input?.select();
    }
  };

  /** A press beside the numbers goes to the first one. */
  const handleMouseDown = (event: React.MouseEvent) => {
    if (disabled || (event.target as Element).closest('input, button')) return;
    event.preventDefault();
    const input = inputs.current.get(units[0]);
    input?.focus();
    input?.select();
    input?.setAttribute('data-typing', '');
  };

  /* Preloading: render a skeleton instead. Must stay below every hook. */
  if (preloading) return <Skeleton width="100%" height={skeletonHeights[size]} />;

  let status: React.ReactNode = null;
  if (loading) status = <Spinner size="xsmall" />;
  else if (complete) status = <CheckCircleIcon filled />;
  else if (incomplete) status = <CancelIcon filled />;

  const isInvalid = Boolean(error) || field.invalid;
  const describedBy =
    [field.describedBy, error && errorId, loading && loadingId].filter(Boolean).join(' ') || undefined;
  const classes = [
    'superui-duration-picker',
    `superui-duration-picker--${size}`,
    isInvalid && 'superui-duration-picker--invalid',
    (field.positive || complete) && !isInvalid && 'superui-duration-picker--positive',
    complete && 'superui-duration-picker--complete',
    incomplete && 'superui-duration-picker--incomplete',
    disabled && 'superui-duration-picker--disabled',
    readOnly && !disabled && 'superui-duration-picker--readonly',
    className,
  ];

  return (
    <div
      role="group"
      aria-disabled={disabled || undefined}
      {...rest}
      ref={rootRef}
      aria-label={field.labelledBy ? undefined : ariaLabel}
      aria-labelledby={field.labelledBy}
      className={classes.filter(Boolean).join(' ')}
      onBlur={handleBlur}
      onKeyDown={onKeyDown}
    >
      <div className="superui-duration-picker__box" onMouseDown={handleMouseDown}>
        {units.map((unit, index) => {
          const count = toCount(texts[unit]);
          const short = getUnitWord(unit, Number.isNaN(count) ? 0 : count, locale, 'short');
          const word = (
            <span className="superui-duration-picker__unit" aria-hidden="true">
              {labels.units[unit]?.short ?? short.text}
            </span>
          );
          return (
            <span key={unit} className="superui-duration-picker__part">
              {short.isBefore && word}
              <input
                ref={(node) => {
                  if (node) inputs.current.set(unit, node);
                  else inputs.current.delete(unit);
                }}
                /* A label around the field points to the first number. */
                id={index === 0 ? field.id : undefined}
                className="superui-duration-picker__input"
                type="text"
                role="spinbutton"
                inputMode={unit === 'minutes' ? 'numeric' : 'decimal'}
                autoComplete="off"
                aria-label={labels.units[unit]?.name ?? getUnitWord(unit, 2, locale, 'long').text}
                aria-valuenow={texts[unit] && !Number.isNaN(count) ? count : undefined}
                aria-valuemin={0}
                aria-describedby={describedBy}
                aria-invalid={isInvalid || undefined}
                aria-required={field.required || undefined}
                disabled={disabled}
                readOnly={readOnly}
                placeholder="0"
                /* As wide as what is in it. */
                size={texts[unit]?.length || 2}
                value={texts[unit] ?? ''}
                onChange={(event) => {
                  setDraft({ ...texts, [unit]: event.target.value.replace(/[^\d.,]/g, '') });
                  setError('');
                }}
                onKeyDown={(event) => handleKeyDown(event, unit)}
              />
              {!short.isBefore && word}
            </span>
          );
        })}
        <span className="superui-duration-picker__end">
          {clearable && canChange && !isEmpty && (
            <Button
              kind="tertiary"
              shape="circle"
              size="xsmall"
              aria-label={labels.clear}
              onClick={() => {
                change(null);
                inputs.current.get(units[0])?.focus();
              }}
            >
              <CloseIcon />
            </Button>
          )}
          {status && (
            <span className="superui-duration-picker__status" aria-hidden="true">
              {status}
            </span>
          )}
        </span>
      </div>
      <FormValue name={name} value={value} disabled={disabled} />
      {loading && (
        <span id={loadingId}>
          <VisuallyHidden>{labels.loading}</VisuallyHidden>
        </span>
      )}
      {error && <ErrorHint id={errorId}>{error}</ErrorHint>}
    </div>
  );
});

export { DurationPicker };
export default DurationPicker;
