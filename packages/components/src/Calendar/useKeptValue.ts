import { useState } from 'react';

/** The value of the app, or else one that the component remembers. */
export function useKeptValue<Value>(
  value: Value | undefined,
  defaultValue: Value,
  onChange?: (value: Value) => void
): [Value, (value: Value) => void] {
  const [kept, setKept] = useState(defaultValue);
  return [
    value === undefined ? kept : value,
    (next) => {
      setKept(next);
      onChange?.(next);
    },
  ];
}
