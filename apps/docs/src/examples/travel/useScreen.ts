import { useEffect, useRef, useState } from 'react';

const read = () => window.location.hash.replace(/^#\/?/, '');

const open = (screen: string) => {
  window.location.hash = `/${screen}`;
};

/**
 * Which screen is open, from the part of the address after `#/`. The back button of the browser
 * works, and nothing goes to a server. After a change, focus goes to the title of the new screen.
 */
export function useScreen(): [string, (screen: string) => void] {
  const [screen, setScreen] = useState('');
  const last = useRef<string | undefined>(undefined);

  useEffect(() => {
    /* A link such as #main moves the focus, and leaves the screen as it is. */
    const update = () => /^(#\/|$)/.test(window.location.hash) && setScreen(read());
    last.current = read();
    update();
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);

  useEffect(() => {
    if (last.current === undefined || last.current === read()) return;
    last.current = read();
    window.scrollTo(0, 0);
    const title = document.querySelector('h1');
    title?.setAttribute('tabindex', '-1');
    title?.focus({ preventScroll: true });
  }, [screen]);

  return [screen, open];
}
