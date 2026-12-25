export interface MapControlsLabels {
  /** Accessible name of the group. */
  controls: string;
  zoomIn: string;
  zoomOut: string;
  locate: string;
  /** Said while the place is being looked up. */
  locating: string;
  /** Said when the map follows the person. */
  located: string;
  /** Shown when the browser or the person said no. Say how to change it. */
  denied: string;
  /** Accessible name of the button that closes that message. */
  close: string;
  layers: string;
}

export const DEFAULT_LABELS: MapControlsLabels = {
  controls: 'Map controls',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  locate: 'Find me',
  locating: 'Finding you',
  located: 'The map shows where you are',
  denied: 'We can’t see where you are. Allow location for this site in your browser settings.',
  close: 'Close',
  layers: 'Map layers',
};
