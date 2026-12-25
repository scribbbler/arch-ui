export interface RangeSliderLabels {
  /** Names the handle with the lowest value. */
  start: string;
  /** Names the handle with the highest value. */
  end: string;
}

/** Default English words. See decisions/0009-use-labels-prop-for-internationalisation.md. */
export const defaultRangeSliderLabels: RangeSliderLabels = {
  start: 'Lowest',
  end: 'Highest',
};
