import { useState } from 'react';

/* Not part of the public API. See decisions/0036-share-field-behavior.md. */

/** Empties a field when an app that kept its value sets it back to undefined. */
export function useClearWithParent(value: unknown, clear: () => void) {
  const isControlled = value !== undefined;
  const [wasControlled, setWasControlled] = useState(isControlled);
  if (wasControlled !== isControlled) {
    setWasControlled(isControlled);
    if (!isControlled) clear();
  }
}
