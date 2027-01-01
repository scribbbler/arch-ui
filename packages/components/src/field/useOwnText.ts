import { useState, type RefObject } from 'react';
import { useClearWithParent } from './useClearWithParent';
import { useFormReset } from './useFormReset';

/* Not part of the public API. See decisions/0036-share-field-behavior.md. */

type Text = string | number | readonly string[];

/**
 * The text of an `<input>` or `<textarea>`. The browser keeps it until the app gives a value.
 * From then on it is kept here, so that the field empties when the app takes its value away.
 */
export function useOwnText(
  fieldRef: RefObject<HTMLInputElement | HTMLTextAreaElement | null>,
  value: Text | undefined,
  defaultValue: Text | undefined
) {
  const startText = String(defaultValue ?? '');
  const [ownText, setOwnText] = useState(startText);
  const [isKept, setIsKept] = useState(false);
  if (value !== undefined && !isKept) setIsKept(true);
  useClearWithParent(value, () => setOwnText(''));
  useFormReset(fieldRef, () => setOwnText(isKept ? startText : (fieldRef.current?.value ?? '')));

  return {
    /** What people see in the field. */
    text: String(value ?? ownText),
    setOwnText,
    /** Back to the start, for a field that goes away while it loads. */
    startOver: () => {
      if (ownText !== startText) setOwnText(startText);
    },
    /** Give these to the element. */
    textProps: isKept || value !== undefined ? { value: value ?? ownText } : { defaultValue },
  };
}
