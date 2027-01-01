export interface TagLabels {
  /** The name of the close button. `tag` is empty when the content of the tag isn't plain text. */
  remove: (tag: string) => string;
}

export const DEFAULT_LABELS: TagLabels = {
  remove: (tag) => (tag ? `Remove ${tag}` : 'Remove'),
};
