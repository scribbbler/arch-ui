export interface TagGroupLabels {
  /** The name of the group for screen readers, if you give no `aria-label`. */
  group: string;
  /** The name of the close button of a tag. */
  remove: (tag: string) => string;
  /** Said when a tag is gone. */
  removed: (tag: string) => string;
}

/** With the words that a prop of its own changes. */
export interface TagGroupWords extends TagGroupLabels {
  /** The button that adds a tag. */
  add: string;
}

export const DEFAULT_LABELS: TagGroupLabels = {
  group: 'Tag group',
  remove: (tag) => `Remove ${tag}`,
  removed: (tag) => `${tag} removed`,
};

export const TAG_GROUP_WORDS: TagGroupWords = {
  ...DEFAULT_LABELS,
  add: 'Add',
};
