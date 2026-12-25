export interface TagGroupLabels {
  /** The name of the group for screen readers, if you give no `aria-label`. */
  group: string;
  /** The name of the close button of a tag. */
  remove: (tag: string) => string;
  /** Said when a tag is gone. */
  removed: (tag: string) => string;
}

export const DEFAULT_LABELS: TagGroupLabels = {
  group: 'Tag group',
  remove: (tag) => `Remove ${tag}`,
  removed: (tag) => `${tag} removed`,
};
