export interface TableAnswers {
  /** For a yes or no column. */
  yes: string;
  no: string;
}

/** Default English words. See decisions/0054-keep-every-word-in-one-list.md. */
export const TABLE_ANSWERS: TableAnswers = {
  yes: 'Yes',
  no: 'No',
};
