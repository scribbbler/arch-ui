import { useSyncExternalStore } from 'react';

/* Not part of the public API. See decisions/0048-follow-the-language-of-the-page.md. */

const FALLBACK = 'en-US';

const watchPage = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ['lang'] });
  return () => observer.disconnect();
};

const known = new Map<string, boolean>();

/** False for something that isn't a language, or one that the browser has no words for. */
function isKnown(language: string) {
  let answer = known.get(language);
  if (answer === undefined) {
    try {
      answer = Intl.DateTimeFormat.supportedLocalesOf(language).length > 0;
    } catch {
      answer = false;
    }
    known.set(language, answer);
  }
  return answer;
}

const readPage = () => {
  const { lang } = document.documentElement;
  return lang && isKnown(lang) ? lang : FALLBACK;
};

/**
 * The language that the app gives, or else the `lang` of the page. A server can't read that, so
 * it writes US English, and the browser corrects it without an error.
 */
export function useLanguage(given?: string): string {
  const page = useSyncExternalStore(watchPage, readPage, () => FALLBACK);
  return given ?? page;
}

/** Whether people who read this language write 9:30 PM or 21:30. */
export function getHourFormat(language: string): '12' | '24' {
  const { hourCycle } = new Intl.DateTimeFormat(language, { hour: 'numeric' }).resolvedOptions();
  return hourCycle === 'h11' || hourCycle === 'h12' ? '12' : '24';
}
