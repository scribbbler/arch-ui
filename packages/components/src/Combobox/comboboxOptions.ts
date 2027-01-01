import type { ReactNode } from 'react';

export interface ComboboxOption {
  id: string;
  label: string;
  disabled?: boolean;
  /** A second line of text. */
  description?: string;
  /** A small picture or icon before the label. Hidden from screen readers. */
  media?: ReactNode;
  /** Name of the group it belongs to. Options with the same name go together. */
  group?: string;
}

export interface OptionGroup {
  name?: string;
  options: ComboboxOption[];
}

/** Lower case and without accents, so "sao" finds "São Paulo". */
export const simplify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

export function filterByLabel(options: ComboboxOption[], text: string): ComboboxOption[] {
  const wanted = simplify(text);
  return wanted ? options.filter((option) => simplify(option.label).includes(wanted)) : options;
}

/** Puts options with the same group name together. Groups go in the order they first appear. */
export function groupOptions(options: ComboboxOption[]): OptionGroup[] {
  const groups = new Map<string | undefined, OptionGroup>();
  options.forEach((option) => {
    const group = groups.get(option.group);
    if (group) group.options.push(option);
    else groups.set(option.group, { name: option.group, options: [option] });
  });
  /* Not [...x]: some builds compile that to code that only works for arrays. */
  return Array.from(groups.values());
}

/** The first `count` options, still in their groups. */
export function takeOptions(groups: OptionGroup[], count: number): OptionGroup[] {
  let left = count;
  return groups.flatMap((group) => {
    const options = group.options.slice(0, left);
    left -= options.length;
    return options.length ? [{ ...group, options }] : [];
  });
}
