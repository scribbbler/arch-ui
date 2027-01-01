export interface PlaceMarkerLabels {
  /** Accessible name of an entrance. Its shape and icon say the same to people who see it. */
  entrance: (name: string) => string;
}

export const DEFAULT_LABELS: PlaceMarkerLabels = {
  entrance: (name) => `${name}, entrance`,
};
