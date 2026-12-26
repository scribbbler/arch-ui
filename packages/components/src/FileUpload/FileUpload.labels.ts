import { formatSize } from './checkFiles';

export interface FileUploadLabels {
  /** Writes the size of a file or a limit, such as "1.5 MB". */
  size: (bytes: number) => string;
  /**
   * Returns the error message shown when files exceed the size limit.
   * @param count — number of oversized files
   * @param limit — the size limit, written by `size` (e.g. "5 MB")
   */
  fileSizeError: (count: number, limit: string) => string;
  /** Files smaller than minSize. */
  tooSmallError: (count: number, limit: string) => string;
  /** Files of a kind that `accept` leaves out. */
  typeError: (names: string[]) => string;
  /** More files than maxFiles, or more than one without `multiple`. */
  tooManyError: (limit: number) => string;
  /** People can drop a folder, but not choose one. */
  folderError: string;
  /** Names the list of files. */
  files: string;
  waiting: string;
  uploading: string;
  done: string;
  failed: string;
  /** The visible word on the button. */
  retry: string;
  /** Names the button. Must contain the visible word. */
  retryFile: (name: string) => string;
  remove: (name: string) => string;
  /** Said to people who use a screen reader. */
  added: (count: number) => string;
  removed: (name: string) => string;
}

const files = (count: number) => (count === 1 ? '1 file' : `${count} files`);

/** Default English words. See decisions/0009-use-labels-prop-for-internationalisation.md. */
export const DEFAULT_LABELS: FileUploadLabels = {
  size: formatSize,
  fileSizeError: (count, limit) => `${files(count)} exceed${count === 1 ? 's' : ''} the ${limit} limit.`,
  tooSmallError: (count, limit) => `${files(count)} ${count === 1 ? 'is' : 'are'} smaller than ${limit}.`,
  typeError: (names) =>
    names.length > 3
      ? `${files(names.length)} can't be used here.`
      : `${names.join(', ')} can't be used here.`,
  tooManyError: (limit) => `You can add ${files(limit)}. The others were left out.`,
  folderError: "Folders can't be added. Add the files inside.",
  files: 'Files',
  waiting: 'Waiting',
  uploading: 'Uploading',
  done: 'Uploaded',
  failed: "Couldn't upload",
  retry: 'Try again',
  retryFile: (name) => `Try again: ${name}`,
  remove: (name) => `Remove ${name}`,
  added: (count) => `${files(count)} added`,
  removed: (name) => `${name} removed`,
};
