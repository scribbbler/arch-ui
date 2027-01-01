import { createContext, useContext, useMemo } from 'react';
import type { Locale, PartialLocale, PartialWords } from './types';
import { mergeWords, pickWords } from './words';

/* Not part of the public API. See decisions/0054-keep-every-word-in-one-list.md. */

/** Only the words of the app. Each component brings its own English, so an app loads no others. */
export const WordsContext = createContext<PartialLocale>({});

/**
 * The words of one component: those from its own props, then those of the app, then English.
 * `english` can be a part of the section, for a component that needs only those.
 */
export function useWords<Section extends keyof Locale, Key extends keyof Locale[Section]>(
  section: Section,
  english: Pick<Locale[Section], Key>,
  own?: PartialWords<Pick<Locale[Section], NoInfer<Key>>>
): Pick<Locale[Section], Key> {
  const words = useContext(WordsContext)[section];
  return useMemo(
    () => mergeWords(mergeWords(english, pickWords(english, words)), own),
    [english, words, own]
  );
}
