export interface DndListLabels {
  /** The name of a handle. */
  reorder: (item: string) => string;
  /** What a screen reader calls a handle, instead of a button. */
  sortable: string;
  /** How to use a handle with a keyboard. Read after its name. */
  help: string;
  /** Said when a row is picked up with a keyboard. */
  pickedUp: (item: string, place: number, total: number) => string;
  /** Said after every move, and when a row is dropped. */
  moved: (item: string, place: number, total: number) => string;
  /** Said when a picked up row is put down with Space or Enter. */
  dropped: (item: string, place: number, total: number) => string;
  /** Said when Escape puts everything back. */
  canceled: (item: string, place: number, total: number) => string;
  moveUp: (item: string) => string;
  moveDown: (item: string) => string;
  remove: (item: string) => string;
  /** Said when a row is gone. */
  removed: (item: string) => string;
  /** Stands in for the name of an item whose label isn't plain text. */
  item: string;
}

export const DEFAULT_LABELS: DndListLabels = {
  reorder: (item) => `Reorder ${item}`,
  sortable: 'sortable',
  help: 'Use the up and down arrow keys to move. Or press Space to pick up, move, and press Space to drop. Escape puts it back.',
  pickedUp: (item, place, total) => `${item} picked up. It is ${place} of ${total}.`,
  moved: (item, place, total) => `${item} moved to ${place} of ${total}`,
  dropped: (item, place, total) => `${item} dropped at ${place} of ${total}`,
  canceled: (item, place, total) => `Canceled. ${item} is back at ${place} of ${total}.`,
  moveUp: (item) => `Move ${item} up`,
  moveDown: (item) => `Move ${item} down`,
  remove: (item) => `Remove ${item}`,
  removed: (item) => `${item} removed`,
  item: 'item',
};
