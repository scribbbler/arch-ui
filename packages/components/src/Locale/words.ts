import type { OldLocale, PartialLocale } from './types';

/* Not part of the public API. See decisions/0054-keep-every-word-in-one-list.md. */

type Group = Record<string, unknown>;

const isGroup = (value: unknown): value is Group =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Puts `more` over `words`. What is undefined changes nothing. */
export function mergeWords<Words extends object>(words: Words, more: object | undefined): Words {
  if (!more) return words;
  const merged = { ...words } as Group;
  for (const [key, value] of Object.entries(more)) {
    const before = merged[key];
    if (value !== undefined) merged[key] = isGroup(before) && isGroup(value) ? mergeWords(before, value) : value;
  }
  return merged as Words;
}

/** Gives words with an old name their new one. A new name that is there too wins. */
export function readOldNames(locale: PartialLocale & OldLocale): PartialLocale {
  const { alert, datatable, datepicker, pagination, toast } = locale;
  const preposition = pagination?.preposition;
  const old: PartialLocale = {
    alert: { dismiss: alert?.close },
    calendar: { previousMonth: datepicker?.previousMonth, nextMonth: datepicker?.nextMonth },
    datatable: { loading: datatable?.loadingState },
    pagination: {
      previousPage: pagination?.prev,
      nextPage: pagination?.next,
      ofPages: preposition === undefined ? undefined : (pageCount) => `${preposition} ${pageCount}`,
    },
    toast: { dismiss: toast?.close },
  };
  return mergeWords(old, locale);
}

/** Only the words that a component knows, and only those of the right kind. */
export function pickWords<Words extends object>(english: Words, words: object | undefined): Partial<Words> {
  const given = (words ?? {}) as Group;
  const picked = Object.entries(english)
    .filter(([key, value]) => typeof given[key] === typeof value)
    .map(([key]) => [key, given[key]]);
  return Object.fromEntries(picked) as Partial<Words>;
}
