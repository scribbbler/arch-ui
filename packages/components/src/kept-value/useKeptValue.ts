import { useState } from 'react';

/* Not part of the public API. */

/**
 * The value of the app, or else one that the component remembers. An app that takes its value
 * away wants the field `empty`, and not the last value again. The third function goes back to the
 * default value without telling the app, as a form that is reset does.
 */
export function useKeptValue<Value>(
  value: Value | undefined,
  defaultValue: Value,
  onChange: ((value: Value) => void) | undefined,
  empty: Value
): [Value, (value: Value) => void, () => void] {
  const [kept, setKept] = useState(defaultValue);
  const isControlled = value !== undefined;
  const [wasControlled, setWasControlled] = useState(isControlled);
  if (wasControlled !== isControlled) {
    setWasControlled(isControlled);
    if (!isControlled) setKept(empty);
  }
  return [
    isControlled ? value : wasControlled ? empty : kept,
    (next) => {
      setKept(next);
      onChange?.(next);
    },
    () => setKept(defaultValue),
  ];
}
