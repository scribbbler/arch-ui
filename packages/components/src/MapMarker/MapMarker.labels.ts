export interface MapMarkerLabels {
  /** Accessible name of a marker without any words. */
  marker: string;
  /** Tells people who use a screen reader how to move the marker. */
  move: string;
}

export const DEFAULT_LABELS: MapMarkerLabels = {
  marker: 'Map marker',
  move: 'Press the arrow keys to move. Hold Shift for small steps. Press Escape to put it back.',
};
