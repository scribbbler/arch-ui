import React, {
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { ArrowUpwardIcon } from '@superuikit/icons/ArrowUpwardIcon';
import { StopIcon } from '@superuikit/icons/StopIcon';
import { useAnnouncer } from '../announcer';
import { AiChatFocusContext } from '../ai-chat-focus/chatFocus';
import { Button } from '../Button';
import { useFieldFocus } from '../field-focus/fieldFocus';
import { useFormReset } from '../field/useFormReset';
import { VisuallyHidden } from '../VisuallyHidden';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type AiPromptLabels } from './AiPrompt.labels';
import './AiPrompt.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface AiPromptProps
  extends Omit<
    React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    'value' | 'defaultValue' | 'onChange' | 'children' | 'rows'
  > {
  /** What people can ask, such as "Ask about orders or invoices". */
  label: string;
  /** Hides the label on screen, when a heading close by says the same. Defaults to false. */
  isLabelHidden?: boolean;
  /** Called with the message, without spaces around it. The box is then emptied. */
  onSend: (message: string) => void;
  /** The text, if your app keeps it. */
  value?: string;
  /** The text at the start, if the box keeps it itself. */
  defaultValue?: string;
  /** Called with the new text on every change, and with an empty text after sending. */
  onChange?: (value: string) => void;
  /** An answer is on its way. Shows Stop in place of Send. Defaults to false. */
  isWorking?: boolean;
  /** Called when people press Stop. */
  onStop?: () => void;
  /** A short reminder under the box, such as "AI can make mistakes". */
  note?: React.ReactNode;
  /** Turns off the box and the button. Defaults to false. */
  disabled?: boolean;
  /** Replaces the built-in words. */
  labels?: Partial<AiPromptLabels>;
}

/** Enter that ends a word in Japanese, Chinese or Korean input. Safari only says so with the old key code. */
const isComposing = (event: React.KeyboardEvent) => event.nativeEvent.isComposing || event.keyCode === 229;

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * AiPrompt
 *
 * The message box of a conversation with AI. Enter sends, Shift+Enter adds a line.
 *
 * @example
 * <AiPrompt label="Ask about orders or invoices" onSend={ask} isWorking={isWorking} onStop={stop} />
 */
const AiPrompt = forwardRef<HTMLTextAreaElement, AiPromptProps>(function AiPrompt(
  {
    label,
    isLabelHidden = false,
    onSend,
    value,
    defaultValue = '',
    onChange,
    isWorking = false,
    onStop,
    note,
    disabled = false,
    labels,
    className,
    id: idProp,
    onKeyDown,
    'aria-describedby': describedBy,
    ...rest
  },
  ref
) {
  const words = useWords('aiPrompt', DEFAULT_LABELS, labels);
  const autoId = useId();
  const id = idProp ?? autoId;
  const [innerValue, setInnerValue] = useState(defaultValue);
  const text = value ?? innerValue;
  const isEmpty = !text.trim();
  const canStop = isWorking && Boolean(onStop);

  const [isWaiting, setIsWaiting] = useState(false);
  if (isWaiting && !isWorking) setIsWaiting(false);

  const announce = useAnnouncer();
  const chat = useContext(AiChatFocusContext);
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  /** A tap on the button while the box had no focus, so the on-screen keyboard is closed. */
  const isQuietTapRef = useRef(false);
  useFieldFocus(boxRef);
  useFormReset(boxRef, () => setInnerValue(defaultValue));
  useImperativeHandle(ref, () => boxRef.current as HTMLTextAreaElement);

  /* Tells the conversation where the message box is. */
  useEffect(() => {
    if (!chat) return undefined;
    chat.prompt.current = boxRef.current;
    return () => {
      chat.prompt.current = null;
    };
  }, [chat]);

  /* After a tap, the on-screen keyboard stays as it was: open or closed. */
  const focusBack = useCallback(() => {
    const target = isQuietTapRef.current ? chat?.log.current : boxRef.current;
    target?.focus({ preventScroll: true });
  }, [chat]);

  /* The answer came while Stop had focus. Send may be off now, and would lose it. */
  useEffect(() => {
    if (!canStop) return undefined;
    const button = buttonRef.current;
    return () => {
      if (button && button === document.activeElement) focusBack();
    };
  }, [canStop, focusBack]);

  const change = (next: string) => {
    if (value === undefined) setInnerValue(next);
    onChange?.(next);
  };

  const send = () => {
    if (isEmpty || disabled) return;
    if (isWorking) {
      setIsWaiting(true);
      announce(words.wait);
      return;
    }
    onSend(text.trim());
    change('');
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== 'Enter' || event.shiftKey || event.altKey) return;
    if (isComposing(event)) return;
    event.preventDefault();
    if (!event.repeat) send();
  };

  const handleClick = (event: React.MouseEvent) => {
    if (canStop) {
      /* Not the second half of a double-click on Send. */
      if (event.detail < 2) onStop?.();
    } else {
      send();
    }
    focusBack();
  };

  const buttonProps = {
    ref: buttonRef,
    onClick: handleClick,
    onPointerDown: (event: React.PointerEvent) => {
      isQuietTapRef.current = event.pointerType === 'touch' && document.activeElement !== boxRef.current;
    },
    onKeyDown: () => {
      isQuietTapRef.current = false;
    },
  };

  const showsNote = Boolean(note) || isWaiting;

  return (
    <div className={['superui-ai-prompt', className].filter(Boolean).join(' ')}>
      {isLabelHidden ? (
        <VisuallyHidden>
          <label htmlFor={id}>{label}</label>
        </VisuallyHidden>
      ) : (
        <label htmlFor={id} className="superui-ai-prompt__label">
          {label}
        </label>
      )}
      <div className={['superui-ai-prompt__box', disabled && 'superui-ai-prompt__box--disabled'].filter(Boolean).join(' ')}>
        <div className="superui-ai-prompt__field">
          {/* The same text again, unseen. It makes the box as tall as its text. */}
          <div className="superui-ai-prompt__size" aria-hidden="true" dir="auto">
            {`${text || rest.placeholder || ''}\u200b`}
          </div>
          <textarea
            dir="auto"
            enterKeyHint="send"
            {...rest}
            ref={boxRef}
            id={id}
            rows={1}
            value={text}
            disabled={disabled}
            aria-describedby={[describedBy, showsNote && `${id}-note`].filter(Boolean).join(' ') || undefined}
            className="superui-ai-prompt__input"
            onChange={(event) => change(event.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        {canStop ? (
          <Button
            key="button"
            {...buttonProps}
            kind="secondary"
            startEnhancer={<StopIcon filled />}
            disabled={disabled}
          >
            {words.stop}
          </Button>
        ) : (
          <Button
            key="button"
            {...buttonProps}
            shape="square"
            className="superui-ai-prompt__send"
            startEnhancer={<ArrowUpwardIcon />}
            aria-label={words.send}
            disabled={disabled || isEmpty || isWorking}
          />
        )}
      </div>
      {showsNote && (
        <div id={`${id}-note`} className="superui-ai-prompt__note">
          {isWaiting ? <strong className="superui-ai-prompt__wait">{words.wait}</strong> : note}
        </div>
      )}
    </div>
  );
});

export { AiPrompt };
export default AiPrompt;
