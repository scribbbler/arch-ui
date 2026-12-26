import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { ChangeEvent, ChangeEventHandler } from 'react';
import { applyMask, getCaret, isMaskComplete, isNumeric, readEdit, removeMask } from './mask';
import type { InputMask } from './mask';
import { useClearWithParent } from '../field/useClearWithParent';
import { useFormReset } from '../field/useFormReset';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface UseInputMaskOptions {
  /** The format, such as `00/00/0000`. See InputMask. */
  mask: InputMask;
  /** What was typed, without the format. Leave it out to let the hook keep it. */
  value?: string;
  /** The text to start with, when you don't pass `value`. */
  defaultValue?: string;
  /** Called with what was typed, without the format. */
  onChange?: (value: string) => void;
}

export interface InputMaskFieldProps {
  value: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
  inputMode?: 'numeric';
}

export interface UseInputMaskResult {
  /** Give these to the field: `<Input {...field} />`. */
  field: InputMaskFieldProps;
  /** What was typed, without the format. */
  value: string;
  /** Whether every place in the mask is filled. */
  isComplete: boolean;
}

/* ─── Hook ───────────────────────────────────────────────────────────────────── */

/**
 * Formats a text field while someone types, and keeps the cursor where they left it.
 *
 * @example
 * const date = useInputMask({ mask: '00/00/0000', value, onChange: setValue });
 * <Input {...date.field} />
 */
export function useInputMask({
  mask,
  value,
  defaultValue = '',
  onChange,
}: UseInputMaskOptions): UseInputMaskResult {
  const [ownValue, setOwnValue] = useState(defaultValue);
  useClearWithParent(value, () => setOwnValue(''));
  /* The field people type in. Until they do, there is nothing to put back. */
  const fieldRef = useRef<HTMLInputElement | null>(null);
  useFormReset(fieldRef, () => setOwnValue(defaultValue));
  const plain = removeMask(value ?? ownValue, mask);
  const text = applyMask(plain, mask);

  /* React puts the cursor at the end when the text is not what was typed. A new object for
     each edit, so the cursor is put back even when the text stays the same. */
  const [edit, setEdit] = useState<{ input: HTMLInputElement; caret: number } | null>(null);
  const lastEdit = useRef(edit);
  useLayoutEffect(() => {
    if (!edit || edit === lastEdit.current) return;
    lastEdit.current = edit;
    /* Number and email fields don't tell where the cursor is, and can't be told. */
    if (
      edit.input.selectionStart !== null &&
      edit.input.ownerDocument.activeElement === edit.input
    ) {
      edit.input.setSelectionRange(edit.caret, edit.caret);
    }
  }, [edit]);

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const input = event.currentTarget;
      fieldRef.current = input;
      const caret = input.selectionStart ?? input.value.length;
      const inputType = (event.nativeEvent as InputEvent | undefined)?.inputType;
      const next = readEdit(input.value, caret, mask);

      /* Typing into a full field would push the last character out. */
      if (next.isFull && inputType === 'insertText') {
        const typed = Math.max(caret - 1, 0);
        setEdit({ input, caret: Math.min(typed, text.length) });
        return;
      }

      setEdit({
        input,
        caret: getCaret(next.plain, next.before, next.parts, inputType === 'deleteContentForward'),
      });
      if (next.plain === plain) return;
      setOwnValue(next.plain);
      onChange?.(next.plain);
    },
    [mask, onChange, plain, text]
  );

  return {
    field: {
      value: text,
      onChange: handleChange,
      ...(isNumeric(mask) && { inputMode: 'numeric' as const }),
    },
    value: plain,
    isComplete: isMaskComplete(plain, mask),
  };
}
