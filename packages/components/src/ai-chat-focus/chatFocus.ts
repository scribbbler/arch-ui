import { createContext, type MouseEvent, type RefObject } from 'react';

/**
 * Lets the AI components move focus when a button that people pressed disappears.
 * AiChat provides it. See decisions/0029-announce-ai-answers-once-and-let-people-scroll.md.
 */
export interface AiChatFocus {
  /** The text box of AiPrompt. */
  prompt: RefObject<HTMLTextAreaElement | null>;
  /** The conversation. */
  log: RefObject<HTMLDivElement | null>;
}

export const AiChatFocusContext = createContext<AiChatFocus | null>(null);

/**
 * Goes to the message box. After a tap it goes to the conversation, because focus in the
 * box would open the on-screen keyboard. Without a conversation it goes to `fallback`.
 */
export function moveChatFocus(chat: AiChatFocus | null, event: MouseEvent, fallback?: HTMLElement | null) {
  const isTap = (event.nativeEvent as PointerEvent).pointerType === 'touch';
  const box = chat?.prompt.current;
  const target = (!isTap && box && !box.disabled ? box : chat?.log.current) ?? fallback;
  target?.focus({ preventScroll: true });
}
