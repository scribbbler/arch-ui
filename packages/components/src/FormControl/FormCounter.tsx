import { forwardRef, useEffect, useRef } from 'react';
import { useAnnouncer } from '../announcer';
import { VisuallyHidden } from '../VisuallyHidden';
import { useWords } from '../Locale/useWords';
import { useFormMessage } from './FormControl';
import { DEFAULT_FORM_COUNTER_LABELS, type FormCounterLabels } from './FormControl.labels';

export interface FormCounterProps {
  /** How many characters there are now. */
  count: number;
  /** How many fit. People can type more, so they can shorten it later. */
  max: number;
  /**
   * How many may be left before a screen reader says the number. Defaults to a tenth of `max`.
   */
  announceFrom?: number;
  /** Words for people who use a screen reader. */
  labels?: Partial<FormCounterLabels>;
  className?: string;
}

/** People hear the number when they stop typing, not after each letter. */
const PAUSE = 1000;

/**
 * FormCounter
 *
 * Shows how much of the room is used, such as 12/80. It turns red when the text is too long.
 * Set `invalid` on the FormControl too, so that people can't miss it.
 *
 * @example
 * <FormControl invalid={bio.length > 80}>
 *   <FormLabel endContent={<FormCounter count={bio.length} max={80} />}>About you</FormLabel>
 *   <Textarea value={bio} onChange={(e) => setBio(e.target.value)} />
 * </FormControl>
 */
const FormCounter = forwardRef<HTMLDivElement, FormCounterProps>(function FormCounter(
  { count, max, announceFrom = Math.ceil(max / 10), labels: labelsProp, className },
  ref
) {
  const labels = useWords('formCounter', DEFAULT_FORM_COUNTER_LABELS, labelsProp);
  const left = max - count;
  const isOver = left < 0;
  const message = isOver ? labels.over(-left) : labels.left(left);
  const isClose = left <= announceFrom;

  const id = useFormMessage('count');
  const announce = useAnnouncer();
  const lastCount = useRef(count);
  useEffect(() => {
    if (count === lastCount.current) return undefined;
    const timer = setTimeout(() => {
      lastCount.current = count;
      if (isClose) announce(message);
    }, PAUSE);
    return () => clearTimeout(timer);
  }, [announce, count, isClose, message]);

  const classes = ['superui-form-counter', isOver && 'superui-form-counter--over', className];

  return (
    <div ref={ref} id={id} className={classes.filter(Boolean).join(' ')}>
      <span aria-hidden="true">
        {count}/{max}
      </span>
      <VisuallyHidden>{message}</VisuallyHidden>
    </div>
  );
});

export { FormCounter };
