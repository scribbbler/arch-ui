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
  return lang && isKnown(lang) ? lang : undefined;
};

/**
 * The `lang` of the page, or undefined if it has none that the browser knows. A server can't read
 * it, so it writes US English, and the browser corrects that without an error.
 */
export const usePageLanguage = (): string | undefined => useSyncExternalStore(watchPage, readPage, () => FALLBACK);

/** The language that the app gives, or else the `lang` of the page, or else US English. */
export function useLanguage(given?: string): string {
  const page = usePageLanguage();
  return given ?? page ?? FALLBACK;
}

/** Whether people who read this language write 9:30 PM or 21:30. */
export function getHourFormat(language: string): '12' | '24' {
  const { hourCycle } = new Intl.DateTimeFormat(language, { hour: 'numeric' }).resolvedOptions();
  return hourCycle === 'h11' || hourCycle === 'h12' ? '12' : '24';
}
