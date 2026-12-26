import React, { forwardRef, useMemo, useRef } from 'react';
import { ArrowDownwardIcon } from '@superuikit/icons/ArrowDownwardIcon';
import { AiChatFocusContext, type AiChatFocus } from '../ai-chat-focus/chatFocus';
import { Button } from '../Button';
import { useWords } from '../Locale/useWords';
import { DEFAULT_LABELS, type AiChatLabels } from './AiChat.labels';
import { useFollowLatest } from './useFollowLatest';
import './AiChat.css';

/* ─── Types ──────────────────────────────────────────────────────────────────── */

export interface AiChatProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The name of the conversation for screen readers, such as "Help assistant". */
  label: string;
  /** The messages, oldest first. Each needs a key that stays the same. */
  children?: React.ReactNode;
  /** What shows while there are no messages, usually AiStart. */
  start?: React.ReactNode;
  /** The message box, usually AiPrompt. */
  prompt?: React.ReactNode;
  /** Replaces the built-in words. */
  labels?: Partial<AiChatLabels>;
}

/* ─── Component ──────────────────────────────────────────────────────────────── */

/**
 * AiChat
 *
 * A conversation with AI. It fills the height of the area around it, so give that area one.
 *
 * @example
 * <AiChat
 *   label="Help assistant"
 *   start={<AiStart title="Ask the help assistant" suggestions={questions} onSelect={ask} />}
 *   prompt={<AiPrompt label="Ask about orders or invoices" onSend={ask} />}
 * >
 *   {messages.map((message) => <AiMessage key={message.id} {...message} />)}
 * </AiChat>
 */
const AiChat = forwardRef<HTMLDivElement, AiChatProps>(function AiChat(
  { label, children, start, prompt, labels, className, ...rest },
  ref
) {
  const words = useWords('aiChat', DEFAULT_LABELS, labels);
  const logRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLTextAreaElement | null>(null);
  const focus = useMemo<AiChatFocus>(() => ({ prompt: promptRef, log: logRef }), []);
  const { hasMore, isCutOff, handleScroll, jumpToLatest } = useFollowLatest(logRef, contentRef);
  const isEmpty = React.Children.toArray(children).length === 0;

  const handleJump = () => {
    jumpToLatest();
    /* The button goes away, and what people want to read is here. */
    logRef.current?.focus({ preventScroll: true });
  };

  return (
    <AiChatFocusContext.Provider value={focus}>
      <div {...rest} ref={ref} className={['superui-ai-chat', className].filter(Boolean).join(' ')}>
        <div className={['superui-ai-chat__view', hasMore && 'superui-ai-chat__view--more'].filter(Boolean).join(' ')}>
          {/* Quiet, because AiMessage says a whole answer once. See decision record 0029. */}
          <div
            ref={logRef}
            role="log"
            aria-live="off"
            aria-label={label}
            tabIndex={isCutOff ? 0 : -1}
            className="superui-ai-chat__log"
            onScroll={handleScroll}
          >
            <div
              ref={contentRef}
              className={['superui-ai-chat__content', isEmpty && 'superui-ai-chat__content--start']
                .filter(Boolean)
                .join(' ')}
            >
              {isEmpty ? start : children}
            </div>
          </div>
          {hasMore && (
            <Button
              kind="secondary"
              size="compact"
              shape="pill"
              className="superui-ai-chat__jump"
              startEnhancer={<ArrowDownwardIcon />}
              onClick={handleJump}
            >
              {words.jumpToLatest}
            </Button>
          )}
        </div>
        {prompt && <div className="superui-ai-chat__prompt">{prompt}</div>}
      </div>
    </AiChatFocusContext.Provider>
  );
});

export { AiChat };
export default AiChat;
