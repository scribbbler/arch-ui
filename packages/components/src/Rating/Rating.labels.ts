export interface RatingLabels {
  /** The name of a star or a heart. */
  icon: (position: number, shape: 'star' | 'heart' | 'other') => string;
  /** The names of the five faces, from worst to best. */
  faces: [string, string, string, string, string];
  /** The number in a compact rating. */
  score: (value: number) => string;
  /** The number of reviews in a compact rating. */
  reviews: (count: number) => string;
  /** What screen readers hear for a compact rating. */
  summary: (value: number, count: number, reviews?: number) => string;
  /** Shown in a compact rating without a value. */
  none: string;
}

const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });
const score = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const plural = (count: number, word: string) => `${number.format(count)} ${word}${count === 1 ? '' : 's'}`;

export const DEFAULT_LABELS: RatingLabels = {
  icon: (position, shape) => plural(position, shape === 'other' ? 'point' : shape),
  faces: ['Very bad', 'Bad', 'Okay', 'Good', 'Very good'],
  score: (value) => score.format(value),
  reviews: (count) => `(${number.format(count)})`,
  summary: (value, count, reviews) =>
    `${number.format(value)} out of ${count}${reviews === undefined ? '' : `, ${plural(reviews, 'review')}`}`,
  none: 'No ratings yet',
};
