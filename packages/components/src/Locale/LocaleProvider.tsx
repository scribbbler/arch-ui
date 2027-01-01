import React, { createContext, useContext, useMemo } from 'react';
import en_US from './en_US';
import type { Locale, OldLocale, PartialLocale } from './types';
import { WordsContext } from './useWords';
import { mergeWords, readOldNames } from './words';

export const LocaleContext = createContext<Locale>(en_US);

export interface LocaleProviderProps {
  /** Your words for the built-in ones. Those you leave out stay as they are around it. */
  locale: PartialLocale & OldLocale;
  children?: React.ReactNode;
}

/**
 * LocaleProvider
 *
 * Changes the built-in words of every component in it. `AppProvider` has one.
 *
 * @example
 * <LocaleProvider locale={{ modal: { close: 'Schließen' } }}>
 *   <App />
 * </LocaleProvider>
 */
export function LocaleProvider({ locale, children }: LocaleProviderProps) {
  const outer = useContext(WordsContext);
  const words = useMemo(() => mergeWords(outer, readOldNames(locale)), [outer, locale]);
  const all = useMemo(() => mergeWords(en_US, words), [words]);

  return (
    <WordsContext.Provider value={words}>
      <LocaleContext.Provider value={all}>{children}</LocaleContext.Provider>
    </WordsContext.Provider>
  );
}

/** Every built-in word, with those of the app in place of the English ones. */
export function useLocale(): Locale {
  return useContext(LocaleContext);
}
