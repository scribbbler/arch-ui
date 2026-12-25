export interface LocationDotLabels {
  /** The place is known well. */
  here: string;
  /** The place is a guess, somewhere in the circle. */
  near: string;
  /** There is no signal, so this is where someone was. */
  lost: string;
  /** Added when the direction is known. `degrees` is 0 for north and goes clockwise, up to 359. */
  facing: (degrees: number) => string;
}

const COMPASS = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];

export const DEFAULT_LABELS: LocationDotLabels = {
  here: 'You are here',
  near: 'You are near here',
  lost: 'Your last known place',
  facing: (degrees) => `facing ${COMPASS[Math.round(degrees / 45) % 8]}`,
};
