import { useEffect, useRef, useState } from 'react';

export interface Message {
  id: number;
  /** Nothing for your own messages. */
  from?: string;
  text: string;
  time: string;
  state?: 'sending' | 'failed';
}

/** A conversation that answers by itself. Nothing leaves the browser. */
export function useThread(start: Message[], other: string, answers: string[], isOffline = false) {
  const [messages, setMessages] = useState(start);
  const [isTyping, setIsTyping] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const answered = useRef(0);
  const nextId = useRef(start.length + 1);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const later = (wait: number, run: () => void) => {
    timers.current.push(setTimeout(run, wait));
  };
  const setState = (id: number, state: Message['state']) => setMessages((list) => list.map((item) => (item.id === id ? { ...item, state } : item)));

  const deliver = (id: number) => {
    setState(id, 'sending');
    later(700, () => {
      if (isOffline) return setState(id, 'failed');
      setState(id, undefined);
      const text = answers[answered.current];
      if (!text) return;
      answered.current += 1;
      later(600, () => setIsTyping(true));
      later(2400, () => {
        setIsTyping(false);
        setMessages((list) => [...list, { id: nextId.current++, from: other, text, time: 'Now' }]);
      });
    });
  };

  const send = (text: string) => {
    const id = nextId.current++;
    setMessages((list) => [...list, { id, text, time: 'Now', state: 'sending' }]);
    deliver(id);
  };
  return { messages, isTyping, send, retry: deliver };
}
