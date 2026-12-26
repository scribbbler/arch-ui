import React, { forwardRef } from 'react';
import { SearchIcon } from '@superuikit/icons/SearchIcon';
import { clearField } from '../field/clearField';
import { useField } from '../field/useField';
import { Input, type InputProps } from '../Input';
import { useWords } from '../Locale/useWords';
import { DEFAULT_SEARCH_FIELD_LABELS, type SearchFieldLabels } from './SearchField.labels';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface SearchFieldProps
  extends Omit<InputProps, 'type' | 'leftElement' | 'clearable' | 'revealable' | 'labels'> {
  /**
   * Called with Enter, and with '' when the field becomes empty. The spaces around the text
   * are gone. For results while people type, use `onChange`.
   */
  onSearch?: (text: string) => void;
  /**
   * Lets screen readers jump to the search. Turn it off for a search inside something else, such
   * as a list in a panel. Defaults to true.
   */
  isLandmark?: boolean;
  /** Words to translate or change. */
  labels?: Partial<SearchFieldLabels>;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * SearchField
 *
 * A field to search with. It has a magnifying glass and a clear button. Enter searches, and
 * Escape empties it.
 *
 * @example
 * <SearchField aria-label="Search classes" value={text} onChange={(event) => setText(event.target.value)} />
 */
const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(
  { onSearch, isLandmark = true, labels: labelsProp, placeholder, className, onChange, onKeyDown, ...rest },
  ref
) {
  const labels = useWords('searchField', DEFAULT_SEARCH_FIELD_LABELS, labelsProp);
  const { 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy } = rest;
  const { labelledBy } = useField({ id: rest.id, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy });
  const name = ariaLabel ?? (labelledBy ? undefined : labels.search);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(event);
    if (event.target.value === '') onSearch?.('');
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    /* While someone composes a character, the keys belong to that. */
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    const field = event.currentTarget;
    if (event.key === 'Enter' && !field.readOnly) {
      onSearch?.(field.value.trim());
    } else if (event.key === 'Escape' && field.value && !field.readOnly) {
      /* Only the field, not a dialog around it. */
      event.preventDefault();
      event.stopPropagation();
      clearField(field);
    }
  };

  return (
    <div
      className={['superui-search-field', className].filter(Boolean).join(' ')}
      /* Several searches on a page need names of their own. */
      {...(isLandmark && { role: 'search', 'aria-label': ariaLabel, 'aria-labelledby': labelledBy })}
    >
      <Input
        autoComplete="off"
        enterKeyHint="search"
        {...rest}
        ref={ref}
        type="search"
        clearable
        leftElement={<SearchIcon />}
        labels={{ clear: labels.clear, loading: labels.loading }}
        aria-label={name}
        placeholder={placeholder ?? name ?? labels.search}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
      />
    </div>
  );
});

export { SearchField };
export default SearchField;
