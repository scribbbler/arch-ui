export interface CarouselLabels {
  /** Said after the name of the row, so people know what it is. */
  carousel: string;
  /** Said after the place of an item, such as "3 of 8". */
  item: string;
  /** Accessible name of the button that goes back. */
  previous: string;
  /** Accessible name of the button that goes on. */
  next: string;
  /** Accessible name of one item. */
  position: (item: number, total: number) => string;
  /** The count by the buttons. `first` and `last` are the same when one item fits. */
  showing: (first: number, last: number, total: number) => string;
}

export const DEFAULT_LABELS: CarouselLabels = {
  carousel: 'carousel',
  item: 'slide',
  previous: 'Previous',
  next: 'Next',
  position: (item, total) => `${item} of ${total}`,
  showing: (first, last, total) =>
    first === last ? `${first} of ${total}` : `${first}–${last} of ${total}`,
};
