import { useState, type ChangeEvent, type KeyboardEvent } from 'react';
import { useAnnouncer } from '../announcer';

/** What reading the text gave: a value, or why it isn't one. */
export type Reading<Value> = { value: Value } | { error: string };

interface TypedTextOptions<Value> {
  value: Value | null;
  format: (value: Value) => string;
  read: (text: string) => Reading<Value>;
  onCommit: (value: Value | null) => void;
}

/**
 * The text of a field that people type a date or time in. It is read when they leave the field
 * or press Enter, so that nothing complains while they type.
 */
export function useTypedText<Value>({ value, format, read, onCommit }: TypedTextOptions<Value>) {
  /* What people type. Null shows the value. */
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState('');
  const announce = useAnnouncer();
  const shown = value === null ? '' : format(value);

  const reset = () => {
    setDraft(null);
    setError('');
  };

  /* A value from the calendar, the list or the app takes the place of the text. */
  const [lastShown, setLastShown] = useState(shown);
  if (shown !== lastShown) {
    setLastShown(shown);
    reset();
  }

  /** Gives false when the text can't be read. */
  const commit = (): boolean => {
    if (draft === null) return true;
    if (draft === shown) {
      reset();
      return true;
    }
    const reading = draft.trim() ? read(draft) : null;
    if (reading && 'error' in reading) {
      if (reading.error !== error) announce(reading.error);
      setError(reading.error);
      return false;
    }
    reset();
    onCommit(reading && reading.value);
    return true;
  };

  return {
    error,
    reset,
    isEmpty: draft === null ? !shown : !draft,
    inputProps: {
      value: draft ?? shown,
      autoComplete: 'off',
      onChange: (event: ChangeEvent<HTMLInputElement>) => {
        setDraft(event.target.value);
        setError('');
      },
      onBlur: () => void commit(),
      onKeyDown: (event: KeyboardEvent) => {
        /* Enter also sends a form, but not with text that is wrong. */
        if (event.key === 'Enter' && !commit()) event.preventDefault();
      },
    },
  };
}
