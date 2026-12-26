import { useState } from 'react';

/**
 * The value of the app, or else one that the component remembers. An app that takes its value
 * away wants the field `empty`, and not the last value again.
 */
export function useKeptValue<Value>(
  value: Value | undefined,
  defaultValue: Value,
  onChange: ((value: Value) => void) | undefined,
  empty: Value
): [Value, (value: Value) => void] {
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
  ];
}
