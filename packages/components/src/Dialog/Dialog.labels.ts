export interface DialogWords {
  /** The button that goes ahead. */
  confirm: string;
  /** The button that closes the dialog. OverlayCloseButton says it too. */
  cancel: string;
}

/** Default English words. See decisions/0054-keep-every-word-in-one-list.md. */
export const DIALOG_WORDS: DialogWords = {
  confirm: 'Confirm',
  cancel: 'Cancel',
};
