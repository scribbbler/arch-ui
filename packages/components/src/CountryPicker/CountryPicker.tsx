import { forwardRef, useMemo, useState } from 'react';
import { Combobox, type ComboboxProps } from '../Combobox';
import { useLanguage } from '../language/useLanguage';
import { getCountries, searchCountries } from '../PhoneInput/countries';
import { useWords } from '../Locale/useWords';
import { COUNTRY_PICKER_WORDS } from './CountryPicker.labels';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface CountryPickerProps
  extends Omit<
    ComboboxProps,
    | 'options'
    | 'value'
    | 'defaultValue'
    | 'onChange'
    | 'inputValue'
    | 'onInputChange'
    | 'filterOptions'
    | 'multi'
    | 'creatable'
    | 'onCreate'
    | 'loadError'
  > {
  /** ISO 2-letter code of the country, or '' for none. Leave it out to let the field keep it. */
  value?: string;
  /** The country to start with, when you don't pass `value`. */
  defaultValue?: string;
  /** Called with the ISO 2-letter code, or with '' when people clear it. */
  onChange?: (country: string) => void;
  /** The language of the names, such as 'fr'. Defaults to the `lang` of the page. */
  locale?: string;
  /** Only these countries, as ISO 2-letter codes. Defaults to all. */
  countries?: string[];
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * CountryPicker
 *
 * A field for a country. People find one by a part of its name, its English name or a short name
 * such as UK. The value is the ISO 2-letter code.
 *
 * @example
 * <CountryPicker aria-label="Country" value={country} onChange={setCountry} />
 */
const CountryPicker = forwardRef<HTMLDivElement, CountryPickerProps>(function CountryPicker(
  { value, onChange, locale: givenLocale, countries, ...rest },
  ref
) {
  const { placeholder } = useWords('countryPicker', COUNTRY_PICKER_WORDS);
  const [search, setSearch] = useState('');
  const locale = useLanguage(givenLocale);
  const codes = countries?.join();
  const options = useMemo(() => {
    const all = getCountries(locale, codes?.split(','));
    /* Digits are a dial code there, which means nothing here. */
    const found = /\d/.test(search) ? [] : searchCountries(search, undefined, all);
    return found.map(({ code, name }) => ({ id: code, label: name }));
  }, [locale, codes, search]);

  return (
    <Combobox
      placeholder={placeholder}
      {...rest}
      ref={ref}
      options={options}
      filterOptions={false}
      onInputChange={setSearch}
      value={value}
      onChange={(next) => onChange?.(next as string)}
    />
  );
});

export { CountryPicker };
export default CountryPicker;
