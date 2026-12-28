import { useCallback, useId, useRef, useState } from 'react';

/* The open messages of a ToastProvider or a SnackbarProvider, and those that wait for a place.
   See decisions/0065-messages-wait-for-a-place.md. */

export interface MessageHandle<Options> {
  /**
   * Changes the open message in place. What you leave out stays the same. Gives false, and
   * does nothing, when the message is already closed. A message that waits changes too.
   */
  update: (options: Partial<Options>) => boolean;
  /** Closes the message, or takes it out of the line when it still waits. */
  close: () => void;
}

type Item<Options> = Options & { id: string; isClosing?: boolean };

interface Messages<Options> {
  /** In the order they came on screen. One that is closing keeps its place until it is gone. */
  shown: Item<Options>[];
  waiting: Item<Options>[];
}

interface Rules<Options> {
  /** How many show at the same time. */
  most: number;
  isError: (options: Options) => boolean;
  /** Whether nothing closes the message by itself. */
  staysOpen: (options: Options) => boolean;
}

/** Fills the free places from the line. An error goes before the other messages that wait. */
function fill<Options>(messages: Messages<Options>, { most, isError, staysOpen }: Rules<Options>): Messages<Options> {
  const shown = [...messages.shown];
  let waiting = messages.waiting;
  const show = (next: Item<Options>) => {
    shown.push(next);
    waiting = waiting.filter((item) => item !== next);
  };
  while (shown.length < most && waiting.length > 0) show(waiting.find(isError) ?? waiting[0]);
  /* Nothing on screen makes room by itself, so an error comes beside it. */
  const error = waiting.find(isError);
  if (error && shown.every((item) => staysOpen(item) && !item.isClosing && !isError(item))) show(error);
  return { shown, waiting };
}

/** Shows as many messages as `most`. Later ones wait, in order, and their time starts when they show. */
export function useMessageStack<Options extends object>(kind: string, rules: Rules<Options>) {
  const [messages, setMessages] = useState<Messages<Options>>({ shown: [], waiting: [] });
  const uid = useId();
  const counterRef = useRef(0);
  const openRef = useRef(new Set<string>());
  const rulesRef = useRef(rules);

  const change = useCallback((next: (now: Messages<Options>) => Messages<Options>) => {
    setMessages((now) => fill(next(now), rulesRef.current));
  }, []);

  const remove = useCallback(
    (id: string) => {
      openRef.current.delete(id);
      const without = (items: Item<Options>[]) => items.filter((item) => item.id !== id);
      change(({ shown, waiting }) => ({ shown: without(shown), waiting: without(waiting) }));
    },
    [change]
  );

  const add = useCallback(
    (options: Options): MessageHandle<Options> => {
      counterRef.current += 1;
      const id = `${uid}-${kind}-${counterRef.current}`;
      openRef.current.add(id);
      change(({ shown, waiting }) => ({ shown, waiting: [...waiting, { ...options, id }] }));
      const edit = (items: Item<Options>[], changes: object) =>
        items.map((item) => (item.id === id ? { ...item, ...changes } : item));
      return {
        update: (changes) => {
          if (!openRef.current.has(id)) return false;
          change(({ shown, waiting }) => ({ shown: edit(shown, changes), waiting: edit(waiting, changes) }));
          return true;
        },
        close: () => {
          if (!openRef.current.delete(id)) return;
          change(({ shown, waiting }) => ({
            shown: edit(shown, { isClosing: true }),
            waiting: waiting.filter((item) => item.id !== id),
          }));
        },
      };
    },
    [uid, kind, change]
  );

  return { items: messages.shown, add, remove };
}
