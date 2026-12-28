import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { Input } from '../Input';
import { useTopLayer } from '../top-layer/useTopLayer';
import { searchCountries, type Country } from './countries';
import type { PhoneInputLabels } from './PhoneInput.labels';
import '../page-styles/pageStyles.css';

/* The menu behind the country button of PhoneInput. Not part of the public API. */

interface CountryMenuProps {
  id: string;
  /** Two-letter code of the chosen country. */
  country: string;
  /** What people can choose from. */
  countries: Country[];
  labels: PhoneInputLabels;
  /** The button that opened the menu. It gets focus back when the menu closes. */
  buttonRef: React.RefObject<HTMLButtonElement | null>;
  onChoose: (country: string) => void;
  onClose: () => void;
}

export function CountryMenu({ id, country, countries: all, labels, buttonRef, onChoose, onClose }: CountryMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const activeRef = useRef<HTMLLIElement>(null);
  const popover = useTopLayer(menuRef, true);

  const [search, setSearch] = useState('');
  const countries = useMemo(() => searchCountries(search, country, all), [search, country, all]);
  /* The row the arrow keys are on. Focus stays in the search field. */
  const [activeIndex, setActiveIndex] = useState(() =>
    Math.max(countries.findIndex(({ code }) => code === country), 0)
  );

  const listId = `${id}-list`;
  const messageId = `${id}-message`;
  const hasResults = countries.length > 0;

  /* After useTopLayer, because nothing in the menu can get focus before it shows. */
  useLayoutEffect(() => searchRef.current?.focus({ preventScroll: true }), []);

  useEffect(() => {
    activeRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [activeIndex, countries]);

  const closeAndReturn = () => {
    buttonRef.current?.focus();
    onClose();
  };

  /* The button takes focus first. The browser then moves it to what was clicked. */
  useEffect(() => {
    const handlePress = (event: MouseEvent) => {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || buttonRef.current?.contains(target)) return;
      buttonRef.current?.focus();
      onClose();
    };
    document.addEventListener('mousedown', handlePress);
    return () => document.removeEventListener('mousedown', handlePress);
  }, [buttonRef, onClose]);

  const choose = (code: string) => {
    onChoose(code);
    closeAndReturn();
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    /* While someone composes a character, the keys belong to that. */
    if (event.nativeEvent.isComposing) return;

    if (event.key === 'Tab') {
      /* The menu goes at once, so Tab moves on from the button: forward to the number,
         and back to the button itself. */
      event.stopPropagation();
      if (event.shiftKey) event.preventDefault();
      flushSync(closeAndReturn);
      return;
    }
    if (event.key === 'Escape') {
      /* Close only the menu, not a dialog around it. */
      event.preventDefault();
      event.stopPropagation();
      closeAndReturn();
      return;
    }
    if (event.key === 'Enter') {
      /* Never sends a form around it. */
      event.preventDefault();
      if (countries[activeIndex]) choose(countries[activeIndex].code);
      return;
    }

    const last = countries.length - 1;
    const targets: Record<string, number> = {
      ArrowDown: Math.min(activeIndex + 1, last),
      ArrowUp: Math.max(activeIndex - 1, 0),
      Home: 0,
      End: last,
    };
    if (!(event.key in targets) || event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    if (hasResults) setActiveIndex(targets[event.key]);
  };

  /* Close when focus moves out in another way than Tab or a click. */
  const handleBlur = (event: React.FocusEvent) => {
    const next = event.relatedTarget;
    if (next && !menuRef.current?.contains(next) && next !== buttonRef.current) onClose();
  };

  return (
    <div
      ref={menuRef}
      id={id}
      role="dialog"
      aria-label={labels.countryMenu}
      className="superui-phone-input__menu superui-popup superui-popup--list"
      popover={popover}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
    >
      <div className="superui-phone-input__search">
        {/* Everything a FormControl around the phone field would set is set here, because
            that is meant for the number. */}
        <Input
          ref={searchRef}
          id={`${id}-search`}
          size="small"
          leftElement={<SearchIcon />}
          role="combobox"
          aria-label={labels.searchCountries}
          placeholder={labels.searchCountries}
          aria-expanded={hasResults}
          aria-controls={hasResults ? listId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={hasResults ? `${listId}-${activeIndex}` : undefined}
          aria-describedby={messageId}
          aria-invalid={false}
          required={false}
          disabled={false}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setActiveIndex(0);
          }}
        />
      </div>
      {hasResults && (
        <ul
          id={listId}
          role="listbox"
          aria-label={labels.countryList}
          className="superui-phone-input__countries"
          /* Some browsers make a scrollable list a tab stop */
          tabIndex={-1}
          /* Keeps focus in the search field when the list is clicked */
          onMouseDown={(event) => event.preventDefault()}
        >
          {countries.map(({ code, name, dialCode }, index) => (
            <li
              key={code}
              ref={index === activeIndex ? activeRef : undefined}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={code === country}
              className={[
                'superui-phone-input__country',
                code === country && 'superui-phone-input__country--selected',
                index === activeIndex && 'superui-phone-input__country--active',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => choose(code)}
            >
              <span className="superui-phone-input__country-name">{name}</span>{' '}
              <span dir="ltr" className="superui-phone-input__country-code">
                {dialCode}
              </span>
            </li>
          ))}
        </ul>
      )}
      {/* Always there, so that screen readers announce the text when it appears. */}
      <p id={messageId} role="status" className="superui-phone-input__no-countries">
        {hasResults ? '' : labels.noCountries}
      </p>
    </div>
  );
}
