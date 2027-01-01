import { useState } from 'react';

/**
 * What people choose in an open calendar with an Apply button. The app hears about it when they
 * press the button. Without one, every choice is a change.
 */
export function useDraft<Value>(
  value: Value,
  onChange: (value: Value) => void,
  { needsApply, isOpen, popupKey }: { needsApply: boolean; isOpen: boolean; popupKey: number }
): [Value, (value: Value) => void] {
  const [draft, setDraft] = useState(value);
  /* The calendar starts from the value each time it opens. */
  const [startedFor, setStartedFor] = useState(0);
  const isNew = isOpen && startedFor !== popupKey;
  if (isNew) {
    setStartedFor(popupKey);
    setDraft(value);
  }
  if (!needsApply) return [value, onChange];
  return [isOpen && !isNew ? draft : value, setDraft];
}
