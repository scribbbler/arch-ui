import type { AnatomyData, FigureData } from './types';

type AnyData = AnatomyData | FigureData;
export type AnyPart = AnyData[number]['parts'][number];

/**
 * Every part once, in the order people see them. A part that only a later drawing has goes before
 * the part that follows it there.
 */
export function listParts(drawings: AnyData): AnyPart[] {
  const parts: AnyPart[] = [];
  const findPlace = (name: string) => parts.findIndex((part) => part.name === name);
  for (const { parts: seen } of drawings) {
    seen.forEach((part, index) => {
      if (findPlace(part.name) >= 0) return;
      const next = seen.slice(index + 1).find(({ name }) => findPlace(name) >= 0);
      parts.splice(next ? findPlace(next.name) : parts.length, 0, part);
    });
  }
  return parts;
}

/**
 * The rows of the table. Where the words above a column of names are the name of a part, such as
 * "Leading content", the names below it are what that part can be. They follow it as its options.
 */
export function listRows(drawings: AnyData): { part: AnyPart; isOption: boolean }[] {
  const parts = listParts(drawings);
  const ofPart = new Map<string, string>();
  for (const { columns, parts: seen } of drawings) {
    for (const { name, side } of columns ? seen : []) {
      const whole = side === 'start' || side === 'end' ? columns?.[side] : undefined;
      const isFirst = drawings.find((drawing) => drawing.parts.some((part) => part.name === name))?.parts === seen;
      if (whole && isFirst && parts.some((part) => part.name === whole)) ofPart.set(name, whole);
    }
  }
  return parts
    .filter(({ name }) => !ofPart.has(name))
    .flatMap((part) => [
      { part, isOption: false },
      ...parts.filter(({ name }) => ofPart.get(name) === part.name).map((option) => ({ part: option, isOption: true })),
    ]);
}

/** The parts with a name in the picture, and the number that takes its place on a phone. */
export function numberParts(parts: { name: string; side?: string }[]): Map<string, number> {
  const names = Array.from(new Set(parts.filter(({ side }) => side).map(({ name }) => name)));
  return new Map(names.map((name, index) => [name, index + 1]));
}
