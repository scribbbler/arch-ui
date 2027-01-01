export interface UnsavedChangesLabels {
  /** The question. */
  title: string;
  /** What happens to the changes. */
  text: string;
  /** Goes back to the panel. It has focus first. */
  keepEditing: string;
  /** Closes the panel, without the changes. */
  discard: string;
}

export const DEFAULT_UNSAVED_CHANGES_LABELS: UnsavedChangesLabels = {
  title: 'Discard your changes?',
  text: 'What you changed here won’t be saved.',
  keepEditing: 'Keep editing',
  discard: 'Discard changes',
};
