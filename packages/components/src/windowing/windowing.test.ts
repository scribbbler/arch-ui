import { describe, expect, it } from 'vitest';
import { findItemAt, getParts, getStarts, getViewStartFor } from './windowing';

const getKey = (index: number) => index;
const draw = (range: [number, number], kept: number | null = null, count = 100) =>
  getParts({ starts: getStarts(count, () => 10), range, kept, getKey }).map((part) =>
    part.type === 'gap' ? `${part.size}px` : part.index
  );

describe('sums', () => {
  it('adds up where each item starts', () => {
    expect(Array.from(getStarts(3, (index) => 10 * (index + 1)))).toEqual([0, 10, 30, 60]);
    expect(Array.from(getStarts(0, () => 10))).toEqual([0]);
  });

  it('finds the item at a place', () => {
    const starts = getStarts(4, () => 10);
    expect([-5, 0, 9.9, 10, 39, 400].map((place) => findItemAt(starts, place))).toEqual([0, 0, 0, 1, 3, 3]);
    expect(findItemAt(getStarts(0, () => 10), 5)).toBe(0);
  });
});

describe('getParts', () => {
  it('fills up what is left out', () => {
    expect(draw([3, 5])).toEqual(['30px', 3, 4, '950px']);
    expect(draw([0, 2])).toEqual([0, 1, '980px']);
    expect(draw([98, 100])).toEqual(['980px', 98, 99]);
    expect(draw([0, 3], null, 3)).toEqual([0, 1, 2]);
    expect(draw([0, 20], null, 0)).toEqual([]);
  });

  it('keeps the item with focus, and one on each side', () => {
    expect(draw([50, 52], 10)).toEqual(['90px', 9, 10, 11, '380px', 50, 51, '480px']);
    expect(draw([0, 2], 99)).toEqual([0, 1, '960px', 98, 99]);
    expect(draw([10, 13], 12)).toEqual(['100px', 10, 11, 12, 13, '860px']);
  });

  it('copes with a list that got shorter', () => {
    expect(draw([50, 60], 80, 5)).toEqual(['50px']);
  });
});

describe('getViewStartFor', () => {
  const place = { start: 500, size: 20, viewStart: 0, viewSize: 100 };
  it('puts an item at an edge, or in the middle', () => {
    expect(getViewStartFor({ ...place, align: 'start' })).toBe(500);
    expect(getViewStartFor({ ...place, align: 'end' })).toBe(420);
    expect(getViewStartFor({ ...place, align: 'center' })).toBe(460);
  });
  it('goes the shortest way, and nowhere when the item is in view', () => {
    expect(getViewStartFor({ ...place, align: 'nearest' })).toBe(420);
    expect(getViewStartFor({ ...place, viewStart: 900, align: 'nearest' })).toBe(500);
    expect(getViewStartFor({ ...place, viewStart: 450, align: 'nearest' })).toBe(450);
    expect(getViewStartFor({ ...place, size: 300, align: 'nearest' })).toBe(500);
  });
});
