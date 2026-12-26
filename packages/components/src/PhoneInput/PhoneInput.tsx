import React, { forwardRef, useCallback, useId, useMemo, useRef, useState } from 'react';
import { CancelIcon } from '@superuikit/icons/CancelIcon';
import { CheckCircleIcon } from '@superuikit/icons/CheckCircleIcon';
import { KeyboardArrowDownIcon } from '@superuikit/icons/KeyboardArrowDownIcon';
import { Button } from '../Button';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { useField } from '../field/useField';
import { useFormReset } from '../field/useFormReset';
import { FormValue } from '../field/FormValue';
import { useFieldFocus } from '../field-focus/fieldFocus';
import { useLanguage } from '../language/useLanguage';
import { useWords } from '../Locale/useWords';
import { CountryMenu } from './CountryMenu';
import { COUNTRY_DIAL_CODES, getCountries } from './countries';
import { DEFAULT_LABELS, type PhoneInputLabels } from './PhoneInput.labels';
import './PhoneInput.css';

/* ─── Types ───────────────────────────────────────────────────────────────────── */

export type PhoneInputSize = 'mini' | 'compact' | 'default' | 'large';

export interface PhoneInputProps {
  /** Phone number value (digits only). Leave it out to let the field keep the number itself. */
  value?: string;
  /** The number to start with, when you don't pass `value`. */
  defaultValue?: string;
  /** Called when the phone number changes. Receives digits only. */
  onChange?: (value: string) => void;
  /** Name of the number in a form. Sends the digits, without the country. */
  name?: string;
  /** Name of the country in a form. Sends its ISO 2-letter code, such as US. */
  countryName?: string;
  /** ISO 2-letter country code. Leave it out to let the field keep the country itself. */
  country?: string;
  /**
   * The country to start with, when you don't pass `country`. Defaults to 'US', or to the first
   * of `countries` if the United States isn't in it.
   */
  defaultCountry?: string;
  /** Called with the ISO 2-letter code when someone chooses another country. The number stays. */
  onCountryChange?: (country: string) => void;
  /** The language of the country names, such as 'fr'. Defaults to the `lang` of the page. */
  locale?: string;
  /** Only these countries, as ISO 2-letter codes. With one, there is nothing to open. */
  countries?: string[];
  /** Disables the component. Also picked up from nearest FormControl context. */
  disabled?: boolean;
  /** Makes the number and the country read-only. Also picked up from FormControl. */
  readOnly?: boolean;
  /** Marks the number as required. Also picked up from FormControl. */
  required?: boolean;
  /** Id of the number field. Picked up from FormControl. */
  id?: string;
  /** Names the number field when there is no visible label. */
  'aria-label'?: string;
  /** Id of a text that names the number field. */
  'aria-labelledby'?: string;
  /** Id of a text that explains the number field. Picked up from FormControl. */
  'aria-describedby'?: string;
  /** Size variant controlling height, padding, and font size. Defaults to 'default'. */
  size?: PhoneInputSize;
  /** Shows an error (invalid) border style. */
  error?: boolean;
  /** Shows a positive (success/valid) border style. */
  positive?: boolean;
  /** Placeholder text for the phone number input. Defaults to 'Phone number'. */
  placeholder?: string;
  /** Additional CSS class names applied to the outer wrapper div. */
  className?: string;
  /** Shows a green checkmark trailing icon indicating a complete/valid field. */
  complete?: boolean;
  /** Shows a red X trailing icon indicating an incomplete/invalid field. */
  incomplete?: boolean;
  /** Shows a Spinner trailing icon indicating the field is loading. */
  loading?: boolean;
  /** Renders a Skeleton placeholder instead of the component. */
  preloading?: boolean;
  /** Override default labels for internationalisation. */
  labels?: Partial<PhoneInputLabels>;
}

/* ─── Size map ────────────────────────────────────────────────────────────────── */

const SIZE_MAP: Record<PhoneInputSize, string> = {
  mini: 'mini',
  compact: 'compact',
  default: 'default',
  large: 'large',
};

/* Map PhoneInput sizes to Button sizes */
const BUTTON_SIZE_MAP: Record<PhoneInputSize, 'mini' | 'compact' | 'default' | 'large'> = {
  mini: 'mini',
  compact: 'compact',
  default: 'default',
  large: 'large',
};

/** The skeleton is as tall as the field it stands for. */
const skeletonHeights = {
  mini: 'var(--size-control-xsmall)',
  compact: 'var(--size-control-small)',
  default: 'var(--size-control-medium)',
  large: 'var(--size-control-large)',
} as const;

/** Without spaces, dashes and other signs. */
const getDigits = (text: string) => text.replace(/\D/g, '');

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * PhoneInput
 *
 * A phone number input with a country code button. The button shows the dial code of the
 * chosen country, and opens a list of countries to search by name or dial code.
 *
 * @example
 * <PhoneInput
 *   value="5551234567"
 *   onChange={(v) => setValue(v)}
 *   country="US"
 *   onCountryChange={(c) => setCountry(c)}
 * />
 */
const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(function PhoneInput(
  {
    value,
    defaultValue = '',
    onChange,
    name,
    countryName,
    country: countryProp,
    locale: givenLocale,
    countries,
    defaultCountry = !countries?.length || countries.includes('US') ? 'US' : countries[0],
    onCountryChange,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    required: requiredProp,
    id: idProp,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    size = 'default',
    error: errorProp = false,
    positive: positiveProp = false,
    placeholder: placeholderProp,
    className,
    complete = false,
    incomplete = false,
    loading = false,
    preloading = false,
    labels: labelsProp,
  },
  ref
) {
  const labels = useWords('phoneInput', DEFAULT_LABELS, labelsProp);
  const placeholder = placeholderProp ?? labels.phoneNumber;
  const {
    id,
    disabled,
    readOnly,
    required,
    invalid: error,
    positive,
    describedBy,
    labelledBy,
  } = useField({
    id: idProp,
    disabled: disabledProp,
    readOnly: readOnlyProp,
    required: requiredProp,
    positive: positiveProp,
    invalid: errorProp || undefined,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
  });
  const [ownValue, setOwnValue] = useState(defaultValue);
  const [ownCountry, setOwnCountry] = useState(defaultCountry);
  const country = countryProp ?? ownCountry;

  /* A parent that takes its value away clears the field. Without this, the field would show
     what was typed last. */
  const [lastValue, setLastValue] = useState(value);
  if (value !== lastValue) {
    setLastValue(value);
    if (value == null) setOwnValue('');
  }
  const [lastCountry, setLastCountry] = useState(countryProp);
  if (countryProp !== lastCountry) {
    setLastCountry(countryProp);
    if (countryProp == null) setOwnCountry(defaultCountry);
  }

  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const hasOneCountry = countries?.length === 1;
  if (isOpen && (disabled || readOnly || preloading || hasOneCountry)) setIsOpen(false);
  const closeMenu = useCallback(() => setIsOpen(false), []);

  const locale = useLanguage(givenLocale);
  const codes = countries?.join();
  const shown = useMemo(() => getCountries(locale, codes?.split(',')), [locale, codes]);

  const dialCode = COUNTRY_DIAL_CODES[country] ?? '+1';

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const digits = getDigits(e.target.value);
      setOwnValue(digits);
      onChange?.(digits);
    },
    [onChange]
  );

  const chooseCountry = (next: string) => {
    if (next === country) return;
    setOwnCountry(next);
    onCountryChange?.(next);
  };

  /* A button already opens with Enter and Space. */
  const handleButtonKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    setIsOpen(true);
  };

  const wrapperRef = useRef<HTMLDivElement>(null);
  useFieldFocus(wrapperRef);
  useFormReset(wrapperRef, () => {
    setOwnValue(defaultValue);
    setOwnCountry(defaultCountry);
  });

  const sizeClass = SIZE_MAP[size];

  /* Determine trailing icon: loading > complete > incomplete */
  let trailingIcon: React.ReactNode = null;
  if (loading) {
    trailingIcon = <Spinner size="xs" />;
  } else if (complete) {
    trailingIcon = <CheckCircleIcon filled />;
  } else if (incomplete) {
    trailingIcon = <CancelIcon filled />;
  }

  const wrapperClasses = [
    'superui-phone-input',
    'superui-popup-scope',
    'superui-popup-anchor',
    isOpen && 'superui-phone-input--open',
    `superui-phone-input--${sizeClass}`,
    error ? 'superui-phone-input--error' : '',
    positive ? 'superui-phone-input--positive' : '',
    disabled ? 'superui-phone-input--disabled' : '',
    readOnly && !disabled ? 'superui-phone-input--readonly' : '',
    hasOneCountry && !disabled && 'superui-phone-input--one-country',
    trailingIcon && 'superui-phone-input--has-icon',
    complete && 'superui-phone-input--complete',
    incomplete && 'superui-phone-input--incomplete',
    loading && 'superui-phone-input--loading',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  /* Preloading: render a skeleton instead. Must stay below every hook. */
  if (preloading) {
    return <Skeleton width="100%" height={skeletonHeights[size]} />;
  }

  return (
    <div
      ref={wrapperRef}
      className={wrapperClasses}
      role="group"
      aria-label={labelledBy ? undefined : (ariaLabel ?? labels.phoneNumberInput)}
      aria-labelledby={labelledBy}
    >
      <Button
        ref={buttonRef}
        kind="secondary"
        size={BUTTON_SIZE_MAP[size]}
        disabled={disabled || readOnly || hasOneCountry}
        className="superui-phone-input__country-btn"
        type="button"
        aria-label={labels.countryCode(country, dialCode)}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={handleButtonKeyDown}
        endEnhancer={<KeyboardArrowDownIcon />}
      >
        {/* Keeps the plus sign in front in right-to-left pages. */}
        <span dir="ltr">{dialCode}</span>
      </Button>
      {isOpen && (
        <CountryMenu
          id={menuId}
          country={country}
          countries={shown}
          labels={labels}
          buttonRef={buttonRef}
          onChoose={chooseCountry}
          onClose={closeMenu}
        />
      )}
      <input
        ref={ref}
        id={id}
        type="tel"
        name={name}
        inputMode="tel"
        value={getDigits(value ?? ownValue)}
        onChange={handleInputChange}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        placeholder={placeholder}
        aria-required={required ? true : undefined}
        aria-invalid={error ? true : undefined}
        aria-disabled={disabled ? true : undefined}
        aria-label={labelledBy ? undefined : (ariaLabel ?? labels.phoneNumber)}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        className={`superui-phone-input__input superui-phone-input__input--${sizeClass}`}
      />
      <FormValue name={countryName} value={country} disabled={disabled} />
      {trailingIcon && (
        <span className="superui-phone-input__trailing-icon" aria-hidden="true">
          {trailingIcon}
        </span>
      )}
    </div>
  );
});

export { PhoneInput };
export default PhoneInput;
