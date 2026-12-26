import React, { forwardRef, useId, useRef, useState } from 'react';
import { CheckIcon } from '@superuikit/icons/CheckIcon';
import { ThumbDownIcon } from '@superuikit/icons/ThumbDownIcon';
import { ThumbUpIcon } from '@superuikit/icons/ThumbUpIcon';
import { useAnnouncer } from '../announcer';
import { Button } from '../Button';
import { Textarea } from '../Textarea';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type AiFeedbackLabels } from './AiFeedback.labels';
import './AiFeedback.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type AiFeedbackValue = 'up' | 'down';

export interface AiFeedbackProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'onChange' | 'children'> {
  /** The rating, if your app keeps it. `null` is no rating. */
  value?: AiFeedbackValue | null;
  /** The rating at the start, if the component keeps it itself. */
  defaultValue?: AiFeedbackValue | null;
  /** Called with the new rating, or `null` when people take it back. */
  onChange?: (value: AiFeedbackValue | null) => void;
  /** Called with the comment and the rating. Without it there is no comment box. */
  onComment?: (comment: string, value: AiFeedbackValue) => void;
  /** Turns off both thumbs. Defaults to false. */
  disabled?: boolean;
  /** Replaces the built-in words. */
  labels?: Partial<AiFeedbackLabels>;
}

const THUMBS = [
  { thumb: 'up', Icon: ThumbUpIcon },
  { thumb: 'down', Icon: ThumbDownIcon },
] as const;

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * AiFeedback
 *
 * Asks if an answer helped, with thumbs up and down and an optional comment.
 *
 * @example
 * <AiMessage actions={<AiFeedback onChange={saveRating} onComment={saveComment} />}>{answer}</AiMessage>
 */
const AiFeedback = forwardRef<HTMLDivElement, AiFeedbackProps>(function AiFeedback(
  { value, defaultValue = null, onChange, onComment, disabled = false, labels, className, ...rest },
  ref
) {
  const words = useWords('aiFeedback', DEFAULT_LABELS, labels);
  const id = useId();
  const announce = useAnnouncer();
  const [innerValue, setInnerValue] = useState<AiFeedbackValue | null>(defaultValue);
  const rating = value === undefined ? innerValue : value;
  const [step, setStep] = useState<'rate' | 'comment' | 'thanks'>('rate');
  const [comment, setComment] = useState('');
  const thumbsRef = useRef<HTMLDivElement>(null);

  const rate = (thumb: AiFeedbackValue) => {
    const next = rating === thumb ? null : thumb;
    if (value === undefined) setInnerValue(next);
    onChange?.(next);
    if (!next) {
      setStep('rate');
    } else if (onComment && step === 'rate') {
      setStep('comment');
      announce(words.commentPossible);
    } else if (!onComment) {
      setStep('thanks');
      announce(words.thanks);
    }
  };

  /* The buttons here are about to go, so focus goes back to the chosen thumb. */
  const finish = () => {
    thumbsRef.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
    setComment('');
    setStep('thanks');
    announce(words.thanks);
  };

  const sendComment = () => {
    const text = comment.trim();
    if (text && rating) onComment?.(text, rating);
    finish();
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== 'Escape' || event.nativeEvent.isComposing) return;
    /* Leaves a dialog around it open. See decision record 0016. */
    event.preventDefault();
    finish();
  };

  return (
    <div
      role="group"
      aria-labelledby={`${id}-question`}
      {...rest}
      ref={ref}
      className={['superui-ai-feedback', className].filter(Boolean).join(' ')}
    >
      <div ref={thumbsRef} className="superui-ai-feedback__row">
        <span id={`${id}-question`} className="superui-ai-feedback__question">
          {words.question}
        </span>
        {THUMBS.map(({ thumb, Icon }) => (
          <button
            key={thumb}
            type="button"
            className="superui-ai-feedback__thumb"
            aria-label={words[thumb]}
            title={words[thumb]}
            aria-pressed={rating === thumb}
            disabled={disabled}
            onClick={() => rate(thumb)}
          >
            <Icon filled={rating === thumb} />
          </button>
        ))}
        {step === 'thanks' && rating && (
          <span className="superui-ai-feedback__thanks">
            <CheckIcon />
            {words.thanks}
          </span>
        )}
      </div>
      {step === 'comment' && rating && onComment && (
        <div className="superui-ai-feedback__form" onKeyDown={handleKeyDown}>
          <label htmlFor={`${id}-comment`} className="superui-ai-feedback__label">
            {rating === 'up' ? words.commentUp : words.commentDown}
          </label>
          <Textarea
            id={`${id}-comment`}
            dir="auto"
            rows={2}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
          />
          <div className="superui-ai-feedback__buttons">
            <Button size="compact" disabled={!comment.trim()} onClick={sendComment}>
              {words.send}
            </Button>
            <Button kind="tertiary" size="compact" onClick={finish}>
              {words.cancel}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
});

export { AiFeedback };
export default AiFeedback;
