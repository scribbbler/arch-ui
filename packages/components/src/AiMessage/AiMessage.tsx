import React, { forwardRef, useContext, useEffect, useId, useImperativeHandle, useRef } from 'react';
import { ErrorIcon } from '@superuikit/icons/ErrorIcon';
import { InfoIcon } from '@superuikit/icons/InfoIcon';
import { WarningIcon } from '@superuikit/icons/WarningIcon';
import { useAnnouncer } from '../announcer';
import { AiChatFocusContext, moveChatFocus } from '../ai-chat-focus/chatFocus';
import { Button } from '../Button';
import { VisuallyHidden } from '../VisuallyHidden';
import { useWords } from '../Locale/useWords';
import { AiLabel } from './AiLabel';
import { DEFAULT_LABELS, type AiMessageLabels } from './AiMessage.labels';
import { readContent } from './readContent';
import './AiMessage.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export type AiMessageStatus =
  | 'sending'
  | 'thinking'
  | 'streaming'
  | 'done'
  | 'stopped'
  | 'failed'
  | 'unsure'
  | 'cannotHelp';

export interface AiMessageProps extends Omit<React.HTMLAttributes<HTMLElement>, 'children'> {
  /** Who wrote it. Defaults to 'ai'. */
  from?: 'person' | 'ai';
  /** The name of the assistant, or of the person when several people take part. */
  name?: string;
  /**
   * How it is going. Keep one message from 'thinking' to 'done', with the same key.
   * 'sending', 'done' and 'failed' also work for a person. Defaults to 'done'.
   */
  status?: AiMessageStatus;
  /**
   * The message. A string keeps its line breaks. Pass React content for anything richer,
   * never HTML from a model. See decisions/0028-pass-ai-answers-as-ready-content.md.
   */
  children?: React.ReactNode;
  /** Replaces the words of the note under 'stopped', 'failed', 'unsure' and 'cannotHelp'. */
  note?: React.ReactNode;
  /** Where the answer comes from, usually an AiSourceList. Shows when the answer is finished. */
  sources?: React.ReactNode;
  /** What people can do with it, such as AiFeedback. Shows when the answer is finished. */
  actions?: React.ReactNode;
  /** Shows a Try again button under 'stopped' and 'failed'. */
  onRetry?: (event: React.MouseEvent) => void;
  /**
   * Tells people who use a screen reader when an answer starts and when it is finished.
   * Defaults to true.
   */
  isAnnounced?: boolean;
  /** Replaces the built-in words. */
  labels?: Partial<AiMessageLabels>;
}

const NOTE_ICONS: Partial<Record<AiMessageStatus, React.ReactNode>> = {
  failed: <ErrorIcon filled />,
  unsure: <WarningIcon filled />,
  cannotHelp: <InfoIcon filled />,
};

const isOnItsWay = (status: AiMessageStatus | null) => status === 'thinking' || status === 'streaming';

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * AiMessage
 *
 * One message in a conversation with AI: a question from a person, or an answer.
 *
 * @example
 * <AiMessage from="person">Which plan is best for a small team?</AiMessage>
 * <AiMessage name="Help assistant" status={status} onRetry={askAgain}>{answer}</AiMessage>
 */
const AiMessage = forwardRef<HTMLElement, AiMessageProps>(function AiMessage(
  {
    from = 'ai',
    name,
    status = 'done',
    children,
    note,
    sources,
    actions,
    onRetry,
    isAnnounced = true,
    labels,
    className,
    ...rest
  },
  ref
) {
  const words = useWords('aiMessage', DEFAULT_LABELS, labels);
  const isPerson = from === 'person';
  const isBusy = isOnItsWay(status) || status === 'sending';
  const hasContent = React.Children.toArray(children).some((child) => child !== '');

  const id = useId();
  const chat = useContext(AiChatFocusContext);
  const announce = useAnnouncer();
  const rootRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const noteRef = useRef<HTMLDivElement>(null);
  const lastStatusRef = useRef<AiMessageStatus | null>(null);
  useImperativeHandle(ref, () => rootRef.current as HTMLElement);

  const noteWords: Partial<Record<AiMessageStatus, React.ReactNode>> = {
    stopped: words.stopped,
    failed: isPerson ? words.notSent : words.failed,
    unsure: words.unsure,
    /* Your own words say it already. */
    cannotHelp: hasContent ? undefined : words.cannotHelp,
  };
  const noteText = status in noteWords ? (note ?? noteWords[status]) : undefined;
  const canRetry = onRetry && (status === 'failed' || status === 'stopped');

  /* Speaks when the status changes, not when more words come in. */
  useEffect(() => {
    const before = lastStatusRef.current;
    lastStatusRef.current = status;
    if (before === status || !isAnnounced) return;

    const read = (element: Element | null) => (element ? readContent(element) : '');
    if (isPerson) {
      if (before && status === 'failed') announce(read(noteRef.current));
    } else if (isOnItsWay(status)) {
      if (!isOnItsWay(before)) announce(words.working);
    } else if (before && status !== 'sending') {
      const isFinished = status !== 'failed' && status !== 'stopped';
      const text = [isFinished && read(contentRef.current), read(noteRef.current)].filter(Boolean).join(' ');
      if (text) announce(isFinished ? words.finished(text) : text);
    }
  });

  const handleRetry = (event: React.MouseEvent) => {
    onRetry?.(event);
    moveChatFocus(chat, event, rootRef.current);
  };

  const classes = [
    'superui-ai-message',
    `superui-ai-message--${from}`,
    status === 'failed' && 'superui-ai-message--failed',
    status === 'unsure' && 'superui-ai-message--unsure',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article tabIndex={-1} aria-labelledby={`${id}-name`} {...rest} ref={rootRef} className={classes}>
      {isPerson && !name ? (
        <span id={`${id}-name`}>
          <VisuallyHidden>{words.you}</VisuallyHidden>
        </span>
      ) : (
        <div id={`${id}-name`} className="superui-ai-message__name">
          {!isPerson && <AiLabel>{words.ai}</AiLabel>}{' '}
          <span dir="auto">{name ?? words.answer}</span>
        </div>
      )}

      {hasContent && (
        <div
          ref={contentRef}
          dir="auto"
          className={[
            'superui-ai-message__content',
            typeof children === 'string' && 'superui-ai-message__content--plain',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          {children}
        </div>
      )}

      {isBusy && (
        <div className="superui-ai-message__progress">
          {!isPerson && (
            <span className="superui-ai-message__dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          )}
          {status === 'sending' ? words.sending : status === 'thinking' ? words.working : words.writing}
        </div>
      )}

      {(noteText || canRetry) && (
        <div className="superui-ai-message__note">
          {NOTE_ICONS[status] && (
            <span className="superui-ai-message__note-icon" aria-hidden="true">
              {NOTE_ICONS[status]}
            </span>
          )}
          <div ref={noteRef} className="superui-ai-message__note-text">
            {noteText}
          </div>
          {canRetry && (
            <Button kind="secondary" size="compact" onClick={handleRetry}>
              {words.retry}
            </Button>
          )}
        </div>
      )}

      {!isBusy && sources}
      {!isBusy && actions && <div className="superui-ai-message__actions">{actions}</div>}
    </article>
  );
});

export { AiMessage };
export default AiMessage;
