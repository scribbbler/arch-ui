/** Who is number 1: the highest number, the lowest, or whoever the data says. */
export type RankingOrder = 'most-first' | 'least-first' | 'given';

/**
 * Turns the numbers of each group into places. Equal numbers share a place, and the next one
 * is skipped: 1, 2, 2, 4. A missing number has no place.
 */
export function toPlaces(groups: (number | null)[][], order: RankingOrder): (number | null)[][] {
  return groups.map((values) =>
    values.map((value, row) => {
      if (value === null) return null;
      /* There is no place before the first. */
      if (order === 'given') return value >= 1 ? value : null;
      return (
        1 +
        groups.filter((other) => {
          const against = other[row];
          return against !== null && (order === 'most-first' ? against > value : against < value);
        }).length
      );
    })
  );
}
