import { useCallback, useId, useRef, useState } from 'react';

/* The open messages of a ToastProvider or a SnackbarProvider. */

export interface MessageHandle<Options> {
  /**
   * Changes the open message in place. What you leave out stays the same. Gives false, and
   * does nothing, when the message is already closed.
   */
  update: (options: Partial<Options>) => boolean;
  /** Closes the message. */
  close: () => void;
}

type Item<Options> = Options & { id: string; isClosing?: boolean };

export function useMessageStack<Options extends object>(kind: string) {
  const [items, setItems] = useState<Item<Options>[]>([]);
  const uid = useId();
  const counterRef = useRef(0);
  const openRef = useRef(new Set<string>());

  const change = useCallback((id: string, changes: Partial<Item<Options>>) => {
    if (!openRef.current.has(id)) return false;
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...changes } : item)));
    return true;
  }, []);

  const add = useCallback(
    (options: Options): MessageHandle<Options> => {
      counterRef.current += 1;
      const id = `${uid}-${kind}-${counterRef.current}`;
      openRef.current.add(id);
      setItems((prev) => [...prev, { ...options, id }]);
      return {
        update: (changes) => change(id, changes as Partial<Item<Options>>),
        close: () => {
          change(id, { isClosing: true } as Partial<Item<Options>>);
          openRef.current.delete(id);
        },
      };
    },
    [uid, kind, change]
  );

  const remove = useCallback((id: string) => {
    openRef.current.delete(id);
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return { items, add, remove };
}
